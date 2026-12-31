'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { useSiteContent, NewsArticle } from '@/context/ContentContext';
import { getArticleSlug } from '@/lib/newsUtils';
import { cn } from '@/lib/utils';

interface HomeNoticesProps {
  locale: string;
}

export function HomeNotices({ locale }: HomeNoticesProps) {
  const { content } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const getField = (field: any): string => {
    if (!field) return '';
    if (typeof field === 'object') {
      return field[lang] || field.id || field.en || '';
    }
    return String(field);
  };

  const publishedArticles: NewsArticle[] = useMemo(() => {
    const raw = Array.isArray(content?.news) ? content.news : [];
    return raw.filter((a) => a.status !== 'draft');
  }, [content?.news]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const art of publishedArticles) {
      const cat = getField(art.category).trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [publishedArticles, lang]);

  const filteredNotices = useMemo(() => {
    const list =
      selectedCategory === 'all'
        ? publishedArticles
        : publishedArticles.filter(
            (a) => getField(a.category).trim().toLowerCase() === selectedCategory.toLowerCase()
          );
    return list.slice(0, 5);
  }, [publishedArticles, selectedCategory, lang]);

  const latestCards = publishedArticles.slice(0, 3);

  return (
    <section
      id="notices"
      aria-labelledby="notices-heading"
      className="py-12 sm:py-16 bg-surface border-b border-hairline"
    >
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-ink-soft mb-1.5">
              {isEn ? 'Announcements & News' : 'Pengumuman & Berita'}
            </p>
            <h2
              id="notices-heading"
              className="font-serif text-2xl sm:text-3xl font-normal text-ink leading-tight"
            >
              {isEn ? 'Official Notices & Global Updates' : 'Pengumuman Resmi & Kabar Terkini'}
            </h2>
          </div>

          <Link
            href={`/${locale}/news/`}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-unram-600 hover:text-unram-700 hover:underline underline-offset-4 flex-shrink-0"
          >
            <span>{isEn ? 'View all' : 'Lihat semua'}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        {publishedArticles.length === 0 ? (
          <div className="p-8 rounded-[4px] border border-hairline bg-paper text-left flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-ink-soft flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <p className="text-sm text-ink-soft">
              {isEn
                ? 'No official announcements or news articles are published at this time.'
                : 'Belum ada pengumuman atau artikel berita yang diterbitkan saat ini.'}
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Category Filter + Date-Stamped 5-Item Notices List */}
            <div className="rounded-[4px] border border-hairline bg-paper p-4 sm:p-5 space-y-4">
              {categories.length > 0 && (
                <div
                  role="navigation"
                  aria-label={isEn ? 'Filter notices by category' : 'Saring pengumuman per kategori'}
                  className="flex flex-wrap items-center gap-2 pb-3 border-b border-hairline"
                >
                  <Link
                    href={`/${locale}/news/`}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedCategory('all');
                    }}
                    aria-current={selectedCategory === 'all' ? 'true' : undefined}
                    className={cn(
                      'inline-flex items-center min-h-[40px] px-3.5 py-1.5 rounded-[4px] border text-sm font-medium',
                      selectedCategory === 'all'
                        ? 'bg-unram-950 text-paper border-unram-950'
                        : 'bg-surface text-ink border-hairline hover:border-unram-600 hover:text-unram-600'
                    )}
                  >
                    {isEn ? 'All' : 'Semua'}
                  </Link>

                  {categories.map((cat) => {
                    const isSelected =
                      selectedCategory.toLowerCase() === cat.toLowerCase();
                    return (
                      <Link
                        key={cat}
                        href={`/${locale}/news/?category=${encodeURIComponent(cat)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedCategory(cat);
                        }}
                        aria-current={isSelected ? 'true' : undefined}
                        className={cn(
                          'inline-flex items-center min-h-[40px] px-3.5 py-1.5 rounded-[4px] border text-sm font-medium',
                          isSelected
                            ? 'bg-unram-950 text-paper border-unram-950'
                            : 'bg-surface text-ink border-hairline hover:border-unram-600 hover:text-unram-600'
                        )}
                      >
                        {cat}
                      </Link>
                    );
                  })}
                </div>
              )}

              <ul className="divide-y divide-hairline">
                {filteredNotices.map((item, idx) => {
                  const slug = getArticleSlug(item);
                  const href = `/${locale}/news/${slug}/`;
                  const title = getField(item.title);
                  const date = getField(item.date);
                  const category = getField(item.category);

                  return (
                    <li key={item.id || idx}>
                      <Link
                        href={href}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 min-h-[44px] py-3 px-2 -mx-2 rounded-[4px] hover:bg-surface group"
                      >
                        <div className="flex flex-wrap sm:flex-nowrap items-baseline gap-2.5 sm:gap-4 min-w-0 flex-1">
                          <span className="text-sm font-mono tabular-nums text-ink-soft flex-shrink-0">
                            {date}
                          </span>
                          {category && (
                            <span className="text-[13px] font-semibold text-unram-600 flex-shrink-0">
                              [{category}]
                            </span>
                          )}
                          <span className="text-sm sm:text-base font-medium text-ink group-hover:text-unram-600 group-hover:underline underline-offset-4 line-clamp-2 sm:line-clamp-1">
                            {title}
                          </span>
                        </div>
                        <ArrowRight
                          className="hidden sm:block w-4 h-4 text-ink-soft group-hover:text-unram-600 flex-shrink-0"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* 3 Latest Articles as Cards (3:2 Image, Date, Title, 2-Line Summary) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {latestCards.map((item, idx) => {
                const slug = getArticleSlug(item);
                const href = `/${locale}/news/${slug}/`;
                const title = getField(item.title);
                const summary = getField(item.summary);
                const date = getField(item.date);
                const category = getField(item.category);

                return (
                  <article
                    key={item.id || idx}
                    className="h-full flex flex-col justify-between bg-surface p-4 sm:p-5 rounded-[4px] border border-hairline hover:border-unram-600 group"
                  >
                    <div className="space-y-3">
                      <Link
                        href={href}
                        className="block relative aspect-[3/2] w-full rounded-[4px] border border-hairline overflow-hidden bg-unram-100"
                      >
                        <Image
                          src={item.image || '/images/hero-campus.jpg'}
                          alt={title || 'News image'}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                      </Link>

                      <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-soft">
                        <span className="font-mono tabular-nums">{date}</span>
                        {category && (
                          <>
                            <span aria-hidden="true">&bull;</span>
                            <span className="text-unram-600 font-medium">{category}</span>
                          </>
                        )}
                      </div>

                      <h3 className="text-[17px] font-semibold text-ink group-hover:text-unram-600 leading-snug line-clamp-2">
                        <Link href={href}>{title}</Link>
                      </h3>

                      <p className="text-sm text-ink-soft leading-[1.55] line-clamp-2">
                        {summary}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-hairline">
                      <Link
                        href={href}
                        className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-unram-600 hover:text-unram-700 hover:underline underline-offset-4"
                      >
                        <span>{isEn ? 'Read article' : 'Baca selengkapnya'}</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
