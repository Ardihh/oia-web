# Content Action Items (`docs/CONTENT_TODO.md`)

This document tracks placeholders, unverified items (`TODO: konfirmasi`), and manual setup items that require confirmation or asset uploads by the UNRAM Office of International Affairs (OIA / KUI) team.

---

## 1. Downloadable Guidebooks (`guides`)

The following guidebook entries currently have empty `fileUrl` values in `src/lib/defaultContent.ts` and `public/content/site-content.json`. Cards with empty or placeholder `fileUrl` are automatically hidden from the homepage **Panduan & Unduhan** grid and show *"Available on request"* / *"Tersedia via narahubung"* on `/admission/` until a valid file URL is saved.

| Guide ID | Title (EN / ID) | Category | Expected File | Status |
|---|---|---|---|---|
| `guide-1` | UNRAM International Student Handbook 2026/2027 / Buku Panduan Mahasiswa Internasional UNRAM 2026/2027 | International Admissions | `international-student-handbook.pdf` (~4.2 MB) | Empty `fileUrl` — upload official PDF in Admin CMS (`/admin` -> Panduan) |
| `guide-2` | Outbound Student Mobility & IISMA Guidelines / Pedoman Mobilitas Mahasiswa Keluar (IISMA & Exchange) | Student Mobility | `unram-outbound-mobility-guide.pdf` (~2.8 MB) | Empty `fileUrl` — upload official PDF in Admin CMS |
| `guide-3` | Study Permit & e-ITAS Visa Regulatory Procedure / Panduan Prosedur Visa Belajar (Study Permit) & e-ITAS | Visa & Stay Permits | `study-permit-itas-guidelines.pdf` (~1.9 MB) | Empty `fileUrl` — upload official PDF in Admin CMS |

---

## 2. Default Placeholders & Statistics Verification

| Section / File | Field / Item | Current State | Action Required (`TODO: konfirmasi`) |
|---|---|---|---|
| `hero` (`src/lib/defaultContent.ts` & `public/content/site-content.json`) | `hero.trustPill` | `TODO: replace (00+ Mitra Universitas Dunia • Akreditasi Unggul)` / English equivalent | Confirm or replace the official tagline text via Admin CMS (`/admin` -> Hero Banner), or verify `site_content` live record. |
| `about` (`src/lib/defaultContent.ts`) | `about.messageAuthor` | `TODO: replace (Nama Kepala Kantor, Ph.D.)` / English equivalent in fallback defaults (`public/content/site-content.json` lists `I Wayan Agus Arimbawa S.T., M.Eng., Ph.D`) | Confirm current Head of Office name and photo in Admin CMS (`/admin` -> Tentang Kami). |
| `stats` (`public/content/site-content.json` & `defaultContent.ts`) | `partners` (`45+`), `countries` (`18`), `students` (`120+`), `programs` (`14`) | Live numbers must be verified with KUI UNRAM database (`MoU`, `Countries`, `Annual Mobility`, `Global Programs`) | If any figure is unverified, check **"Tandai sebagai placeholder (sembunyikan dari publik)"** (`isPlaceholder: true`) in Admin CMS (`/admin` -> Angka & Dampak) until verified numbers are ready. |
| `contact` (`src/components/sections/Contact.tsx`) | `NEXT_PUBLIC_WEB3FORMS_KEY` / social URLs | Falls back to `mailto:` delivery when `NEXT_PUBLIC_WEB3FORMS_KEY` is unset or equals `TODO_REPLACE_WITH_REAL_WEB3FORMS_KEY`; verify `socialInstagram`, `socialLinkedin`, `socialYoutube`, `socialWhatsapp` in CMS | Set Web3Forms key if direct form POST is desired, and confirm official social channel URLs in Admin CMS (`/admin` -> Kontak). |

---

## 3. Audience Pathways (`audiences`) Items Pending Confirmation

The four audience pathways (`/for/international-students/`, `/for/unram-students/`, `/for/scholars/`, `/for/partners/`) were built strictly from existing `services`, `admission`, `guides`, `faq`, `partners`, and `news` content. Before adding sub-pages or specific dates/quotas, confirm the following details with KUI UNRAM (`TODO: konfirmasi`):

- **International Students (`international-students`)**:
  - `TODO: konfirmasi`: Exact intake calendar / application deadlines for degree, non-degree, summer courses, and BIPA cohorts.
  - `TODO: konfirmasi`: Updated immigration/e-ITAS fee schedule and Rusunawa dormitory room availability / monthly rates.
- **UNRAM Outbound Students (`unram-students`)**:
  - `TODO: konfirmasi`: Current year IISMA, Erasmus+, MEXT, and university-to-university exchange nomination deadlines and credit-conversion (`konversi SKS`) policy PDF.
  - `TODO: konfirmasi`: Verified overseas internship host list and internal funding / endorsement SOP.
- **Faculty & Researchers (`scholars`)**:
  - `TODO: konfirmasi`: Dedicated Visiting Scholar / Visiting Professor invitation SOP, lab hosting workflow, and researcher stay-permit (`e-ITAS`) checklist PDF.
  - `TODO: konfirmasi`: Grant/joint-research contact desk details and outbound faculty mobility guidelines.
- **Partners & Cooperation (`partners`)**:
  - `TODO: konfirmasi`: Official MoU / MoA template downloads and full list of partner university logos (transparent SVG/PNG assets with verified permissions) in Admin CMS (`/admin` -> Mitra).

---

## 4. Database Migration Reminder (Manual Run Required)

- Execute `supabase/migrations/0005_new_sections.sql` manually in the Supabase SQL Editor (Dashboard -> SQL Editor) so `public.save_site_section` accepts the new keys `quickLinks`, `audiences`, and `navigation`. See `docs/SUPABASE_SETUP.md`.
