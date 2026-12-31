/**
 * Centralized Route Configuration & Resolver
 * Replaces hash-based navigation with clean, static, localized URLs.
 */

export type SectionKey =
  | 'about'
  | 'services'
  | 'impact'
  | 'partners'
  | 'news'
  | 'admission'
  | 'faq'
  | 'contact';

export interface SectionConfig {
  key: SectionKey;
  slug: string;
  legacyHash: string;
  kickerNumber: string;
  navKey: string;
  title: { en: string; id: string };
  description: { en: string; id: string };
}

export const SECTIONS: SectionConfig[] = [
  {
    key: 'about',
    slug: 'about',
    legacyHash: '#about',
    kickerNumber: '02',
    navKey: 'about',
    title: {
      en: 'About OIA UNRAM',
      id: 'Tentang KUI UNRAM',
    },
    description: {
      en: 'Vision, mission, institutional mandate, and leadership of the Office of International Affairs at Universitas Mataram.',
      id: 'Visi, misi, mandat kelembagaan, dan pimpinan Kantor Urusan Internasional Universitas Mataram.',
    },
  },
  {
    key: 'services',
    slug: 'services',
    legacyHash: '#services',
    kickerNumber: '03',
    navKey: 'services',
    title: {
      en: 'International Services',
      id: 'Layanan Internasional',
    },
    description: {
      en: 'End-to-end concierge services for inbound students, outbound mobility, institutional MoUs, and visa assistance.',
      id: 'Layanan menyeluruh bagi mahasiswa asing, program mobilitas keluar, kerja sama MoU, dan izin tinggal.',
    },
  },
  {
    key: 'impact',
    slug: 'impact',
    legacyHash: '#stats',
    kickerNumber: '04',
    navKey: 'stats',
    title: {
      en: 'Global Footprint & Impact',
      id: 'Capaian & Statistik Dampak',
    },
    description: {
      en: 'Verifiable metrics driving UNRAM sustained globalization, bilateral institutional engagements, and student mobility.',
      id: 'Metrik capaian nyata internasionalisasi Universitas Mataram, kemitraan bilateral, dan mobilitas mahasiswa.',
    },
  },
  {
    key: 'partners',
    slug: 'partners',
    legacyHash: '#partners',
    kickerNumber: '05',
    navKey: 'partners',
    title: {
      en: 'Partner Universities & Consortia',
      id: 'Mitra Universitas & Konsorsium',
    },
    description: {
      en: 'Active institutional partnerships spanning Australia, Japan, Germany, Malaysia, and esteemed global consortia.',
      id: 'Kemitraan institusi aktif di Australia, Jepang, Jerman, Malaysia, serta konsorsium akademik terkemuka dunia.',
    },
  },
  {
    key: 'news',
    slug: 'news',
    legacyHash: '#news',
    kickerNumber: '06',
    navKey: 'news',
    title: {
      en: 'News & Announcements',
      id: 'Berita & Pengumuman',
    },
    description: {
      en: 'Official press releases, international activities, visiting delegations, and academic exchange opportunities.',
      id: 'Kabar terkini, kunjungan delegasi, program pertukaran, dan agenda global terbaru di Universitas Mataram.',
    },
  },
  {
    key: 'admission',
    slug: 'admission',
    legacyHash: '#admission',
    kickerNumber: '07',
    navKey: 'admission',
    title: {
      en: 'International Admission & Guides',
      id: 'Penerimaan Mahasiswa Asing & Panduan',
    },
    description: {
      en: 'Application workflows, eligibility criteria, downloadable handbooks, and visa clearance for prospective students.',
      id: 'Alur pendaftaran mahasiswa internasional, kriteria berkas, dokumen buku panduan, dan pengurusan izin belajar.',
    },
  },
  {
    key: 'faq',
    slug: 'faq',
    legacyHash: '#faq',
    kickerNumber: '08',
    navKey: 'faq',
    title: {
      en: 'Frequently Asked Questions',
      id: 'Tanya Jawab (FAQ)',
    },
    description: {
      en: 'Direct answers regarding admissions, scholarships, study permits, accommodation, and campus life in Lombok.',
      id: 'Jawaban lengkap seputar beasiswa, izin tinggal, akomodasi, perkuliahan, dan kehidupan kampus di Lombok.',
    },
  },
  {
    key: 'contact',
    slug: 'contact',
    legacyHash: '#contact',
    kickerNumber: '09',
    navKey: 'contact',
    title: {
      en: 'Contact & Location',
      id: 'Kontak & Lokasi Kantor',
    },
    description: {
      en: 'Office location at UNRAM Rectorate Building, office hours, direct inquiries, and verified social channels.',
      id: 'Lokasi kantor KUI di Gedung Rektorat UNRAM, jam kerja, saluran konsultasi resmi, dan peta lokasi.',
    },
  },
];

