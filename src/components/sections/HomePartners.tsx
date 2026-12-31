'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { useSiteContent, defaultPartners } from '@/context/ContentContext';

interface HomePartnersProps {
  locale: string;
}

export function HomePartners({ locale }: HomePartnersProps) {
  const { content, mediaUrl } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const partnersData = content?.partners || defaultPartners;
  const partnerList = Array.isArray(partnersData?.items) ? partnersData.items : [];

  const title =
    partnersData?.title?.[lang] ||
    (isEn ? 'Partner Universities & Consortia' : 'Mitra Universitas & Konsorsium');

  return (
    <section
      id="partners-preview"
      aria-labelledby="home-partners-heading"
      className="py-12 sm:py-16 bg-paper border-b border-hairline"
    >
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-ink-soft mb-1.5">
              {isEn ? 'Global Network' : 'Mitra Kerja Sama'}
            </p>
            <h2
              id="home-partners-heading"
              className="font-serif text-2xl sm:text-3xl font-normal text-ink leading-tight"
            >
              {title}
            </h2>
          </div>

          <Link
            href={`/${locale}/partners/`}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-unram-600 hover:text-unram-700 hover:underline underline-offset-4 flex-shrink-0"
          >
            <span>{isEn ? 'View all partners' : 'Lihat semua mitra'}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        {partnerList.length === 0 ? (
          <div className="p-6 rounded-[4px] border border-hairline bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-ink-soft">
              {isEn
                ? 'Partner university directory is currently being updated.'
                : 'Daftar institusi mitra sedang diperbarui.'}
            </p>
            <Link
              href={`/${locale}/partners/`}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-unram-600 hover:underline underline-offset-4"
            >
              <span>{isEn ? 'Visit partners page' : 'Buka halaman mitra'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {partnerList.map((partner, index) => {
              const logoSrc = mediaUrl(partner.logo);
              const logoElement = (
                <div className="relative w-full h-10 flex items-center justify-center grayscale opacity-75 group-hover:grayscale-0 group-hover:opacity-100">
                  {logoSrc ? (
                    <Image
                      src={logoSrc}
                      alt={partner.name || `Partner ${index + 1}`}
                      width={160}
                      height={48}
                      className="object-contain max-h-9 w-auto"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-ink text-center line-clamp-2">
                      {partner.name}
                    </span>
                  )}
                </div>
              );

              return (
                <div
                  key={partner.id || index}
                  className="group p-4 rounded-[4px] bg-surface border border-hairline hover:border-unram-600 flex items-center justify-center min-h-[92px]"
                  title={
                    partner.name
                      ? `${partner.name}${partner.country ? ` (${partner.country})` : ''}`
                      : undefined
                  }
                >
                  {partner.url ? (
                    <a
                      href={partner.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-full flex items-center justify-center"
                      aria-label={partner.name}
                    >
                      {logoElement}
                    </a>
                  ) : (
                    logoElement
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
