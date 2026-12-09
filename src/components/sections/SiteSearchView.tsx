'use client';

import { Suspense, useEffect, useMemo, useRef, useState, FormEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  ExternalLink,
  HelpCircle,
  Newspaper,
  Search,
  X,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { isValidGuideUrl } from '@/components/sections/HomeGuides';
import { useSiteContent } from '@/context/ContentContext';
import { getArticleSlug } from '@/lib/newsUtils';
import { resolveInternalHref } from '@/lib/routes';
import { cn } from '@/lib/utils';

type SearchKind = 'all' | 'news' | 'service' | 'guide' | 'faq';

interface SearchResultItem {
  id: string;
  kind: Exclude<SearchKind, 'all'>;
  title: string;
  summary: string;
  meta: string;
  href: string;
  isExternal: boolean;
  guideAvailable?: boolean;
}

interface SearchUrlSyncProps {
  onQuerySync: (q: string) => void;
}

function SearchUrlSync({ onQuerySync }: SearchUrlSyncProps) {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';
  const prevQRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevQRef.current !== q) {
      prevQRef.current = q;
      onQuerySync(q);
    }
  }, [q, onQuerySync]);

  return null;
}

function getLocalizedText(field: { id?: string; en?: string } | string | undefined | null, lang: 'en' | 'id'): string {
  if (!field) return '';
  if (typeof field === 'object') {
    return (field[lang] || field.id || field.en || '').trim();
  }
  return String(field).trim();
}

