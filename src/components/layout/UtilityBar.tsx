'use client';

import { FormEvent, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ExternalLink, Search } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';

interface UtilityBarProps {
  locale: string;
}

/**
 * Compact non-sticky top utility bar (36-40px on desktop).
 * Links to UNRAM portals, houses the site search form, and exposes the EN/ID switcher.
 * Scrolls away naturally before the sticky main header; hidden on /admin routes.
 */
export function UtilityBar({ locale }: UtilityBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (mounted && pathname && pathname.includes('/admin')) {
    return null;
  }

  const isEn = locale === 'en';

  const portals = [
    { label: 'Universitas Mataram', href: 'https://unram.ac.id' },
    { label: 'SIAKAD', href: 'https://siakad.unram.ac.id' },
    { label: isEn ? 'Library' : 'Perpustakaan', href: 'https://library.unram.ac.id' },
  ];

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    const target = trimmed
      ? `/${locale}/search/?q=${encodeURIComponent(trimmed)}`
      : `/${locale}/search/`;
    router.push(target);
  };

  return (
    <div
      role="region"
      aria-label={isEn ? 'University portals, search, and language' : 'Portal universitas, pencarian, dan bahasa'}
      className="bg-unram-950 text-blue-100 border-b border-unram-900 text-[13px]"
    >
      <Container>
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-1 py-1 sm:py-0 sm:h-[38px]">
          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-0.5">
            {portals.map((portal) => (
              <a
                key={portal.href}
                href={portal.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[36px] text-blue-100 hover:text-paper hover:underline underline-offset-4 whitespace-nowrap"
              >
                <span>{portal.label}</span>
                <ExternalLink className="w-3 h-3" strokeWidth={1.5} aria-hidden="true" />
              </a>
            ))}
          </div>

          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2.5 ml-auto">
            <form
              action={`/${locale}/search/`}
              method="get"
              role="search"
              onSubmit={handleSearchSubmit}
              className="flex items-center flex-1 sm:flex-initial min-w-0 max-w-full sm:w-48"
            >
              <label htmlFor="utility-site-search" className="sr-only">
                {isEn ? 'Search site' : 'Cari di situs'}
              </label>
              <div className="relative flex w-full">
                <input
                  id="utility-site-search"
                  name="q"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isEn ? 'Search site...' : 'Cari informasi...'}
                  className="w-full min-w-0 h-9 sm:h-7 px-2.5 rounded-l-[4px] border border-unram-700 bg-unram-900 text-[13px] text-paper placeholder:text-blue-200/75 focus:outline-none focus:ring-2 focus:ring-accent focus:z-10"
                />
                <button
                  type="submit"
                  aria-label={isEn ? 'Submit site search' : 'Cari situs'}
                  className="inline-flex items-center justify-center w-9 sm:w-7 h-9 sm:h-7 rounded-r-[4px] border border-l-0 border-unram-700 bg-unram-800 hover:bg-unram-700 text-paper focus:outline-none focus:ring-2 focus:ring-accent flex-shrink-0"
                >
                  <Search className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </form>

            <LanguageSwitcher tone="dark" />
          </div>
        </div>
      </Container>
    </div>
  );
}
