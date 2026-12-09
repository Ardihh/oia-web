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
 * Thin top utility bar modelled structurally after university global affairs headers.
 * Links to UNRAM portals, houses the site search form, and exposes the EN/ID switcher.
 * Intentionally contains no public Admin/Login link and stays hidden on /admin routes.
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
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-1.5">
          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1">
            {portals.map((portal) => (
              <a
                key={portal.href}
                href={portal.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[36px] py-1 text-blue-100 hover:text-paper hover:underline underline-offset-4"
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
              className="flex items-center flex-1 sm:flex-initial min-w-0 max-w-full sm:w-52"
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
                  className="w-full min-w-0 h-11 sm:h-9 px-3 rounded-l-[4px] border border-unram-700 bg-unram-900 text-[13px] text-paper placeholder:text-blue-200/75 focus:outline-none focus:ring-2 focus:ring-accent focus:z-10"
                />
                <button
                  type="submit"
                  aria-label={isEn ? 'Submit site search' : 'Cari situs'}
                  className="inline-flex items-center justify-center w-11 sm:w-9 h-11 sm:h-9 rounded-r-[4px] border border-l-0 border-unram-700 bg-unram-800 hover:bg-unram-700 text-paper focus:outline-none focus:ring-2 focus:ring-accent flex-shrink-0"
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
