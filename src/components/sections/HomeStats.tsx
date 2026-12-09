'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { useSiteContent, StatItem } from '@/context/ContentContext';

interface HomeStatsProps {
  locale: string;
}

export function isPlaceholderStat(stat: StatItem): boolean {
  if (stat.isPlaceholder) return true;
  const val = String(stat.value || '').trim().toLowerCase();
  const descId = String(stat.desc?.id || '').toLowerCase();
  const descEn = String(stat.desc?.en || '').toLowerCase();
  return val === '' || /^0+$/.test(val) || val.includes('todo') || descId.includes('todo') || descEn.includes('todo');
}

export function HomeStats({ locale }: HomeStatsProps) {
  const { content } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const statsConfig = content?.stats;
  const rawItems: StatItem[] = Array.isArray(statsConfig?.items) ? statsConfig.items : [];
  const items = rawItems.filter((item) => !isPlaceholderStat(item));

  if (items.length === 0) {
    return null;
  }

  const title = statsConfig?.title?.[lang] || (isEn ? 'Key Numbers' : 'Angka Kunci');

  return (
    <section
      id="stats"
      aria-labelledby="home-stats-heading"
      className="py-12 sm:py-16 bg-unram-950 text-paper border-b border-unram-900"
    >
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-blue-200 mb-1.5">
              {isEn ? 'Global Footprint' : 'Capaian Internasional'}
            </p>
            <h2
              id="home-stats-heading"
              className="font-serif text-2xl sm:text-3xl font-normal text-paper leading-tight"
            >
              {title}
            </h2>
          </div>

          <Link
            href={`/${locale}/impact/`}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-blue-200 hover:text-paper hover:underline underline-offset-4 flex-shrink-0"
          >
            <span>{isEn ? 'Impact overview' : 'Detail capaian'}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-unram-800 divide-y sm:divide-y-0 sm:divide-x divide-unram-800">
          {items.map((stat, idx) => {
            const label = stat.label?.[lang] || stat.label?.id || '';
            const desc = stat.desc?.[lang] || stat.desc?.id || '';
            const numeric = parseInt(String(stat.value).replace(/[^0-9]/g, ''), 10);
            const displayVal = Number.isNaN(numeric)
              ? String(stat.value)
              : numeric.toLocaleString(isEn ? 'en-US' : 'id-ID');

            return (
              <div
                key={stat.id || idx}
                className="py-6 sm:py-8 px-4 sm:px-6 text-left flex flex-col justify-start"
              >
                <div className="font-serif text-4xl sm:text-[46px] font-normal text-paper tabular-nums leading-none tracking-tight">
                  <span>{displayVal}</span>
                  {stat.suffix && <span className="ml-0.5">{stat.suffix}</span>}
                </div>
                <h3 className="text-base font-semibold text-blue-100 mt-3 leading-snug">
                  {label}
                </h3>
                {desc && (
                  <p className="text-sm text-blue-200/85 mt-1 leading-relaxed">
                    {desc}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