function stripTags(raw: string): string {
  return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

interface SiteSearchViewProps {
  locale: string;
}

/**
 * Client-side site search over already loaded CMS content (published news, services, guides, FAQ).
 * Filters strictly by title and summary/answer with instant UI updates and zero external requests.
 */
export function SiteSearchView({ locale }: SiteSearchViewProps) {
  const isEn = locale === 'en';
  const lang: 'en' | 'id' = isEn ? 'en' : 'id';
  const router = useRouter();
  const { content } = useSiteContent();

  const [query, setQuery] = useState('');
  const [activeKind, setActiveKind] = useState<SearchKind>('all');

  const indexedItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];

    const newsList = Array.isArray(content?.news) ? content.news : [];
    for (const article of newsList) {
      if (article.status === 'draft') continue;
      const title = getLocalizedText(article.title, lang);
      const summary = stripTags(getLocalizedText(article.summary, lang));
      const cat = getLocalizedText(article.category, lang);
      const date = getLocalizedText(article.date, lang);
      if (!title && !summary) continue;
      items.push({
        id: `news-${article.id}`,
        kind: 'news',
        title,
        summary,
        meta: [date, cat].filter(Boolean).join(' • '),
        href: `/${locale}/news/${getArticleSlug(article)}/`,
        isExternal: false,
      });
    }

    const serviceList = Array.isArray(content?.services?.items) ? content.services.items : [];
    for (const srv of serviceList) {
      const title = getLocalizedText(srv.title, lang);
      const summary = stripTags(getLocalizedText(srv.desc, lang));
      if (!title && !summary) continue;
      items.push({
        id: `service-${srv.id}`,
        kind: 'service',
        title,
        summary,
        meta: isEn ? 'International Office Service' : 'Layanan KUI UNRAM',
        href: resolveInternalHref(srv.href || '/services/', locale),
        isExternal: typeof srv.href === 'string' && srv.href.startsWith('http'),
      });
    }

    const guideList = Array.isArray(content?.guides) ? content.guides : [];
    for (const guide of guideList) {
      const title = getLocalizedText(guide.title, lang);
      const summary = stripTags(getLocalizedText(guide.desc, lang));
      const category = getLocalizedText(guide.category, lang);
      if (!title && !summary) continue;
      const hasFile = isValidGuideUrl(guide.fileUrl);
      const href = hasFile ? guide.fileUrl : `/${locale}/admission/`;
      const isExternal = hasFile && /^https?:\/\//i.test(guide.fileUrl);
      items.push({
        id: `guide-${guide.id}`,
        kind: 'guide',
        title,
        summary,
        meta: [
          category || (isEn ? 'Guidebook' : 'Panduan'),
          guide.fileSize || '',
          !hasFile ? (isEn ? 'Available on request' : 'Tersedia via narahubung') : '',
        ]
          .filter(Boolean)
          .join(' • '),
        href,
        isExternal,
        guideAvailable: hasFile,
      });
    }

    const faqList = Array.isArray(content?.faq?.items) ? content.faq.items : [];
    for (const faq of faqList) {
      const title = getLocalizedText(faq.q, lang);
      const summary = stripTags(getLocalizedText(faq.a, lang));
      if (!title && !summary) continue;
      items.push({
        id: `faq-${faq.id}`,
        kind: 'faq',
        title,
        summary,
        meta: isEn ? 'Frequently Asked Questions' : 'Tanya Jawab (FAQ)',
        href: `/${locale}/faq/`,
        isExternal: false,
      });
    }

    return items;
  }, [content, isEn, lang, locale]);

  const trimmedQuery = query.trim();
  const tokens = useMemo(
    () =>
      trimmedQuery
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [trimmedQuery]
  );

  const queryMatchedItems = useMemo(() => {
    if (tokens.length === 0) return [];
    return indexedItems.filter((item) => {
      const haystack = `${item.title} ${item.summary} ${item.meta}`.toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [indexedItems, tokens]);

  const countsByKind = useMemo(() => {
    const base = {
      all: queryMatchedItems.length,
      news: 0,
      service: 0,
      guide: 0,
      faq: 0,
    };
    for (const item of queryMatchedItems) {
      base[item.kind] += 1;
    }
    return base;
  }, [queryMatchedItems]);

  const visibleResults = useMemo(() => {
    if (activeKind === 'all') return queryMatchedItems;
    return queryMatchedItems.filter((item) => item.kind === activeKind);
  }, [activeKind, queryMatchedItems]);

  const applyQueryAndUrl = (nextVal: string) => {
    setQuery(nextVal);
    const clean = nextVal.trim();
    const target = clean
      ? `/${locale}/search/?q=${encodeURIComponent(clean)}`
      : `/${locale}/search/`;
    router.replace(target);
  };

  const handleInputChange = (val: string) => {
    setQuery(val);
  };

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    applyQueryAndUrl(query);
  };

  const handleClear = () => {
    setActiveKind('all');
    applyQueryAndUrl('');
  };

  const kindLabel = (kind: Exclude<SearchKind, 'all'>) => {
    switch (kind) {
      case 'news':
        return isEn ? 'News' : 'Berita';
      case 'service':
        return isEn ? 'Service' : 'Layanan';
      case 'guide':
        return isEn ? 'Guide' : 'Panduan';
      case 'faq':
        return 'FAQ';
    }
  };

  const KindIcon = ({ kind }: { kind: Exclude<SearchKind, 'all'> }) => {
    const cls = 'w-5 h-5 text-unram-600 flex-shrink-0';
    switch (kind) {
      case 'news':
        return <Newspaper className={cls} strokeWidth={1.5} aria-hidden="true" />;
      case 'service':
        return <Briefcase className={cls} strokeWidth={1.5} aria-hidden="true" />;
      case 'guide':
        return <BookOpen className={cls} strokeWidth={1.5} aria-hidden="true" />;
      case 'faq':
        return <HelpCircle className={cls} strokeWidth={1.5} aria-hidden="true" />;
    }
  };

  const filterTabs: { id: SearchKind; label: string; count: number }[] = [
    { id: 'all', label: isEn ? 'All Results' : 'Semua Hasil', count: countsByKind.all },
    { id: 'news', label: isEn ? 'News' : 'Berita', count: countsByKind.news },
    { id: 'service', label: isEn ? 'Services' : 'Layanan', count: countsByKind.service },
    { id: 'guide', label: isEn ? 'Guides' : 'Panduan', count: countsByKind.guide },
    { id: 'faq', label: 'FAQ', count: countsByKind.faq },
  ];

  const suggestedQueries = isEn
    ? ['Visa', 'IISMA', 'Scholarship', 'BIPA', 'MoU']
    : ['Visa', 'IISMA', 'Beasiswa', 'BIPA', 'MoU'];

  return (
    <section className="py-12 lg:py-16 bg-paper">
      <Suspense fallback={null}>
        <SearchUrlSync onQuerySync={setQuery} />
      </Suspense>

      <Container>
        <SectionHeading
          as="h1"
          kicker={isEn ? 'SITE SEARCH' : 'PENCARIAN SITUS'}
          title={isEn ? 'Search OIA UNRAM Resources' : 'Cari Informasi KUI UNRAM'}
          subtitle={
            isEn
              ? 'Search published news, office services, handbooks, and FAQs across the portal.'
              : 'Temukan berita terbit, layanan KUI, panduan unduhan, dan tanya jawab (FAQ).'
          }
          className="mb-8"
        />

        {/* Search Input Form */}
        <form
          role="search"
          onSubmit={handleFormSubmit}
          className="max-w-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8"
        >
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <label htmlFor="site-search-input" className="sr-only">
              {isEn ? 'Search keyword' : 'Kata kunci pencarian'}
            </label>
            <input
              id="site-search-input"
              name="q"
              type="search"
              value={query}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={
                isEn
                  ? 'Type a keyword (e.g. visa, IISMA, scholarship, BIPA)...'
                  : 'Ketik kata kunci (misal: visa, IISMA, beasiswa, BIPA)...'
              }
              className="w-full h-12 pl-10 pr-10 rounded-[6px] border border-hairline bg-surface text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-unram-600 focus:ring-offset-2"
            />
            {query && (
              <button
                type="button"
                onClick={handleClear}
                aria-label={isEn ? 'Clear search query' : 'Hapus kata kunci'}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-[4px] text-ink-soft hover:text-ink"
              >
                <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] rounded-[6px] bg-unram-600 hover:bg-unram-700 text-paper text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-unram-600 focus:ring-offset-2"
          >
            <Search className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>{isEn ? 'Search' : 'Cari'}</span>
          </button>
        </form>

        {/* Empty Query State */}
        {!trimmedQuery ? (
          <div className="p-6 sm:p-8 rounded-[6px] border border-hairline bg-surface max-w-3xl space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-serif text-xl font-normal text-ink">
                {isEn ? 'Start typing to filter content' : 'Mulai ketik untuk menyaring konten'}
              </h2>
              <p className="text-sm text-ink-soft leading-[1.6]">
                {isEn
                  ? `Search is active across ${indexedItems.length} published items (news, services, guides, and FAQs).`
                  : `Pencarian tersedia pada ${indexedItems.length} entri konten publik (berita terbit, layanan, panduan, dan FAQ).`}
              </p>
            </div>

            <div>
              <p className="text-[13px] font-medium uppercase tracking-[0.1em] text-ink-soft mb-2.5">
                {isEn ? 'Popular Keywords' : 'Kata Kunci Populer'}
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestedQueries.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => applyQueryAndUrl(term)}
                    className="inline-flex items-center px-3.5 min-h-[44px] rounded-[4px] border border-hairline bg-paper text-sm font-medium text-ink hover:border-unram-600 hover:text-unram-600"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary + Kind Filter Tabs */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-hairline">
              <p className="text-sm text-ink-soft">
                {isEn ? (
                  <>
                    Found <strong className="text-ink">{countsByKind.all}</strong> results for{' '}
                    <span className="font-semibold text-ink">&ldquo;{trimmedQuery}&rdquo;</span>
                  </>
                ) : (
                  <>
                    Ditemukan <strong className="text-ink">{countsByKind.all}</strong> hasil untuk{' '}
                    <span className="font-semibold text-ink">&ldquo;{trimmedQuery}&rdquo;</span>
                  </>
                )}
              </p>

              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={isEn ? 'Filter search results by type' : 'Saring hasil berdasarkan jenis'}>
                {filterTabs.map((tab) => {
                  const isActive = activeKind === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveKind(tab.id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-[4px] border text-[13px] font-medium',
                        isActive
                          ? 'bg-unram-950 text-paper border-unram-950'
                          : 'bg-surface text-ink border-hairline hover:border-unram-400 hover:text-unram-600'
                      )}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={cn(
                          'tabular-nums text-[13px]',
                          isActive ? 'text-blue-200' : 'text-ink-soft'
                        )}
                      >
                        ({tab.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Results List or Zero Results */}
            {visibleResults.length === 0 ? (
              <div className="p-8 rounded-[6px] border border-hairline bg-surface max-w-2xl space-y-4">
                <h2 className="font-serif text-xl font-normal text-ink">
                  {isEn ? 'No matching entries found' : 'Tidak ada hasil yang cocok'}
                </h2>
                <p className="text-sm text-ink-soft leading-[1.6]">
                  {isEn
                    ? 'Try a broader keyword or switch category filter. You can also browse our directory pages directly.'
                    : 'Coba gunakan kata kunci yang lebih umum atau ubah filter jenis konten di atas.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center px-4 min-h-[44px] rounded-[6px] border border-hairline bg-paper text-sm font-semibold text-ink hover:border-unram-600"
                  >
                    {isEn ? 'Reset search' : 'Atur ulang pencarian'}
                  </button>
                  <Link
                    href={`/${locale}/contact/`}
                    className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-[6px] bg-unram-600 hover:bg-unram-700 text-paper text-sm font-semibold"
                  >
                    <span>{isEn ? 'Contact OIA UNRAM' : 'Hubungi KUI UNRAM'}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleResults.map((item) => {
                  const cardInner = (
                    <div className="h-full p-5 rounded-[6px] border border-hairline bg-surface hover:border-unram-400 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-2 min-w-0">
                            <KindIcon kind={item.kind} />
                            <span className="text-[13px] font-medium px-2 py-0.5 rounded-[4px] border border-hairline bg-unram-50 text-unram-600">
                              {kindLabel(item.kind)}
                            </span>
                          </div>
                          {item.isExternal ? (
                            <ExternalLink className="w-4 h-4 text-unram-600 flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
                          ) : (
                            <ArrowRight className="w-4 h-4 text-unram-600 flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
                          )}
                        </div>

                        <h2 className="text-[17px] font-semibold text-ink group-hover:text-unram-600 leading-snug line-clamp-2">
                          {item.title}
                        </h2>

                        <p className="text-sm text-ink-soft leading-[1.6] line-clamp-2">
                          {item.summary}
                        </p>
                      </div>

                      {item.meta && (
                        <p className="pt-3 border-t border-hairline text-[13px] text-ink-soft truncate">
                          {item.meta}
                        </p>
                      )}
                    </div>
                  );

                  if (item.isExternal) {
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block h-full rounded-[6px] focus:outline-none focus:ring-2 focus:ring-unram-600 focus:ring-offset-2"
                      >
                        {cardInner}
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="group block h-full rounded-[6px] focus:outline-none focus:ring-2 focus:ring-unram-600 focus:ring-offset-2"
                    >
                      {cardInner}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