const LEGACY_HASH_MAP: Record<string, SectionKey> = {
  about: 'about',
  services: 'services',
  stats: 'impact', // #stats -> impact
  impact: 'impact',
  partners: 'partners',
  news: 'news',
  admission: 'admission',
  faq: 'faq',
  contact: 'contact',
};

export const AUDIENCE_SLUGS = [
  'international-students',
  'unram-students',
  'scholars',
  'partners',
] as const;

export type AudienceSlug = (typeof AUDIENCE_SLUGS)[number];

/**
 * Return clean localized path for a section, e.g. /en/services/
 */
export function sectionHref(locale: string, key: SectionKey | string): string {
  const normLocale = locale === 'id' ? 'id' : 'en';
  const section = SECTIONS.find((s) => s.key === key || s.slug === key);
  if (!section) {
    return `/${normLocale}/`;
  }
  return `/${normLocale}/${section.slug}/`;
}

/**
 * Return clean localized path for an audience page, e.g. /en/for/international-students/
 */
export function audienceHref(locale: string, slug: string): string {
  const normLocale = locale === 'id' ? 'id' : 'en';
  const cleanSlug = slug.trim().replace(/^\/+|\/+$/g, '');
  if (!cleanSlug) return `/${normLocale}/`;
  return `/${normLocale}/for/${cleanSlug}/`;
}

/**
 * Validate CMS-authored href: must be a recognized internal route from routes config
 * or a valid https:// URL. Rejects empty strings, javascript:, http://, or broken paths.
 */
