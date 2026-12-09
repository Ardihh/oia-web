# UNRAM Office of International Affairs (OIA / KUI) — Design System

This document captures the current visual tokens and the revised design, card, typography, accessibility, and zero-animation rules for the public site and admin CMS.

---

## 1. Color Palette

### Brand Blues (UNRAM Identity)
| Token | Hex | Role |
|---|---|---|
| `--blue-50` | `#F0F4FA` | Subtle hover surface, quiet banner background |
| `--blue-100` | `#DCE6F4` | Image container placeholder, hover tint |
| `--blue-200` | `#B9CDE9` | Light secondary text on dark surfaces |
| `--blue-300` | `#8DAAD6` | Eyebrows/labels on dark backgrounds |
| `--blue-400` | `#5C82BE` | Hover border accent on hairline cards |
| `--blue-500` | `#3A63A5` | Mid blue |
| `--blue-600` | `#2A4E8C` | Primary brand blue, links, active accents, focus ring |
| `--blue-700` | `#213F73` | Hover state for brand blue links/buttons |
| `--blue-800` | `#1B335D` | Dark border divider on dark surfaces |
| `--blue-900` | `#142547` | Deep navy |
| `--blue-950` | `#0C1830` | Footer, high-contrast dark band, stats band |

### Neutrals & Surfaces
| Token | Hex | Role |
|---|---|---|
| `--paper` | `#FAF9F6` | Primary page background |
| `--surface` | `#FFFFFF` | Card, panel, and input surface |
| `--ink` | `#0F1A2E` | Primary body and heading text |
| `--ink-soft` | `#4B5669` | Secondary text, metadata, soft icons |
| `--hairline` | `#E4E2DB` | 1px borders and horizontal/vertical dividers |

### Single Accent
| Token | Hex | Role |
|---|---|---|
| `--accent` | `#E0A82E` | Warm amber/gold for primary CTA buttons |
| `--accent-hover` | `#D29B24` | Instant hover fill for primary CTA buttons |

---

## 2. Typography

- **Display / Headings (`--font-display`)**: `Newsreader`, Georgia, serif (`400` normal weight for editorial headings; italic optional for a single emphasized hero word).
- **Body / UI (`--font-body`)**: `Instrument Sans`, system sans-serif.
- **Numerals**: `tabular-nums` (`font-variant-numeric: lining-nums tabular-nums`) for numbers, dates, and key metrics.
- **Scale & Readability**:
  - Card titles: `16px`–`18px`, weight `600`.
  - Card descriptions and body text: at least `14px` (`text-sm`). Nothing important at `12px` or below.
  - Alignment: left-aligned and anchored to the layout grid.

---

## 3. Surfaces, Cards & Borders (Revised Rules)

Cards are allowed and expected across navigation panels, quick-access tiles, audience cards, guides, and news summaries (replacing the earlier "no card grids" rule):

- **Card container**:
  - Background: `#FFFFFF` (`bg-surface`)
  - Border: `1px solid #E4E2DB` (`border border-hairline`)
  - Border radius: `4px` to `6px` (`rounded-[4px]` / `rounded-[6px]`)
  - Padding: `16px` to `20px` (`p-4` to `p-5`)
  - Row consistency: equal heights within a row (`h-full flex flex-col justify-between`)
- **Card typography**:
  - Title: `16px`–`18px` (`text-base` to `text-[18px]`), weight `600` (`font-semibold`)
  - Description: `14px` (`text-sm`), clamped to 2 lines (`line-clamp-2`)
- **Icons**:
  - One icon style: `lucide-react` line icons, `strokeWidth={1.5}`, size `20px`–`24px` (`w-5 h-5` to `w-6 h-6`), color brand blue (`text-unram-600`) or ink-soft (`text-ink-soft`).
- **Explicitly banned**:
  - Gradients (except the sole hero background scrim documented in Section 4a), glows, colored shadows
  - Icons inside colored circles
  - Pill shapes (for cards, tags, or navigation items)
  - Emoji
  - Stock handshake or globe imagery

### 3a. Hero Brand-Navy Gradient Scrim Exception
The full-width home hero background media uses the site's **only** gradient: a directional `#0C1830` (`--blue-950`) scrim over the hero photo/video so white typography maintains at least WCAG AA contrast even across bright areas. No purple or multi-hue gradients are used:
- Desktop (`md+`): left-to-right in `--blue-950` (`0%` ~0.92 opacity -> `45%` ~0.78 -> `75%` ~0.25 -> `100%` transparent, scaled by `soft` / `medium` / `strong` presets).
- Mobile (`<768px`): bottom-to-top in `--blue-950` (bottom ~0.92 -> `55%` ~0.60 -> top ~0.15).

---

## 4. Zero-Animation Rule (Public Site & Admin)

Content comes first. The entire product (public site and admin CMS) has **zero animation**:

- No `motion/react` or `framer-motion` imports, components, or hooks (`AnimatePresence`, `whileInView`, `useInView`, `useReducedMotion`).
- No `transition-*`, `duration-*`, `animate-*`, or `ease-*` classes anywhere under `src/`.
- No CSS `@keyframes`, CSS `animation`, CSS `transition`, `scroll-behavior: smooth`, or JS `behavior: 'smooth'` / `requestAnimationFrame` animations.
- No hover transforms (`scale`, `translate`, `rotate`), fades, slides, crossfades, skeleton shimmers, pulsing dots, or spinning loaders.
  - Use plain text for loading states (e.g. `"Memuat..."`, `"Menyimpan..."`).
  - Key numbers render as static numbers (no count-up animations).
- **Instant state changes**:
  - Hover and focus change color, border color, or underline only.
  - Menus, card panels, accordions, modals, and drawers open and close instantly.
  - No carousels or auto-rotating banners.
- **Motion exceptions (only two components allowlisted)**:
  1. `HeroMedia.tsx` (`src/components/sections/HeroMedia.tsx`): optional muted looping background `<video>` (gated on `>=768px`, `prefers-reduced-motion: no-preference`, `!connection.saveData`, post-`load` playback, and keyboard pause/play toggle).
  2. `AnimatedCounter.tsx` (`src/components/ui/AnimatedCounter.tsx`): once-per-view count-up using plain React, `IntersectionObserver` (`threshold: 0.3`), and `requestAnimationFrame` (ease-out cubic ~1.4s; no `motion` library, no glow/scale/spring, SSR final values preserved, `sr-only` accessible total, locale thousands separator, decimal support, width reserved in `ch`, and immediate final value under `prefers-reduced-motion` or `Save-Data`).
- Enforced automatically via `npm run check:motion` ([scripts/check-motion.mjs](../scripts/check-motion.mjs)).

---

## 5. Layout, Accessibility & Responsiveness

- **Breakpoints**: Fully responsive at `360px`, `390px`, `768px`, `1024px`, `1280px`, and `1536px` with zero horizontal overflow.
- **Landmarks & Headings**: Single `<h1>` per page, semantic `<header>`, `<nav>`, `<main id="main-content">`, `<footer>`, skip-to-content link.
- **Focus States**: Clearly visible `2px` outline (`#2A4E8C`) with `2px` offset (`:focus-visible`).
- **Contrast & Tap Targets**: WCAG AA color contrast; interactive links/buttons at least `44px` tap target height (`>= 48px` for mobile menu card rows; `>= 88px` for quick-access tiles).
