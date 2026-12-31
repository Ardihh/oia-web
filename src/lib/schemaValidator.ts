/**
 * Strict schema validator and version migrator for UNRAM Site Content
 */

import { SiteContent, defaultSiteContent, CURRENT_SCHEMA_VERSION } from '@/lib/defaultContent';

export interface ValidationResult {
  valid: boolean;
  schemaVersion: number;
  errors: string[];
  sanitizedContent?: SiteContent;
}

export { CURRENT_SCHEMA_VERSION };

/**
 * Validate a candidate SiteContent object
 */
export function validateSiteContent(data: any): ValidationResult {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return {
      valid: false,
      schemaVersion: 0,
      errors: ['Data konten situs harus berupa objek JSON valid.'],
    };
  }

  // Version check
  const version = typeof data.schemaVersion === 'number' ? data.schemaVersion : 1;

  // 1. Hero
  if (!data.hero || typeof data.hero !== 'object') {
    errors.push('Bagian "hero" tidak ditemukan atau bukan objek.');
  } else {
    if (!data.hero.titlePrefix || !data.hero.titleHighlight) {
      errors.push('Bagian "hero" kehilangan kolom judul wajib.');
    }
  }

  // 2. About
  if (!data.about || typeof data.about !== 'object') {
    errors.push('Bagian "about" tidak ditemukan.');
  } else {
    if (!Array.isArray(data.about?.missionItems?.id) || !Array.isArray(data.about?.missionItems?.en)) {
      errors.push('Poin misi ("about.missionItems") harus berupa array dwibahasa.');
    }
  }

  // 3. Stats items
  if (!data.stats || !Array.isArray(data.stats.items)) {
    errors.push('Bagian "stats.items" harus berupa daftar array.');
  }

  // 4. Services items
  if (!data.services || !Array.isArray(data.services.items)) {
    errors.push('Bagian "services.items" harus berupa daftar array.');
  }

  // 5. FAQ items
  if (!data.faq || !Array.isArray(data.faq.items)) {
    errors.push('Bagian "faq.items" harus berupa daftar array.');
  }

  // 6. Contact
  if (!data.contact || typeof data.contact !== 'object') {
    errors.push('Bagian "contact" tidak ditemukan.');
  }

  // 7. Guides
  if (data.guides !== undefined && !Array.isArray(data.guides)) {
    errors.push('Bagian "guides" harus berupa array dokumen.');
  }

  // 8. News
  if (data.news !== undefined && !Array.isArray(data.news)) {
    errors.push('Bagian "news" harus berupa array artikel.');
  }

  // 9. Admission Steps
  if (data.admissionSteps !== undefined && !Array.isArray(data.admissionSteps)) {
    errors.push('Bagian "admissionSteps" harus berupa array langkah.');
  }

  // 10. Partners
  if (data.partners !== undefined && typeof data.partners !== 'object') {
    errors.push('Bagian "partners" harus berupa objek.');
  } else if (data.partners && data.partners.items !== undefined && !Array.isArray(data.partners.items)) {
    errors.push('Bagian "partners.items" harus berupa daftar array mitra.');
  }

  // 11. Quick Links (optional for backward compatibility)
  if (data.quickLinks !== undefined && !Array.isArray(data.quickLinks)) {
    errors.push('Bagian "quickLinks" harus berupa daftar array.');
  }

  // 12. Audiences (optional for backward compatibility)
  if (data.audiences !== undefined && !Array.isArray(data.audiences)) {
    errors.push('Bagian "audiences" harus berupa daftar array.');
  }

  // 13. Navigation (optional for backward compatibility)
  if (data.navigation !== undefined && !Array.isArray(data.navigation)) {
    errors.push('Bagian "navigation" harus berupa daftar array grup menu.');
  }

  if (errors.length > 0) {
    return {
      valid: false,
      schemaVersion: version,
      errors,
    };
  }

  // Build clean sanitized object
  const sanitizedContent: SiteContent = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: data.updatedAt || new Date().toISOString(),
    hero: {
      ...defaultSiteContent.hero,
      ...data.hero,
      ctaStudy: data.hero?.ctaStudy || data.hero?.ctaPrimary || defaultSiteContent.hero.ctaStudy,
      ctaPartner: data.hero?.ctaPartner || data.hero?.ctaSecondary || defaultSiteContent.hero.ctaPartner,
      bgImageAlt: data.hero?.bgImageAlt || defaultSiteContent.hero.bgImageAlt,
      isDecorative: typeof data.hero?.isDecorative === 'boolean' ? data.hero.isDecorative : false,
      mediaType: data.hero?.mediaType === 'video' ? 'video' : 'image',
      videoUrl: typeof data.hero?.videoUrl === 'string' ? data.hero.videoUrl : '',
      scrim:
        data.hero?.scrim === 'soft' || data.hero?.scrim === 'strong'
          ? data.hero.scrim
          : 'medium',
      focus: {
        x:
          data.hero?.focus?.x === 'left' || data.hero?.focus?.x === 'right'
            ? data.hero.focus.x
            : 'center',
        y:
          data.hero?.focus?.y === 'top' || data.hero?.focus?.y === 'bottom'
            ? data.hero.focus.y
            : 'center',
      },
    },
    about: {
      ...defaultSiteContent.about,
      ...data.about,
      missionItems: {
        id: Array.isArray(data.about?.missionItems?.id) ? data.about.missionItems.id : defaultSiteContent.about.missionItems.id,
        en: Array.isArray(data.about?.missionItems?.en) ? data.about.missionItems.en : defaultSiteContent.about.missionItems.en,
      },
    },
    admissionSteps: Array.isArray(data.admissionSteps) && data.admissionSteps.length > 0
      ? data.admissionSteps
      : defaultSiteContent.admissionSteps,
    stats: {
      ...(defaultSiteContent?.stats || {}),
      ...(data.stats || {}),
      items: Array.isArray(data.stats?.items) ? data.stats.items : (defaultSiteContent?.stats?.items || []),
    },
    services: {
      ...(defaultSiteContent?.services || {}),
      ...(data.services || {}),
      items: Array.isArray(data.services?.items) ? data.services.items : (defaultSiteContent?.services?.items || []),
    },
    faq: {
      ...(defaultSiteContent?.faq || {}),
      ...(data.faq || {}),
      items: Array.isArray(data.faq?.items) ? data.faq.items : (defaultSiteContent?.faq?.items || []),
    },
    contact: {
      ...defaultSiteContent.contact,
      ...(data.contact || {}),
      addressContent:
        data.contact?.addressContent || data.contact?.address || defaultSiteContent.contact.addressContent,
      emailValue: data.contact?.emailValue || data.contact?.email || defaultSiteContent.contact.emailValue,
      phoneValue: data.contact?.phoneValue || data.contact?.phone || defaultSiteContent.contact.phoneValue,
      hoursValue:
        data.contact?.hoursValue || data.contact?.officeHours || defaultSiteContent.contact.hoursValue,
      mapUrl: data.contact?.mapUrl || data.contact?.googleMapsEmbed || defaultSiteContent.contact.mapUrl,
    },
    guides: Array.isArray(data.guides)
      ? data.guides.map((g: any) => ({
          ...g,
          fileUrl:
            typeof g.fileUrl === 'string' &&
            (g.fileUrl.startsWith('https://io.unram.ac.id') ||
              g.fileUrl.startsWith('http://io.unram.ac.id'))
              ? ''
              : g.fileUrl || '',
        }))
      : defaultSiteContent.guides,
    news: Array.isArray(data.news) ? data.news : defaultSiteContent.news,
    partners: data.partners && typeof data.partners === 'object'
      ? {
          ...defaultSiteContent.partners,
          ...data.partners,
          items: Array.isArray(data.partners?.items)
            ? data.partners.items
            : (defaultSiteContent.partners?.items || []),
        }
      : defaultSiteContent.partners,
    quickLinks: Array.isArray(data.quickLinks) && data.quickLinks.length > 0
      ? data.quickLinks.map((q: any, idx: number) => ({
          id: String(q?.id || `ql-${idx + 1}`),
          label: q?.label && typeof q.label === 'object' ? q.label : { id: '', en: '' },
          hint: q?.hint && typeof q.hint === 'object' ? q.hint : { id: '', en: '' },
          icon: typeof q?.icon === 'string' && q.icon ? q.icon : 'globe',
          href: typeof q?.href === 'string' ? q.href : '/',
          order: typeof q?.order === 'number' ? q.order : idx + 1,
          enabled: typeof q?.enabled === 'boolean' ? q.enabled : true,
        }))
      : defaultSiteContent.quickLinks,
    audiences: Array.isArray(data.audiences) && data.audiences.length > 0
      ? data.audiences.map((a: any, idx: number) => ({
          id: String(a?.id || `aud-${idx + 1}`),
          slug: String(a?.slug || `audience-${idx + 1}`).trim(),
          title: a?.title && typeof a.title === 'object' ? a.title : { id: '', en: '' },
          intro: a?.intro && typeof a.intro === 'object' ? a.intro : { id: '', en: '' },
          icon: typeof a?.icon === 'string' && a.icon ? a.icon : 'compass',
          cards: Array.isArray(a?.cards)
            ? a.cards.map((c: any, cIdx: number) => ({
                id: String(c?.id || `card-${idx + 1}-${cIdx + 1}`),
                icon: typeof c?.icon === 'string' && c.icon ? c.icon : 'file-text',
                title: c?.title && typeof c.title === 'object' ? c.title : { id: '', en: '' },
                desc: c?.desc && typeof c.desc === 'object' ? c.desc : { id: '', en: '' },
                href: typeof c?.href === 'string' ? c.href : '/',
              }))
            : [],
          relatedFaqIds: Array.isArray(a?.relatedFaqIds)
            ? a.relatedFaqIds.map((id: any) => String(id))
            : [],
          newsCategory:
            a?.newsCategory && typeof a.newsCategory === 'object' ? a.newsCategory : undefined,
          order: typeof a?.order === 'number' ? a.order : idx + 1,
          enabled: typeof a?.enabled === 'boolean' ? a.enabled : true,
        }))
      : defaultSiteContent.audiences,
    navigation: Array.isArray(data.navigation) && data.navigation.length > 0
      ? data.navigation.map((g: any, gIdx: number) => ({
          id: String(g?.id || `nav-${gIdx + 1}`),
          group: String(g?.group || `group-${gIdx + 1}`),
          label: g?.label && typeof g.label === 'object' ? g.label : { id: '', en: '' },
          viewAllHref: typeof g?.viewAllHref === 'string' ? g.viewAllHref : '/',
          viewAllLabel:
            g?.viewAllLabel && typeof g.viewAllLabel === 'object'
              ? g.viewAllLabel
              : { id: 'Lihat semua', en: 'View all' },
          order: typeof g?.order === 'number' ? g.order : gIdx + 1,
          enabled: typeof g?.enabled === 'boolean' ? g.enabled : true,
          items: Array.isArray(g?.items)
            ? g.items.map((item: any, iIdx: number) => ({
                id: String(item?.id || `nav-item-${gIdx + 1}-${iIdx + 1}`),
                icon: typeof item?.icon === 'string' && item.icon ? item.icon : 'globe',
                title:
                  item?.title && typeof item.title === 'object' ? item.title : { id: '', en: '' },
                description:
                  item?.description && typeof item.description === 'object'
                    ? item.description
                    : { id: '', en: '' },
                href: typeof item?.href === 'string' ? item.href : '/',
                order: typeof item?.order === 'number' ? item.order : iIdx + 1,
                enabled: typeof item?.enabled === 'boolean' ? item.enabled : true,
              }))
            : [],
        }))
      : defaultSiteContent.navigation,
  };

  return {
    valid: true,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    errors: [],
    sanitizedContent,
  };
}

/**
 * Trigger browser download of raw data string as emergency recovery backup
 */
export function downloadRawBackup(rawJsonString: string, filename = 'unram-raw-backup.json') {
  if (typeof window === 'undefined') return;
  const blob = new Blob([rawJsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
