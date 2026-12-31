'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { HeroMedia } from '@/components/sections/HeroMedia';
import { useSiteContent } from '@/context/ContentContext';
import { sectionHref } from '@/lib/routes';

interface HeroProps {
  locale: string;
}

/**
 * Full-width home hero banner with background photo or optional ambient video,
 * directional brand-navy scrim, left-aligned white typography, and two CTAs.
 */
export function Hero({ locale }: HeroProps) {
  const t = useTranslations('hero');
  const { content, mediaUrl } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const heroData = content?.hero;
  const badge = (heroData?.badge?.[lang] || t('badge') || '').trim();
  const titlePrefix = heroData?.titlePrefix?.[lang] || t('titlePrefix');
  const titleHighlight = heroData?.titleHighlight?.[lang] || t('titleHighlight');
  const subtitle = heroData?.subtitle?.[lang] || t('subtitle');
  const ctaStudy = heroData?.ctaStudy?.[lang] || t('ctaStudy');
  const ctaPartner = heroData?.ctaPartner?.[lang] || t('ctaPartner');

  const rawImage = heroData?.bgImage || '/images/hero-campus.jpg';
  const resolvedImage = mediaUrl(rawImage) || '/images/hero-campus.jpg';
  const imageAlt =
    heroData?.bgImageAlt?.[lang] ||
    (isEn
      ? 'Universitas Mataram Rectorate and Office of International Affairs Campus, Lombok'
      : 'Gedung Rektorat dan Kantor Urusan Internasional Universitas Mataram, Lombok');

  const resolvedVideo = heroData?.videoUrl ? mediaUrl(heroData.videoUrl) : '';

  return (
    <section
      id="hero"
      aria-label={isEn ? 'Hero Banner' : 'Banner Utama'}
      className="relative w-full overflow-hidden bg-unram-950 min-h-[460px] sm:min-h-[500px] lg:min-h-[clamp(480px,70vh,640px)] flex flex-col justify-end lg:justify-center"
    >
      <HeroMedia
        mediaType={heroData?.mediaType || 'image'}
        imageSrc={resolvedImage}
        imageAlt={imageAlt}
        isDecorative={Boolean(heroData?.isDecorative)}
        videoSrc={resolvedVideo}
        scrim={heroData?.scrim || 'medium'}
        focus={heroData?.focus}
        controlsClassName="bottom-4 right-4 lg:bottom-20 lg:right-6"
        isEn={isEn}
      />

      <Container className="relative z-10 w-full pt-12 pb-8 sm:pb-10 lg:py-16 lg:pb-24">
        <div className="max-w-2xl text-left space-y-4">
          {badge && (
            <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-blue-200">
              {badge}
            </p>
          )}

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-normal text-white leading-[1.14] tracking-[-0.02em] max-w-[20ch]">
            {titlePrefix}{' '}
            {titleHighlight && (
              <em className="italic font-serif font-normal text-accent">
                {titleHighlight}
              </em>
            )}
          </h1>

          {subtitle && (
            <p className="text-base sm:text-[17px] text-white/95 leading-[1.6] max-w-[54ch]">
              {subtitle}
            </p>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <Link
              href={sectionHref(locale, 'admission')}
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[44px] py-2.5 rounded-[6px] bg-accent hover:bg-accent-hover text-ink font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-unram-950"
            >
              <span>{ctaStudy}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <Link
              href={sectionHref(locale, 'contact')}
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[44px] py-2.5 rounded-[6px] border border-white text-white hover:bg-white/15 bg-transparent font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-unram-950"
            >
              <span>{ctaPartner}</span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
