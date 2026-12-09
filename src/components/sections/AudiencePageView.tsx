'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, Phone, Clock, Plus, Minus } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { CmsIcon } from '@/lib/iconRegistry';
import {
  useSiteContent,
  defaultAudiences,
  AudienceItem,
  FaqItem,
  NewsArticle,
} from '@/context/ContentContext';
import { resolveInternalHref, sectionHref } from '@/lib/routes';
import { getArticleSlug } from '@/lib/newsUtils';

interface AudiencePageViewProps {
  slug: string;
  locale: string;
}

export function AudiencePageView({ slug, locale }: AudiencePageViewProps) {
  const { content } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const audiences: AudienceItem[] =
    Array.isArray(content?.audiences) && content.audiences.length > 0
      ? content.audiences
      : defaultAudiences;

  const audience = audiences.find((a) => a.slug === slug) || defaultAudiences[0];

  const getField = (obj: any): string => {
    if (!obj) return '';
    if (typeof obj === 'object') {
      return obj[lang] || obj.id || obj.en || '';
    }
    return String(obj);
  };

  const title = getField(audience.title);
  const intro = getField(audience.intro);
  const cards = Array.isArray(audience.cards) ? audience.cards : [];

  // Select up to 3 FAQ items matching relatedFaqIds
  const faqExcerpt: FaqItem[] = useMemo(() => {
    const allFaqs = Array.isArray(content?.faq?.items) ? content.faq.items : [];
    const targetIds = Array.isArray(audience.relatedFaqIds) ? audience.relatedFaqIds : [];
    const matched = targetIds
      .map((id) => allFaqs.find((f) => f.id === id))
      .filter((f): f is FaqItem => Boolean(f));
    if (matched.length > 0) return matched.slice(0, 3);
    return allFaqs.slice(0, 3);
  }, [content?.faq?.items, audience.relatedFaqIds]);

  // Select up to 3 published articles for this audience's newsCategory (drafts excluded)
  const relatedNews: NewsArticle[] = useMemo(() => {
    const allNews = Array.isArray(content?.news) ? content.news : [];
    const published = allNews.filter((a) => a.status !== 'draft');
    const catId = audience.newsCategory?.id?.trim().toLowerCase();
    const catEn = audience.newsCategory?.en?.trim().toLowerCase();
    if (!catId && !catEn) return [];

    return published
      .filter((a) => {
        const aId = (typeof a.category === 'object' ? a.category?.id : a.category) || '';
        const aEn = (typeof a.category === 'object' ? a.category?.en : a.category) || '';
        const normId = aId.trim().toLowerCase();
        const normEn = aEn.trim().toLowerCase();
        return (
          (catId && (normId === catId || normEn === catId)) ||
          (catEn && (normId === catEn || normEn === catEn))
        );
      })
      .slice(0, 3);
  }, [content?.news, audience.newsCategory]);

  const contact = content?.contact as any;
  const emailValue = contact?.emailValue || contact?.email || 'io@unram.ac.id';
  const phoneValue = contact?.phoneValue || contact?.phone || '+62 (370) 633007';
  const hoursValue = getField(contact?.hoursValue || contact?.officeHours);

  const newsCategoryHref = audience.newsCategory
    ? `/${locale}/news/?category=${encodeURIComponent(
        (isEn ? audience.newsCategory.en || audience.newsCategory.id : audience.newsCategory.id || audience.newsCategory.en) || ''
      )}`
    : `/${locale}/news/`;

  return (
    <div className="bg-paper">
      {/* Page Header: Title + One-Line Intro */}
      <section className="py-10 sm:py-14 bg-surface border-b border-hairline">
        <Container>
          <div className="max-w-3xl space-y-3">
            <div className="flex items-center gap-2.5 text-unram-600">
              <CmsIcon name={audience.icon} className="w-6 h-6 text-unram-600" />
              <span className="text-[13px] font-medium uppercase tracking-[0.12em] text-ink-soft">
                {isEn ? 'Audience Pathway' : 'Jalur Layanan'}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-ink leading-[1.14] tracking-[-0.02em]">
              {title}
            </h1>
            <p className="text-base text-ink-soft leading-[1.6] line-clamp-2 max-w-[68ch]">
              {intro}
            </p>
          </div>
        </Container>
      </section>

      {/* Cards Grid */}
      {cards.length > 0 && (
        <section
          aria-label={isEn ? 'Key resources for this audience' : 'Layanan & informasi utama'}
          className="py-12 sm:py-16 bg-paper border-b border-hairline"
        >
          <Container>
            <h2 className="font-serif text-2xl font-normal text-ink mb-6">
              {isEn ? 'Resources & Pathways' : 'Layanan & Panduan Terkait'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {cards.map((card, idx) => {
                const cardTitle = getField(card.title);
                const cardDesc = getField(card.desc);
                const cardHref = resolveInternalHref(card.href, locale);

                return (
                  <Link
                    key={card.id || idx}
                    href={cardHref}
                    className="group h-full flex flex-col justify-between p-5 rounded-[4px] border border-hairline bg-surface hover:border-unram-600 hover:bg-unram-50"
                  >
                    <div className="flex items-start gap-3.5">
                      <CmsIcon
                        name={card.icon || 'file-text'}
                        className="w-5 h-5 text-unram-600 flex-shrink-0 mt-0.5"
                      />
                      <div className="space-y-1.5 min-w-0">
                        <h3 className="text-[18px] font-semibold text-ink group-hover:text-unram-600 leading-snug">
                          {cardTitle}
                        </h3>
                        <p className="text-sm text-ink-soft leading-[1.55] line-clamp-2">
                          {cardDesc}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-hairline flex items-center justify-between text-sm font-semibold text-unram-600">
                      <span>{isEn ? 'Open section' : 'Buka halaman'}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      {/* Related Published News (if available for this audience's category) */}
      {relatedNews.length > 0 && (
        <section className="py-12 bg-surface border-b border-hairline">
          <Container>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <h2 className="font-serif text-2xl font-normal text-ink">
                {isEn ? 'Related Announcements' : 'Berita & Pengumuman Terkait'}
              </h2>
              <Link
                href={newsCategoryHref}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-unram-600 hover:underline underline-offset-4"
              >
                <span>{isEn ? 'View category news' : 'Lihat semua berita kategori'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>

            <ul className="border-y border-hairline divide-y divide-hairline">
              {relatedNews.map((art, idx) => {
                const artSlug = getArticleSlug(art);
                const artTitle = getField(art.title);
                const artDate = getField(art.date);
                const artCat = getField(art.category);

                return (
                  <li key={art.id || idx}>
                    <Link
                      href={`/${locale}/news/${artSlug}/`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-h-[48px] py-3.5 px-2 -mx-2 hover:bg-unram-50"
                    >
                      <div className="flex flex-wrap items-baseline gap-3">
                        <span className="text-sm font-mono tabular-nums text-ink-soft">
                          {artDate}
                        </span>
                        {artCat && (
                          <span className="text-[13px] font-semibold text-unram-600">
                            [{artCat}]
                          </span>
                        )}
                        <span className="text-base font-medium text-ink hover:text-unram-600">
                          {artTitle}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-ink-soft flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      {/* FAQ Excerpt (3 items) + Contact Card */}
      <section className="py-12 sm:py-16 bg-paper border-b border-hairline">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* FAQ Excerpt */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-serif text-2xl font-normal text-ink">
                  {isEn ? 'Frequently Asked Questions' : 'Pertanyaan Terkait'}
                </h2>
                <Link
                  href={sectionHref(locale, 'faq')}
                  className="inline-flex items-center gap-1 min-h-[44px] text-sm font-semibold text-unram-600 hover:underline underline-offset-4 flex-shrink-0"
                >
                  <span>{isEn ? 'All FAQs' : 'Semua FAQ'}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>

              {faqExcerpt.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  {isEn ? 'No FAQ items available yet.' : 'Belum ada daftar FAQ.'}
                </p>
              ) : (
                <div className="border-t border-hairline divide-y divide-hairline bg-surface px-4 sm:px-5 rounded-[4px] border">
                  {faqExcerpt.map((item, idx) => {
                    const isOpen = openFaqIdx === idx;
                    const qText = getField(item.q);
                    const aText = getField(item.a);
                    const btnId = `aud-faq-btn-${idx}`;
                    const panelId = `aud-faq-panel-${idx}`;

                    return (
                      <div key={item.id || idx}>
                        <button
                          type="button"
                          id={btnId}
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          className="w-full min-h-[48px] py-4 text-left flex items-start justify-between gap-4 group"
                        >
                          <span className="text-base font-semibold text-ink group-hover:text-unram-600 leading-snug">
                            {qText}
                          </span>
                          <span className="flex-shrink-0 w-6 h-6 rounded-[4px] border border-hairline flex items-center justify-center text-ink-soft mt-0.5">
                            {isOpen ? (
                              <Minus className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                            ) : (
                              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                            )}
                          </span>
                        </button>
                        {isOpen && (
                          <div id={panelId} role="region" aria-labelledby={btnId} className="pb-4 pr-8">
                            <p className="text-sm text-ink-soft leading-[1.6]">{aText}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Contact Card */}
            <aside className="lg:col-span-5 p-5 sm:p-6 rounded-[4px] border border-hairline bg-surface space-y-4">
              <div className="space-y-1">
                <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-ink-soft">
                  {isEn ? 'Direct Support' : 'Layanan Konsultasi'}
                </p>
                <h2 className="font-serif text-2xl font-normal text-ink">
                  {isEn ? 'Contact OIA UNRAM' : 'Hubungi Tim KUI UNRAM'}
                </h2>
              </div>

              <div className="space-y-3 pt-2 border-t border-hairline text-sm text-ink-soft">
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-unram-600 mt-0.5 flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <a
                    href={`mailto:${emailValue}`}
                    className="font-semibold text-unram-600 hover:underline underline-offset-4 break-all"
                  >
                    {emailValue}
                  </a>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-unram-600 mt-0.5 flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span className="text-ink">{phoneValue}</span>
                </div>
                {hoursValue && (
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-unram-600 mt-0.5 flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>{hoursValue}</span>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <Link
                  href={sectionHref(locale, 'contact')}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-5 py-2.5 rounded-[6px] bg-accent hover:bg-accent-hover text-ink text-sm font-semibold"
                >
                  <span>{isEn ? 'Send Inquiry or Visit Office' : 'Kirim Pesan atau Lihat Lokasi'}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </div>
  );
}
