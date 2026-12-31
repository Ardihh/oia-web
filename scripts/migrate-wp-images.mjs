#!/usr/bin/env node
/**
 * Migrate WordPress news images (featured `image` and inline `<img>` inside `body.en`/`body.id`)
 * from oia.unram.ac.id into Supabase Storage (`site-media` bucket) and clean up WordPress
 * s.w.org emoji leftover tags.
 *
 * Usage:
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/migrate-wp-images.mjs [--dry-run] [--limit N]
 *
 * Security:
 *   - Uses ONLY NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (never service_role).
 *   - Authenticates as an admin user via signInWithPassword() and verifies is_admin() RPC.
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';

const BUCKET_NAME = 'site-media';
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB hard bucket limit
const COMPRESS_SKIP_THRESHOLD = 400 * 1024; // Skip compression when already < 400 KB & valid format
const MAX_IMAGE_WIDTH = 1600;
const WEBP_QUALITY = 80;
const FETCH_TIMEOUT_MS = 30_000;
const FETCH_MAX_RETRIES = 3;
const REQUEST_DELAY_MS = 300;
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DEFAULT_LOG_PATH = path.resolve(process.cwd(), 'scripts', '.migrate-wp-images.log.json');

export function loadEnvLocalIfMissing(envPath = path.resolve(process.cwd(), '.env.local')) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const key = match[1];
    if (process.env[key] !== undefined && process.env[key] !== '') continue;
    let val = match[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

export function parseCliArgs(argv) {
  let dryRun = false;
  let limit = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--limit') {
      const next = argv[i + 1];
      if (!next || !/^\d+$/.test(next) || Number(next) <= 0) {
        throw new Error('Flag --limit requires a positive integer (e.g. --limit 3).');
      }
      limit = Number(next);
      i += 1;
    } else if (arg.startsWith('--limit=')) {
      const raw = arg.slice('--limit='.length);
      if (!/^\d+$/.test(raw) || Number(raw) <= 0) {
        throw new Error('Flag --limit=N requires a positive integer.');
      }
      limit = Number(raw);
    } else if (arg === '--help' || arg === '-h') {
      return { help: true, dryRun, limit };
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  return { help: false, dryRun, limit };
}

export function isWpMediaUrl(raw) {
  if (!raw || typeof raw !== 'string') return false;
  return /^https?:\/\/(?:www\.)?oia\.unram\.ac\.id\//i.test(raw.trim());
}

export function isSupabaseUrl(raw) {
  if (!raw || typeof raw !== 'string') return false;
  return /^https?:\/\/[^/]*supabase\.co\//i.test(raw.trim());
}

export function stripWpSizeSuffix(urlStr) {
  try {
    const parsed = new URL(urlStr.trim());
    const strippedPath = parsed.pathname.replace(/-\d+x\d+(?=\.[a-zA-Z0-9]+$)/i, '');
    if (strippedPath === parsed.pathname) return parsed.toString();
    parsed.pathname = strippedPath;
    return parsed.toString();
  } catch {
    return urlStr.trim().replace(/-\d+x\d+(?=\.[a-zA-Z0-9]+(?:[?#]|$))/i, '');
  }
}

export function sanitizeSlugSegment(slug, fallbackId) {
  const base = String(slug || fallbackId || 'article')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'article';
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function detectImageType(buffer, headerContentType = '') {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null;

  // Magic bytes take priority over potentially sloppy server headers
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (buffer.subarray(0, 4).toString('ascii') === 'GIF8') {
    return { mime: 'image/gif', ext: 'gif' };
  }

  // Reject HTML/SVG error pages disguised with HTTP 200
  const headText = buffer.subarray(0, Math.min(256, buffer.length)).toString('utf8').trim().toLowerCase();
  if (headText.startsWith('<!doctype') || headText.startsWith('<html') || headText.startsWith('<svg')) {
    return null;
  }

  const normalizedHeader = String(headerContentType).split(';')[0].trim().toLowerCase();
  if (normalizedHeader === 'image/jpeg' || normalizedHeader === 'image/jpg') {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (normalizedHeader === 'image/png') {
    return { mime: 'image/png', ext: 'png' };
  }
  if (normalizedHeader === 'image/webp') {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (normalizedHeader === 'image/gif') {
    return { mime: 'image/gif', ext: 'gif' };
  }

  return null;
}

export async function downloadWithRetry(
  url,
  {
    fetchImpl = fetch,
    timeoutMs = FETCH_TIMEOUT_MS,
    maxRetries = FETCH_MAX_RETRIES,
  } = {}
) {
  let lastErr = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, {
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': 'UNRAM-OIA-Image-Migrator/1.0',
        },
      });
      clearTimeout(timer);

      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} downloading ${url}`);
        // Retry on 5xx / 429; abort immediately on 404/403/410
        if (res.status >= 400 && res.status < 500 && res.status !== 429) {
          throw Object.assign(err, { noRetry: true });
        }
        throw err;
      }

      const arrBuf = await res.arrayBuffer();
      const buffer = Buffer.from(arrBuf);
      const detected = detectImageType(buffer, res.headers.get('content-type') || '');
      if (!detected) {
        throw Object.assign(
          new Error(`Response from ${url} is not a supported raster image`),
          { noRetry: true }
        );
      }

      return { buffer, mime: detected.mime, ext: detected.ext };
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (err?.noRetry || attempt >= maxRetries) {
        break;
      }
      await sleep(attempt * 600);
    }
  }
  throw lastErr || new Error(`Failed to download ${url}`);
}

export async function downloadWpImageWithFallback(url, options = {}) {
  const originalUrl = stripWpSizeSuffix(url);
  if (originalUrl !== url.trim()) {
    try {
      return await downloadWithRetry(originalUrl, options);
    } catch {
      // Fall back cleanly to the explicit WordPress -WxH sized image URL
      return await downloadWithRetry(url.trim(), options);
    }
  }
  return await downloadWithRetry(url.trim(), options);
}

export async function prepareImageForUpload(buffer, detected) {
  const originalSize = buffer.length;

  // Skip conversion if already under 400 KB and already an allowed bucket MIME type
  if (originalSize < COMPRESS_SKIP_THRESHOLD && ALLOWED_IMAGE_MIMES.has(detected.mime)) {
    return {
      buffer,
      mime: detected.mime,
      ext: detected.ext,
      originalSize,
      finalSize: originalSize,
      converted: false,
    };
  }

  let output = await sharp(buffer, { failOn: 'none' })
    .rotate()
    .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();

  // Safety pass if still >= 10 MB bucket cap
  if (output.length >= MAX_UPLOAD_BYTES) {
    output = await sharp(buffer, { failOn: 'none' })
      .rotate()
      .resize({ width: 1280, withoutEnlargement: true })
      .webp({ quality: 65 })
      .toBuffer();
  }

  if (output.length >= MAX_UPLOAD_BYTES) {
    throw new Error(
      `Compressed image still exceeds 10 MB limit (${(output.length / (1024 * 1024)).toFixed(2)} MB)`
    );
  }

  return {
    buffer: output,
    mime: 'image/webp',
    ext: 'webp',
    originalSize,
    finalSize: output.length,
    converted: true,
  };
}

export function formatKb(bytes) {
  return `${Math.round(bytes / 1024)} KB`;
}

export function stripWordPressEmojiImages(html) {
  if (!html || typeof html !== 'string') return { html: html || '', removedCount: 0 };
  let removedCount = 0;
  const cleaned = html.replace(/<img\b[^>]*>/gi, (tag) => {
    const srcMatch = tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const src = srcMatch ? srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? '' : '';
    if (/https?:\/\/s\.w\.org\//i.test(src) || /\bs\.w\.org\b/i.test(src)) {
      removedCount += 1;
      return '';
    }
    return tag;
  });
  return { html: cleaned, removedCount };
}

export function extractWpInlineImageUrls(html) {
  if (!html || typeof html !== 'string') return [];
  const urls = [];
  const tags = html.match(/<img\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const srcMatch = tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const src = srcMatch ? (srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? '').trim() : '';
    if (isWpMediaUrl(src)) {
      urls.push(src);
    }
  }
  return urls;
}

export function replaceInlineWpImageSrc(html, urlMap) {
  if (!html || typeof html !== 'string' || urlMap.size === 0) return html;
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const srcMatch = tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (!srcMatch) return tag;
    const rawSrc = (srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? '').trim();
    const replacement = urlMap.get(rawSrc);
    if (!replacement) return tag;

    let updatedTag = tag.replace(
      /\bsrc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
      `src="${replacement}"`
    );
    // Remove obsolete WordPress responsive srcset pointing to oia.unram.ac.id
    updatedTag = updatedTag
      .replace(/\s*\bsrcset\s*=\s*(?:"[^"]*oia\.unram\.ac\.id[^"]*"|'[^']*oia\.unram\.ac\.id[^']*')/gi, '')
      .replace(/\s*\bsizes\s*=\s*(?:"[^"]*"|'[^']*')/gi, (m) =>
        updatedTag === tag ? m : ''
      );
    return updatedTag;
  });
}

export function rowNeedsBodyWork(body) {
  if (!body || typeof body !== 'object') return false;
  for (const lang of ['en', 'id']) {
    const html = body[lang];
    if (typeof html !== 'string') continue;
    if (extractWpInlineImageUrls(html).length > 0) return true;
    if (stripWordPressEmojiImages(html).removedCount > 0) return true;
  }
  return false;
}

export function readMigrationLog(logPath = DEFAULT_LOG_PATH) {
  try {
    if (!fs.existsSync(logPath)) return { entries: {} };
    const parsed = JSON.parse(fs.readFileSync(logPath, 'utf8'));
    if (parsed && typeof parsed === 'object' && parsed.entries && typeof parsed.entries === 'object') {
      return parsed;
    }
  } catch {
    // Ignore malformed log file
  }
  return { entries: {} };
}

export function writeMigrationLog(logState, logPath = DEFAULT_LOG_PATH) {
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  fs.writeFileSync(logPath, JSON.stringify(logState, null, 2) + '\n', 'utf8');
}

function getReadableTitle(titleObj) {
  if (!titleObj) return '';
  if (typeof titleObj === 'string') return titleObj;
  return titleObj.en || titleObj.id || '';
}

async function fetchAllNewsArticles(supabase) {
  const all = [];
  const pageSize = 500;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('news_articles')
      .select('id, slug, status, image, title, body')
      .order('published_at', { ascending: false, nullsFirst: false })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`Failed to fetch news_articles: ${error.message}`);
    }
    if (!Array.isArray(data) || data.length === 0) break;
    all.push(...data);
    if (data.length < pageSize) break;
  }
  return all;
}

async function triggerNewsRevalidate(accessToken) {
  const baseUrl = (
    process.env.REVALIDATE_BASE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    'http://localhost:3000'
  ).replace(/\/+$/, '');
  const endpoint = `${baseUrl}/api/revalidate`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ tags: ['news'] }),
    });
    if (res.ok) {
      const json = await res.json();
      console.log(`Cache revalidated via ${endpoint} (tags: ${(json.tags || []).join(', ')})`);
      return true;
    }
    console.warn(
      `Revalidate endpoint returned HTTP ${res.status} (${endpoint}). Hard-refresh or wait up to 5 minutes for ISR cache refresh.`
    );
  } catch (err) {
    console.warn(
      `Could not call ${endpoint} (${err?.message || err}). Hard-refresh or wait up to 5 minutes for ISR cache refresh.`
    );
  }
  return false;
}

export async function runMigration(cliArgs = process.argv.slice(2)) {
  const { help, dryRun, limit } = parseCliArgs(cliArgs);
  if (help) {
    console.log(
      'Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/migrate-wp-images.mjs [--dry-run] [--limit N]'
    );
    return;
  }

  loadEnvLocalIfMissing();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (check .env.local).'
    );
  }
  if (!adminEmail || !adminPassword) {
    throw new Error(
      'Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables. Provide them at runtime without saving credentials to disk.'
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Authenticate admin session & verify is_admin()
  const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
    email: adminEmail,
    password: adminPassword,
  });
  if (authErr || !authData?.session) {
    throw new Error(`Admin sign-in failed: ${authErr?.message || 'No active session returned'}`);
  }

  const { data: isAdmin, error: adminRpcErr } = await supabase.rpc('is_admin');
  if (adminRpcErr || isAdmin !== true) {
    await supabase.auth.signOut().catch(() => {});
    throw new Error(
      `Authorization aborted: is_admin() returned ${String(isAdmin)}${adminRpcErr ? ` (${adminRpcErr.message})` : ''}.`
    );
  }

  console.log(
    `Authenticated admin verified (${dryRun ? 'DRY-RUN MODE — no uploads or DB writes' : 'LIVE MODE'}${limit ? `, limit ${limit}` : ''}).`
  );

  // 2. Fetch news_articles rows and categorize work
  const allRows = await fetchAllNewsArticles(supabase);
  const logState = readMigrationLog();

  const emptyImageRows = [];
  const candidateRows = [];
  let skippedCount = 0;

  for (const row of allRows) {
    const slug = row.slug || row.id;
    const hasEmptyImage = !row.image || !String(row.image).trim();
    if (hasEmptyImage) {
      emptyImageRows.push({ slug, title: getReadableTitle(row.title) });
    }

    const featuredNeedsWp = isWpMediaUrl(row.image);
    const bodyNeedsWork = rowNeedsBodyWork(row.body);

    if (!featuredNeedsWp && !bodyNeedsWork) {
      skippedCount += 1;
      continue;
    }

    // Resume support: if already logged ok and featured/inline WP URLs are gone, skip
    // If previously marked ok in log, skip ONLY if it isn't flagged as failed and has no pending WP URLs;
    // any failure (`status === 'failed'`) or unmigrated WP image is processed cleanly.
    const prevLog = logState.entries[slug];
    if (prevLog?.status === 'ok' && !featuredNeedsWp && !bodyNeedsWork) {
      skippedCount += 1;
      continue;
    }

    candidateRows.push(row);
  }

  const workQueue = limit ? candidateRows.slice(0, limit) : candidateRows;
  console.log(
    `Loaded ${allRows.length} articles -> ${candidateRows.length} needing WP image/emoji migration (${skippedCount} already clean/skipped, ${emptyImageRows.length} empty featured image).`
  );

  let migratedCount = 0;
  const failures = [];
  let wpFetchCount = 0;

  for (let idx = 0; idx < workQueue.length; idx++) {
    const row = workQueue[idx];
    const slug = row.slug || row.id;
    const safeSlug = sanitizeSlugSegment(row.slug, row.id);
    const prefix = `[${idx + 1}/${workQueue.length}] ${slug}`;

    try {
      const updatePayload = {};
      const detailParts = [];
      let totalInBytes = 0;
      let totalOutBytes = 0;

      // Step 3: Migrate featured `image` if pointing to oia.unram.ac.id
      if (isWpMediaUrl(row.image)) {
        if (wpFetchCount > 0) await sleep(REQUEST_DELAY_MS);
        wpFetchCount += 1;

        const downloaded = await downloadWpImageWithFallback(row.image);
        const prepared = await prepareImageForUpload(downloaded.buffer, downloaded);
        totalInBytes += prepared.originalSize;
        totalOutBytes += prepared.finalSize;

        const storagePath = `news/${safeSlug}.${prepared.ext}`;
        if (!dryRun) {
          const { error: upErr } = await supabase.storage
            .from(BUCKET_NAME)
            .upload(storagePath, prepared.buffer, {
              upsert: true,
              contentType: prepared.mime,
              cacheControl: '31536000',
            });
          if (upErr) {
            throw new Error(`Storage upload failed (${storagePath}): ${upErr.message}`);
          }
          const { data: pub } = supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath);
          if (!pub?.publicUrl) {
            throw new Error(`Failed to obtain publicUrl for ${storagePath}`);
          }
          updatePayload.image = pub.publicUrl;
        } else {
          updatePayload.image = `[dry-run]/${storagePath}`;
        }
        detailParts.push(`${formatKb(prepared.originalSize)} -> ${formatKb(prepared.finalSize)}`);
      }

      // Step 5: Process inline <img> tags in body.en and body.id + strip s.w.org emojis
      const nextBody = {
        en: typeof row.body?.en === 'string' ? row.body.en : '<p></p>',
        id: typeof row.body?.id === 'string' ? row.body.id : '<p></p>',
      };
      let bodyChanged = false;
      let inlineIdx = 0;
      let emojisRemoved = 0;
      const inlineCache = new Map();

      for (const lang of ['en', 'id']) {
        const emojiClean = stripWordPressEmojiImages(nextBody[lang]);
        if (emojiClean.removedCount > 0) {
          nextBody[lang] = emojiClean.html;
          bodyChanged = true;
          emojisRemoved += emojiClean.removedCount;
        }

        const inlineWpUrls = extractWpInlineImageUrls(nextBody[lang]);
        for (const inlineUrl of inlineWpUrls) {
          if (inlineCache.has(inlineUrl)) continue;

          inlineIdx += 1;
          if (wpFetchCount > 0) await sleep(REQUEST_DELAY_MS);
          wpFetchCount += 1;

          const dl = await downloadWpImageWithFallback(inlineUrl);
          const prep = await prepareImageForUpload(dl.buffer, dl);
          totalInBytes += prep.originalSize;
          totalOutBytes += prep.finalSize;

          const inlineStoragePath = `news/inline/${safeSlug}-${inlineIdx}.${prep.ext}`;
          if (!dryRun) {
            const { error: upErr } = await supabase.storage
              .from(BUCKET_NAME)
              .upload(inlineStoragePath, prep.buffer, {
                upsert: true,
                contentType: prep.mime,
                cacheControl: '31536000',
              });
            if (upErr) {
              throw new Error(`Inline upload failed (${inlineStoragePath}): ${upErr.message}`);
            }
            const { data: pub } = supabase.storage
              .from(BUCKET_NAME)
              .getPublicUrl(inlineStoragePath);
            inlineCache.set(inlineUrl, pub.publicUrl);
          } else {
            inlineCache.set(inlineUrl, `[dry-run]/${inlineStoragePath}`);
          }
        }

        const replaced = replaceInlineWpImageSrc(nextBody[lang], inlineCache);
        if (replaced !== nextBody[lang]) {
          nextBody[lang] = replaced;
          bodyChanged = true;
        }
      }

      if (bodyChanged) {
        updatePayload.body = nextBody;
        if (inlineIdx > 0) detailParts.push(`${inlineIdx} inline img`);
        if (emojisRemoved > 0) detailParts.push(`-${emojisRemoved} emoji`);
      }

      if (!dryRun && Object.keys(updatePayload).length > 0) {
        const { error: dbErr } = await supabase
          .from('news_articles')
          .update(updatePayload)
          .eq('id', row.id);
        if (dbErr) {
          throw new Error(`DB update failed: ${dbErr.message}`);
        }

        logState.entries[slug] = {
          status: 'ok',
          image: updatePayload.image || row.image || null,
          inlineMigrated: inlineIdx,
          emojisRemoved,
          updatedAt: new Date().toISOString(),
        };
        writeMigrationLog(logState);
      }

      migratedCount += 1;
      const statsLabel =
        detailParts.length > 0 ? detailParts.join(', ') : `${formatKb(totalInBytes)} -> ${formatKb(totalOutBytes)}`;
      console.log(`${prefix} ... ${dryRun ? 'dry-run ok' : 'ok'} (${statsLabel})`);
    } catch (err) {
      const reason = err?.message || String(err);
      failures.push({ slug, reason });
      if (!dryRun) {
        logState.entries[slug] = {
          status: 'failed',
          reason,
          updatedAt: new Date().toISOString(),
        };
        writeMigrationLog(logState);
      }
      console.error(`${prefix} ... FAILED (${reason})`);
    }
  }

  // Trigger ISR cache revalidation when live updates succeeded
  if (!dryRun && migratedCount > 0 && authData.session.access_token) {
    await triggerNewsRevalidate(authData.session.access_token);
  }

  // Compute remaining rows still pointing at oia.unram.ac.id
  let remainingWpCount = 0;
  if (dryRun) {
    remainingWpCount = candidateRows.length;
  } else {
    const refreshedRows = await fetchAllNewsArticles(supabase);
    for (const r of refreshedRows) {
      if (
        isWpMediaUrl(r.image) ||
        extractWpInlineImageUrls(r.body?.en || '').length > 0 ||
        extractWpInlineImageUrls(r.body?.id || '').length > 0
      ) {
        remainingWpCount += 1;
      }
    }
  }

  await supabase.auth.signOut().catch(() => {});

  console.log('\n=== MIGRATION SUMMARY ===');
  console.log(`Mode:      ${dryRun ? 'DRY-RUN (no writes)' : 'LIVE'}`);
  console.log(`Total:     ${allRows.length}`);
  console.log(`Migrated:  ${migratedCount}`);
  console.log(`Skipped:   ${skippedCount}`);
  console.log(`Failed:    ${failures.length}`);
  console.log(`Remaining: ${remainingWpCount} row(s) still pointing at oia.unram.ac.id`);

  if (failures.length > 0) {
    console.log('\nFailed articles:');
    for (const f of failures) {
      console.log(`  - ${f.slug}: ${f.reason}`);
    }
  }

  if (emptyImageRows.length > 0) {
    console.log(`\nArticles with empty featured image (${emptyImageRows.length}):`);
    for (const item of emptyImageRows) {
      console.log(`  - ${item.slug} | ${item.title || '(no title)'}`);
    }
  }
}

const isCliEntry =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isCliEntry) {
  runMigration().catch((err) => {
    console.error('Migration aborted:', err?.message || err);
    process.exit(1);
  });
}
