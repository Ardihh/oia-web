'use client';

import { useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { isPlaceholderStat } from '@/components/sections/HomeStats';
import { useSiteContent } from '@/context/ContentContext';

interface ImpactStatsProps {
  locale: string;
}

export function ImpactStats({ locale }: ImpactStatsProps) {
  const t = useTranslations('stats');
  const { content } = useSiteContent();
  const lang = locale === 'en' ? 'en' : 'id';

  const statsConfig = content?.stats;
  const kicker = statsConfig?.kicker?.[lang] || t('kicker');
  const title = statsConfig?.title?.[lang] || t('title');
  const subtitle = statsConfig?.subtitle?.[lang] || t('subtitle');
  const rawStatItems = Array.isArray(statsConfig?.items) ? statsConfig.items : [];
  const statItems = rawStatItems.filter((item) => !isPlaceholderStat(item));

  return (
    <section
      id="stats"
      aria-label="Impact Statistics"
      className="py-12 lg:py-16 bg-unram-950 text-paper border-b border-unram-900"
    >
      <Container>
        {/* Section Heading */}
        <SectionHeading
          as="h1"
          kicker={`04 — ${kicker}`}
          title={title}
          subtitle={subtitle}
          light
          className="mb-10"
        />

        {/* Four Columns Separated by Vertical Hairlines, No Icons, No Cards (DESIGN.md) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-unram-800/80 divide-y sm:divide-y-0 sm:divide-x divide-unram-800/80">
          {statItems.map((stat, index) => {
            const label = stat.label?.[lang] || stat.label?.id || '';
            const desc = stat.desc?.[lang] || stat.desc?.id || '';

            return (
              <div
                key={stat.id || index}
                className="py-8 sm:py-10 px-6 sm:px-8 text-left flex flex-col justify-start"
              >
                {/* Global Footprint Stat Numeral */}
                <div className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-normal text-paper tabular-nums leading-none tracking-tight">
                  <AnimatedCounter
                    value={stat.value}
                    suffix={stat.suffix}
                    locale={locale}
                  />
                </div>

                {/* Small Label (Instrument Sans 500) */}
                <h2 className="font-sans font-medium text-sm sm:text-base text-blue-100 mt-4 leading-snug">
                  {label}
                </h2>

                {/* Description */}
                <p className="text-sm text-blue-200 mt-1 leading-relaxed">
                  {desc}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
