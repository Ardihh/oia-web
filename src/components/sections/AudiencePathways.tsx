'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { CmsIcon } from '@/lib/iconRegistry';
import { useSiteContent, defaultAudiences, AudienceItem } from '@/context/ContentContext';
import { audienceHref, resolveInternalHref } from '@/lib/routes';

interface AudiencePathwaysProps {
  locale: string;
}

export function AudiencePathways({ locale }: AudiencePathwaysProps) {
  const { content } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const source: AudienceItem[] =
    Array.isArray(content?.audiences) && content.audiences.length > 0
      ? content.audiences
      : defaultAudiences;

  const audiences = [...source]
    .filter((a) => a.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .slice(0, 4);

  if (audiences.length === 0) return null;

  return (
    <section
      id="pathways"
      aria-labelledby="pathways-heading"
      className="py-12 sm:py-16 bg-paper border-b border-hairline"
    >
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-ink-soft mb-1.5">
              {isEn ? 'Audience Pathways' : 'Jalur Layanan'}
            </p>
            <h2
              id="pathways-heading"
              className="font-serif text-2xl sm:text-3xl font-normal text-ink leading-tight"
            >
              {isEn ? 'Choose Your Pathway' : 'Pilih jalur Anda'}
            </h2>
          </div>
          <p className="text-sm text-ink-soft max-w-[48ch]">
            {isEn
              ? 'Direct resources arranged for international students, UNRAM students, scholars, and partners.'
              : 'Panduan terstruktur untuk mahasiswa internasional, mahasiswa UNRAM, dosen, dan mitra.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          {audiences.map((aud) => {
            const title = (isEn ? aud.title?.en || aud.title?.id : aud.title?.id || aud.title?.en) || '';
            const intro = (isEn ? aud.intro?.en || aud.intro?.id : aud.intro?.id || aud.intro?.en) || '';
            const quickCards = (aud.cards || []).slice(0, 4);
            const targetHref = audienceHref(locale, aud.slug);

            return (
              <div
                key={aud.id}
                className="h-full flex flex-col justify-between p-5 rounded-[4px] border border-hairline bg-surface text-left"
              >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <CmsIcon name={aud.icon} className="w-6 h-6 text-unram-600" />
                    <h3 className="text-[18px] font-semibold text-ink leading-snug">
                      {title}
                    </h3>
                    <p className="text-sm text-ink-soft leading-relaxed line-clamp-2">
                      {intro}
                    </p>
                  </div>

                  {quickCards.length > 0 && (
                    <ul className="border-t border-hairline divide-y divide-hairline">
                      {quickCards.map((card) => {
                        const cardTitle =
                          (isEn ? card.title?.en || card.title?.id : card.title?.id || card.title?.en) || '';
                        const cardHref = resolveInternalHref(card.href, locale);
                        return (
                          <li key={card.id}>
                            <Link
                              href={cardHref}
                              className="flex items-center justify-between gap-2 min-h-[44px] py-2 text-sm font-medium text-ink hover:text-unram-600 hover:underline underline-offset-4"
                            >
                              <span className="line-clamp-1">{cardTitle}</span>
                              <ArrowRight
                                className="w-3.5 h-3.5 text-ink-soft flex-shrink-0"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-hairline">
                  <Link
                    href={targetHref}
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2 rounded-[6px] border border-unram-600 text-unram-600 hover:bg-unram-50 text-sm font-semibold"
                  >
                    <span>{isEn ? 'Open Pathway' : 'Buka Jalur'}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
