'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { useSiteContent } from '@/context/ContentContext';
import { sectionHref } from '@/lib/routes';

interface HeroProps {
  locale: string;
}

export function Hero({ locale }: HeroProps) {
  const t = useTranslations('hero');
  const { content, mediaUrl } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const heroData = content?.hero as any;
  const badge = heroData?.badge?.[lang] || t('badge');
  const titlePrefix = heroData?.titlePrefix?.[lang] || t('titlePrefix');
  const titleHighlight = heroData?.titleHighlight?.[lang] || t('titleHighlight');
  const subtitle = heroData?.subtitle?.[lang] || t('subtitle');
  const ctaStudy =
    heroData?.ctaStudy?.[lang] || heroData?.ctaPrimary?.[lang] || t('ctaStudy');
  const ctaPartner =
    heroData?.ctaPartner?.[lang] || heroData?.ctaSecondary?.[lang] || t('ctaPartner');
  const bgImage = mediaUrl(heroData?.bgImage || '/images/hero-campus.jpg') || '/images/hero-campus.jpg';
  const bgImageAlt =
    heroData?.bgImageAlt?.[lang] ||
    (isEn
      ? 'Universitas Mataram Rectorate and Office of International Affairs Campus, Lombok'
      : 'Gedung Rektorat dan Kantor Urusan Internasional Universitas Mataram, Lombok');

  return (
    <section
      id="hero"
      aria-label={isEn ? 'Hero Banner' : 'Banner Utama'}
      className="py-8 sm:py-10 lg:py-12 bg-paper border-b border-hairline"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[6px] border border-hairline overflow-hidden bg-surface">
          {/* Left Column: Solid High-Contrast UNRAM Navy Panel (No gradients/overlays) */}
          <div className="lg:col-span-7 bg-unram-950 text-paper p-6 sm:p-8 lg:p-10 flex flex-col justify-between text-left space-y-6">
            <div className="space-y-4">
              <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-blue-200">
                {badge}
              </p>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-paper leading-[1.14] tracking-[-0.02em] line-clamp-3">
                {titlePrefix}{' '}
                <em className="italic font-serif font-normal text-accent">
                  {titleHighlight}
                </em>
              </h1>

              <p className="text-base text-blue-100 leading-[1.6] max-w-[54ch] line-clamp-2">
                {subtitle}
              </p>
            </div>

            {/* At most 2 CTA buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href={sectionHref(locale, 'admission')}
                className="inline-flex items-center justify-center gap-2 px-6 min-h-[44px] py-2.5 rounded-[6px] bg-accent hover:bg-accent-hover text-ink font-semibold text-sm"
              >
                <span>{ctaStudy}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>

              <Link
                href={sectionHref(locale, 'contact')}
                className="inline-flex items-center justify-center gap-2 px-6 min-h-[44px] py-2.5 rounded-[6px] border border-blue-300/70 text-paper hover:bg-unram-900 bg-transparent font-semibold text-sm"
              >
                <span>{ctaPartner}</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Static Priority Campus Photo Beside Text */}
          <div className="lg:col-span-5 relative aspect-[4/3] lg:aspect-auto lg:min-h-[340px] w-full bg-unram-100 border-t lg:border-t-0 lg:border-l border-hairline">
            <Image
              src={bgImage}
              alt={bgImageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
