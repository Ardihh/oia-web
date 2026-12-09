'use client';

import Link from 'next/link';
import { ArrowRight, ExternalLink, FileDown, FileText } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { useSiteContent, GuideItem } from '@/context/ContentContext';

interface HomeGuidesProps {
  locale: string;
}

export function isValidGuideUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed === '#contact' || trimmed === '#') return false;
  if (trimmed.startsWith('https://io.unram.ac.id') || trimmed.startsWith('http://io.unram.ac.id')) {
    return false;
  }
  if (trimmed.toLowerCase().includes('todo')) return false;
  return true;
}

export function HomeGuides({ locale }: HomeGuidesProps) {
  const { content } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const getField = (field: any): string => {
    if (!field) return '';
    if (typeof field === 'object') {
      return field[lang] || field.id || field.en || '';
    }
    return String(field);
  };

  const guides: GuideItem[] = Array.isArray(content?.guides) ? content.guides : [];
  const validGuides = guides.filter((g) => isValidGuideUrl(g.fileUrl)).slice(0, 4);

  const gridCols =
    validGuides.length === 4
      ? 'lg:grid-cols-4'
      : validGuides.length === 2
      ? 'md:grid-cols-2'
      : validGuides.length === 1
      ? 'md:grid-cols-1 max-w-md'
      : 'md:grid-cols-3';

  return (
    <section
      id="guides"
      aria-labelledby="guides-heading"
      className="py-12 sm:py-16 bg-paper border-b border-hairline"
    >
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-ink-soft mb-1.5">
              {isEn ? 'Guides & Downloads' : 'Panduan & Unduhan'}
            </p>
            <h2
              id="guides-heading"
              className="font-serif text-2xl sm:text-3xl font-normal text-ink leading-tight"
            >
              {isEn ? 'Official Handbooks & Guidelines' : 'Buku Panduan & Dokumen Resmi'}
            </h2>
          </div>

          <Link
            href={`/${locale}/admission/`}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-unram-600 hover:text-unram-700 hover:underline underline-offset-4 flex-shrink-0"
          >
            <span>{isEn ? 'Admission & all guides' : 'Semua panduan & alur masuk'}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        {validGuides.length === 0 ? (
          <div className="p-6 rounded-[4px] border border-hairline bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileText
                className="w-5 h-5 text-unram-600 flex-shrink-0 mt-0.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <p className="text-sm text-ink-soft leading-relaxed">
                {isEn
                  ? 'Official PDF handbooks are currently being updated. Admission steps and guidance remain available on the Admission page.'
                  : 'Berkas panduan PDF sedang diperbarui. Tahapan pendaftaran dan informasi panduan tetap tersedia di halaman Penerimaan.'}
              </p>
            </div>
            <Link
              href={`/${locale}/admission/`}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-[6px] border border-unram-600 text-unram-600 hover:bg-unram-50 text-sm font-semibold flex-shrink-0"
            >
              <span>{isEn ? 'Open Admission' : 'Buka Penerimaan'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridCols} gap-4 sm:gap-5`}>
            {validGuides.map((guide, idx) => {
              const title = getField(guide.title);
              const desc = getField(guide.desc);
              const isExternal =
                guide.fileUrl.startsWith('http://') || guide.fileUrl.startsWith('https://');

              return (
                <div
                  key={guide.id || idx}
                  className="h-full flex flex-col justify-between p-5 rounded-[4px] border border-hairline bg-surface hover:border-unram-600"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <FileText
                        className="w-5 h-5 text-unram-600 flex-shrink-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      {guide.fileSize && (
                        <span className="text-[13px] font-mono text-ink-soft">
                          {guide.fileSize}
                        </span>
                      )}
                    </div>

                    <h3 className="text-[17px] font-semibold text-ink leading-snug line-clamp-2">
                      {title}
                    </h3>

                    {desc && (
                      <p className="text-sm text-ink-soft leading-[1.55] line-clamp-2">
                        {desc}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-hairline">
                    <a
                      href={guide.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2 rounded-[6px] bg-unram-50 hover:bg-unram-100 border border-hairline text-unram-600 text-sm font-semibold"
                    >
                      {isExternal ? (
                        <ExternalLink className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      ) : (
                        <FileDown className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      )}
                      <span>
                        {isExternal
                          ? isEn
                            ? 'View Guide'
                            : 'Lihat'
                          : isEn
                            ? 'Download'
                            : 'Unduh'}
                      </span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