export function isValidCmsHref(
  href: string | undefined | null,
  extraAudienceSlugs: string[] = []
): boolean {
  if (!href || typeof href !== 'string') return false;
  const trimmed = href.trim();
  if (!trimmed) return false;

  // Reject unsafe protocols and plain anchors
  if (trimmed.startsWith('#')) return false;
  if (/^(javascript|data|vbscript|http):/i.test(trimmed)) return false;

  // External HTTPS URL
  if (trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' && parsed.hostname.includes('.');
    } catch {
      return false;
    }
  }

  // Must be root-relative internal route
  if (!trimmed.startsWith('/')) return false;

  const [rawPath] = trimmed.split(/[?#]/);
  let normalized = rawPath.replace(/\/+$/, '') || '/';

  // Strip optional leading locale (/en or /id)
  if (normalized === '/en' || normalized === '/id') {
    normalized = '/';
  } else if (normalized.startsWith('/en/') || normalized.startsWith('/id/')) {
    normalized = normalized.slice(3) || '/';
  }

  if (normalized === '/' || normalized === '/search') {
    return true;
  }

  // Match known section routes (and /news/[slug])
  const sectionSlugs = SECTIONS.map((s) => s.slug);
  for (const slug of sectionSlugs) {
    if (normalized === `/${slug}`) {
      return true;
    }
    if (slug === 'news' && /^\/news\/[a-z0-9-]+$/i.test(normalized)) {
      return true;
    }
  }

  // Match audience routes (/for/[slug])
  const allowedAudiences = new Set<string>([
    ...AUDIENCE_SLUGS,
    ...extraAudienceSlugs.map((s) => s.trim()).filter(Boolean),
  ]);
  if (normalized.startsWith('/for/')) {
    const slugPart = normalized.slice(5);
    return Boolean(slugPart && !slugPart.includes('/') && allowedAudiences.has(slugPart));
  }

  return false;
}

/**
 * Get section config by key
 */
export function getSectionByKey(key: string): SectionConfig | undefined {
  return SECTIONS.find((s) => s.key === key);
}

/**
 * Get section config by slug
 */
export function getSectionBySlug(slug: string): SectionConfig | undefined {
  return SECTIONS.find((s) => s.slug === slug);
}

/**
 * Get section by legacy hash (#services, #stats, etc.)
 */
export function getSectionByLegacyHash(rawHash: string): SectionConfig | undefined {
  const clean = rawHash.replace(/^[#\/]+/, '').toLowerCase().trim();
  const key = LEGACY_HASH_MAP[clean];
  if (!key) return undefined;
  return SECTIONS.find((s) => s.key === key);
}

/**
 * Check if a string is a legacy section hash
 */
export function isLegacyHash(rawHash: string): boolean {
  const clean = rawHash.replace(/^[#\/]+/, '').toLowerCase().trim();
  return Boolean(LEGACY_HASH_MAP[clean]);
}

/**
 * Resolve any internal href (legacy hash, relative path, or external URL)
 * into a valid localized URL. Does NOT rewrite the database, but resolves
 * dynamically at render time.
 */
export function resolveInternalHref(
  href: string | undefined | null,
  locale: string
): string {
  if (!href) {
    return `/${locale === 'id' ? 'id' : 'en'}/`;
  }

  const trimmed = href.trim();
  const normLocale = locale === 'id' ? 'id' : 'en';

  // 1. External links or protocols: preserve as-is
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }

  // 2. Legacy hash values (e.g. "#contact", "#services", "#stats", etc.)
  if (trimmed.startsWith('#')) {
    const cleanKey = trimmed.replace('#', '').toLowerCase();
    const mappedKey = LEGACY_HASH_MAP[cleanKey];
    if (mappedKey) {
      return sectionHref(normLocale, mappedKey);
    }
    // Fallback: if it's just '#' or unknown hash, return home
    return `/${normLocale}/`;
  }

  // 3. Already a localized clean path (e.g. "/en/services/", "/id/admission/", "/en/for/scholars/")
  if (trimmed === '/en' || trimmed === '/en/' || trimmed === '/id' || trimmed === '/id/') {
    return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
  }
  if (trimmed.startsWith('/en/') || trimmed.startsWith('/id/')) {
    const [pathPart, suffixPart] = trimmed.split(/(?=[?#])/);
    const cleanPath = pathPart.replace(/\/(en|id)\/stats\/?$/, '/$1/impact/');
    const withSlash = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
    return suffixPart ? `${withSlash}${suffixPart}` : withSlash;
  }

  // 4. Relative section slug without locale (e.g. "/services/", "services", "/impact/")
  const [pathOnly, suffixOnly] = trimmed.split(/(?=[?#])/);
  if (pathOnly === '/') {
    return suffixOnly ? `/${normLocale}/${suffixOnly}` : `/${normLocale}/`;
  }

  const cleanSlug = pathOnly.replace(/^\/+|\/+$/g, '').toLowerCase();
  const section = SECTIONS.find((s) => s.slug === cleanSlug || s.key === cleanSlug);
  if (section) {
    const base = sectionHref(normLocale, section.key);
    return suffixOnly ? `${base}${suffixOnly}` : base;
  }

  // 5. General root-relative path (e.g. "/for/international-students/", "/news/?category=...", "/search/")
  if (trimmed.startsWith('/')) {
    const withSlash = pathOnly.endsWith('/') ? pathOnly : `${pathOnly}/`;
    return suffixOnly ? `/${normLocale}${withSlash}${suffixOnly}` : `/${normLocale}${withSlash}`;
  }

  return `/${normLocale}/${trimmed}/`;
}
