'use client';

import { Suspense, useEffect, useState, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useSiteContent, NewsArticle } from '@/context/ContentContext';
import { getArticleSlug } from '@/lib/newsUtils';
import { cn } from '@/lib/utils';

interface NewsUrlSyncProps {
  locale: string;
  articles: NewsArticle[];
  onCategoryChange: (cat: string) => void;
}

function NewsUrlSync({ locale, articles, onCategoryChange }: NewsUrlSyncProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const articleId = searchParams.get('id');
  const categoryQuery = searchParams.get('category') || 'all';

  useEffect(() => {
    onCategoryChange(categoryQuery || 'all');
  }, [categoryQuery, onCategoryChange]);

  useEffect(() => {
    if (articleId && typeof window !== 'undefined') {
      const found = articles.find((a) => a.id === articleId || getArticleSlug(a) === articleId);
      if (found) {
        const slug = getArticleSlug(found);
        router.replace(`/${locale}/news/${slug}/`);
      }
    }
  }, [articleId, articles, locale, router]);

  return null;
}

interface NewsArchiveViewProps {
  locale: string;
}

export function NewsArchiveView({ locale }: NewsArchiveViewProps) {
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { content } = useSiteContent();

  const articles: NewsArticle[] = Array.isArray(content?.news) ? content.news : [];

  const getField = (field: any) => {
    if (!field) return '';
    if (typeof field === 'object') {
      return field[lang] || field.id || field.en || '';
    }
    return String(field);
  };

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status !== 'draft'),
    [articles]
  );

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

  const displayedArticles = useMemo(() => {
    if (!selectedCategory || selectedCategory === 'all') {
      return publishedArticles;
    }
    const target = selectedCategory.trim().toLowerCase();
    return publishedArticles.filter((a) => {
      const catId = (typeof a.category === 'object' ? a.category?.id : a.category) || '';
      const catEn = (typeof a.category === 'object' ? a.category?.en : a.category) || '';
      return (
        catId.trim().toLowerCase() === target ||
        catEn.trim().toLowerCase() === target
      );
    });
  }, [publishedArticles, selectedCategory]);

  return (
    <section className="py-12 lg:py-16 bg-paper border-b border-hairline">
      <Suspense fallback={null}>
        <NewsUrlSync
          locale={locale}
          articles={articles}
          onCategoryChange={setSelectedCategory}
        />
      </Suspense>

      <Container>
        <SectionHeading
          as="h1"
          kicker={isEn ? '06 — News & Announcements' : '06 — Berita & Pengumuman'}
          title={isEn ? 'News & Official Announcements' : 'Berita & Pengumuman Resmi'}
          subtitle={
            isEn
              ? 'Official press releases, delegation visits, and student mobility announcements.'
              : 'Siaran pers resmi, kunjungan delegasi, dan pengumuman mobilitas mahasiswa.'
          }
          className="mb-10"
        />

        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8 pb-4 border-b border-hairline">
            <Link
              href={`/${locale}/news/`}
              onClick={(e) => {
                e.preventDefault();
                setSelectedCategory('all');
              }}
              aria-current={selectedCategory === 'all' ? 'true' : undefined}
              className={cn(
                'inline-flex items-center min-h-[44px] px-4 py-2 rounded-[4px] border text-sm font-medium',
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
                    'inline-flex items-center min-h-[44px] px-4 py-2 rounded-[4px] border text-sm font-medium',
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

        {/* Full Grid of News */}
        {displayedArticles.length === 0 ? (
          <div className="text-left p-8 rounded-[4px] border border-hairline bg-surface max-w-xl my-8">
            <BookOpen className="w-8 h-8 text-ink-soft mb-3" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="text-[18px] font-semibold text-ink mb-1">
              {isEn ? 'No News Articles' : 'Belum Ada Berita'}
            </h2>
            <p className="text-sm text-ink-soft">
              {isEn
                ? 'There are currently no published articles matching this view.'
                : 'Saat ini belum ada artikel berita yang diterbitkan pada kategori ini.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedArticles.map((item, index) => {
              const title = getField(item.title);
              const summary = getField(item.summary);
              const category = getField(item.category);
              const date = getField(item.date);
              const slug = getArticleSlug(item);
              const href = `/${locale}/news/${slug}/`;

              return (
                <article
                  key={item.id || index}
                  className="group h-full flex flex-col justify-between bg-surface p-5 rounded-[4px] border border-hairline hover:border-unram-600"
                >
                  <div className="space-y-3">
                    <Link
                      href={href}
                      className="block relative aspect-[3/2] w-full rounded-[4px] border border-hairline overflow-hidden bg-unram-100"
                    >
                      <Image
                        src={item.image || '/images/hero-campus.jpg'}
                        alt={title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </Link>
                    <p className="text-[13px] font-medium text-ink-soft">
                      <span className="font-mono tabular-nums">{date}</span>
                      {category && (
                        <>
                          {' '}&bull; <span className="text-unram-600">{category}</span>
                        </>
                      )}
                    </p>
                    <h2 className="text-[17px] font-semibold text-ink leading-snug group-hover:text-unram-600 line-clamp-2">
                      <Link href={href}>{title}</Link>
                    </h2>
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
        )}
      </Container>
    </section>
  );
}
