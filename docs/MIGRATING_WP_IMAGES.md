# Migrating WordPress Images

This guide explains how to copy legacy WordPress news images from `oia.unram.ac.id` into the Supabase Storage bucket `site-media` (`news/<slug>.<ext>` and `news/inline/<slug>-<n>.<ext>`) and remove obsolete `s.w.org` emoji `<img>` tags from `public.news_articles`.

## Prerequisites

- Supabase project credentials in `.env.local`:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- An existing admin account registered in `public.admin_users`. Never use or expose `SUPABASE_SERVICE_ROLE_KEY`.
- `sharp` installed in `devDependencies` (`npm install`).

## Environment Variables

Provide credentials strictly at runtime (never commit credentials or place passwords in tracked files):

- `ADMIN_EMAIL` — Admin account email registered in Supabase Auth & `admin_users`
- `ADMIN_PASSWORD` — Admin account password
- `REVALIDATE_BASE_URL` *(optional)* — Base URL for `POST /api/revalidate` (defaults to `NEXT_PUBLIC_SITE_URL` or `http://localhost:3000`)

## Commands

### 1. Dry-run preview (3 articles)

Downloads sample images and reports sizes without uploading to Storage or modifying database rows:

```bash
ADMIN_EMAIL="admin@unram.ac.id" ADMIN_PASSWORD="..." node scripts/migrate-wp-images.mjs --dry-run --limit 3
```

Windows PowerShell 5.1:

```powershell
$env:ADMIN_EMAIL="admin@unram.ac.id"; $env:ADMIN_PASSWORD="..."; node scripts/migrate-wp-images.mjs --dry-run --limit 3
```

### 2. Migrate a small batch (3 articles)

```bash
ADMIN_EMAIL="admin@unram.ac.id" ADMIN_PASSWORD="..." node scripts/migrate-wp-images.mjs --limit 3
```

Verify that the 3 migrated images load cleanly on `/en/news/`, `/id/news/`, and `/en/news/<slug>/`.

### 3. Full migration & resuming failures

```bash
ADMIN_EMAIL="admin@unram.ac.id" ADMIN_PASSWORD="..." node scripts/migrate-wp-images.mjs
```

- Already migrated rows (`supabase.co`) are skipped automatically.
- Per-slug progress (`ok` / `failed` + reason) is stored in `scripts/.migrate-wp-images.log.json` (gitignored).
- Re-running the same command retries only failures or rows still referencing `oia.unram.ac.id` / `s.w.org`.
- Rows with an empty `image` column are left untouched and listed (`slug` + `title`) at the end of the summary for manual upload via `/admin`.
- Updating `news_articles` automatically records previous row snapshots via trigger `trg_news_article_revision`.
- At the end of a live run, the script triggers `POST /api/revalidate` (`tags: ["news"]`). If your deployment URL is unreachable locally, hard-refresh the browser or wait up to 5 minutes for ISR cache refresh.
