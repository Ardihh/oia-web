#!/usr/bin/env node
/**
 * Fails if any motion, CSS transition/animation, smooth-scroll, or hover-transform
 * patterns appear under src/.
 *
 * Usage: npm run check:motion
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');

const TARGET_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.css',
  '.scss',
  '.mdx',
]);

// Documented allowlist: only HeroMedia (ambient video) and AnimatedCounter (viewport count-up) are permitted motion exceptions
const ALLOWLIST = [
  {
    file: 'src/components/sections/HeroMedia.tsx',
    rule: '*',
    reason: 'Optional muted hero background video (gated on viewport >=768px, reduced-motion, and saveData).',
  },
  {
    file: 'src/components/ui/AnimatedCounter.tsx',
    rule: 'raf',
    reason: 'Once-per-view IntersectionObserver + ease-out cubic requestAnimationFrame count-up on Global Footprint & Impact stats (gated on prefers-reduced-motion and Save-Data).',
  },
];

const RULES = [
  {
    name: 'motion-library',
    regex: /\b(?:motion\/react|framer-motion|AnimatePresence|whileInView|useInView|useReducedMotion)\b/,
  },
  {
    name: 'css-transition-class',
    regex: /\btransition-[a-zA-Z0-9_-]+/,
  },
  {
    name: 'css-transition-prop',
    regex: /\btransition\s*:/,
  },
  {
    name: 'duration-class',
    regex: /\bduration-[a-zA-Z0-9_-]+/,
  },
  {
    name: 'animate-class',
    regex: /\banimate-[a-zA-Z0-9_-]+/,
  },
  {
    name: 'ease-class',
    regex: /\bease-[a-zA-Z0-9_-]+/,
  },
  {
    name: 'keyframes',
    regex: /@keyframes/,
  },
  {
    name: 'animation-keyword',
    regex: /\banimation(?:-[a-zA-Z0-9_-]+)?\b/i,
  },
  {
    name: 'raf',
    regex: /\brequestAnimationFrame\b/,
  },
  {
    name: 'smooth-scroll',
    regex: /\bscroll-smooth\b|scroll-behavior\s*:\s*smooth|behavior\s*:\s*['"]smooth['"]/,
  },
  {
    name: 'entrance-animation-class',
    regex: /\b(?:fade-in|fade-out|slide-in-from-[a-zA-Z0-9_-]+|slide-out-to-[a-zA-Z0-9_-]+|zoom-in(?:-[a-zA-Z0-9_-]+)?|zoom-out(?:-[a-zA-Z0-9_-]+)?)\b/,
  },
  {
    name: 'hover-transform',
    regex: /(?:hover|focus|active|group-hover(?:\/[a-zA-Z0-9_-]+)?):(?:scale|translate|rotate)-[a-zA-Z0-9_.\[\]-]+/,
  },
  {
    name: 'shimmer',
    regex: /shimmer/i,
  },
];

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile() && TARGET_EXTENSIONS.has(path.extname(entry.name))) {
      results.push(fullPath);
    }
  }
  return results;
}

if (!fs.existsSync(SRC_DIR)) {
  console.error('check:motion error: src directory not found.');
  process.exit(1);
}

const files = walkFiles(SRC_DIR);
const violations = [];

for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    for (const rule of RULES) {
      const match = lineText.match(rule.regex);
      if (match) {
        const isAllowlisted = ALLOWLIST.some(
          (entry) => entry.file === rel && (entry.rule === '*' || entry.rule === rule.name)
        );
        if (!isAllowlisted) {
          violations.push({
            file: rel,
            line: lineNum,
            rule: rule.name,
            token: match[0],
            preview: lineText.trim(),
          });
        }
      }
    }
  });
}

if (violations.length > 0) {
  console.error(`check:motion failed with ${violations.length} violation(s):\n`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line} [${v.rule}] matched "${v.token}" -> ${v.preview}`);
  }
  process.exit(1);
}

console.log(`check:motion passed: scanned ${files.length} files under src/ with 0 violations.`);
