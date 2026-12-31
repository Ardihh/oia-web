import Link from 'next/link';
import { setRequestLocale } from 'next-intl/server';
import { locales } from '@/i18n/routing';
import { getSiteUrl } from '@/lib/siteUrl';
import { Container } from '@/components/ui/Container';
import { SiteSearchView } from '@/components/sections/SiteSearchView';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isEn = locale === 'en';
  const title = isEn ? 'Site Search' : 'Pencarian Situs';
  const description = isEn
    ? 'Search news, office services, handbooks, and FAQs at UNRAM Office of International Affairs.'
    : 'Cari berita, layanan, buku panduan, dan tanya jawab Kantor Urusan Internasional UNRAM.';

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/search/`,
      languages: {
        en: '/en/search/',
        id: '/id/search/',
        'x-default': '/en/search/',
      },
    },
    openGraph: {
      title,
      description,
      url: `/${locale}/search/`,
      type: 'website',
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function SearchPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isEn = locale === 'en';
  const siteUrl = getSiteUrl();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: isEn ? 'Home' : 'Beranda',
        item: `${siteUrl}/${locale}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: isEn ? 'Search' : 'Pencarian',
        item: `${siteUrl}/${locale}/search/`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="bg-paper border-b border-hairline py-3">
        <Container>
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-ink-soft">
            <Link
              href={`/${locale}/`}
              className="py-1.5 inline-block hover:text-ink hover:underline underline-offset-4"
            >
              {isEn ? 'Home' : 'Beranda'}
            </Link>
            <span className="text-hairline font-light" aria-hidden="true">/</span>
            <span className="text-ink font-medium" aria-current="page">
              {isEn ? 'Search' : 'Pencarian'}
            </span>
          </nav>
        </Container>
      </div>

      <SiteSearchView locale={locale} />
    </>
  );
}
