'use client';

import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { CmsIcon } from '@/lib/iconRegistry';
import { useSiteContent, defaultQuickLinks, QuickLinkItem } from '@/context/ContentContext';
import { resolveInternalHref } from '@/lib/routes';

interface QuickLinksStripProps {
  locale: string;
}

/**
 * Quick-access tile strip: renders as a white bar overlapping the bottom edge
 * of the hero on desktop (>=1024px) and a clean non-overlapping grid below 1024px.
 */
export function QuickLinksStrip({ locale }: QuickLinksStripProps) {
  const { content } = useSiteContent();
  const isEn = locale === 'en';

  const source: QuickLinkItem[] =
    Array.isArray(content?.quickLinks) && content.quickLinks.length > 0
      ? content.quickLinks
      : defaultQuickLinks;

  const tiles = [...source]
    .filter((t) => t.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .slice(0, 8);

  if (tiles.length === 0) return null;

  const lgGridClass =
    tiles.length === 4 || tiles.length === 8 ? 'lg:grid-cols-4' : 'lg:grid-cols-6';

  return (
    <section
      aria-label={isEn ? 'Quick Access' : 'Akses Cepat'}
      className="bg-paper border-b border-hairline pt-6 pb-8 lg:pt-0 lg:pb-10"
    >
      <Container className="relative z-20 lg:-mt-14">
        <div
          className={`grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 lg:gap-0 ${lgGridClass} lg:rounded-[6px] lg:border lg:border-hairline lg:bg-surface lg:overflow-hidden`}
        >
          {tiles.map((tile, idx) => {
            const label =
              (isEn ? tile.label?.en || tile.label?.id : tile.label?.id || tile.label?.en) || '';
            const hint =
              (isEn ? tile.hint?.en || tile.hint?.id : tile.hint?.id || tile.hint?.en) || '';
            const href = resolveInternalHref(tile.href, locale);
            const hasTopDividerOnEight =
              (tiles.length === 4 || tiles.length === 8) && idx >= 4 ? 'lg:border-t lg:border-hairline' : '';
            const hasLeftDividerDesktop =
              idx > 0 && !((tiles.length === 4 || tiles.length === 8) && idx === 4)
                ? 'lg:border-l lg:border-hairline'
                : '';

            return (
              <Link
                key={tile.id}
                href={href}
                className={`group min-h-[88px] lg:min-h-[104px] h-full p-4 rounded-[4px] lg:rounded-none border lg:border-0 border-hairline bg-surface hover:border-unram-600 hover:bg-unram-50 flex flex-col justify-between text-left ${hasLeftDividerDesktop} ${hasTopDividerOnEight}`}
              >
                <CmsIcon
                  name={tile.icon}
                  className="w-5 h-5 text-unram-600 mb-2 flex-shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-[15px] font-semibold text-ink group-hover:text-unram-600 leading-snug line-clamp-2">
                    {label}
                  </div>
                  {hint && (
                    <p className="text-sm text-ink-soft leading-snug line-clamp-1">
                      {hint}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
