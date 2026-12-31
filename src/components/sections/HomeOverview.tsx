'use client';

import { QuickLinksStrip } from '@/components/sections/QuickLinksStrip';
import { AudiencePathways } from '@/components/sections/AudiencePathways';
import { HomeNotices } from '@/components/sections/HomeNotices';
import { HomeGuides } from '@/components/sections/HomeGuides';
import { HomeStats } from '@/components/sections/HomeStats';
import { HomePartners } from '@/components/sections/HomePartners';
import { RelatedPortals } from '@/components/sections/RelatedPortals';

interface HomeOverviewProps {
  locale: string;
}

export function HomeOverview({ locale }: HomeOverviewProps) {
  return (
    <>
      <QuickLinksStrip locale={locale} />
      <AudiencePathways locale={locale} />
      <HomeNotices locale={locale} />
      <HomeGuides locale={locale} />
      <HomeStats locale={locale} />
      <HomePartners locale={locale} />
      <RelatedPortals locale={locale} />
    </>
  );
}
