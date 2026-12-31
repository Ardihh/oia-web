import Link from 'next/link';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { locales } from '@/i18n/routing';
import { Container } from '@/components/ui/Container';
import { AudiencePageView } from '@/components/sections/AudiencePageView';
import { getServerSiteContent } from '@/lib/serverContent';
import { defaultAudiences } from '@/lib/defaultContent';
import { AUDIENCE_SLUGS } from '@/lib/routes';
import { getSiteUrl } from '@/lib/siteUrl';

export const dynamicParams = true;

export async function generateStaticParams() {
  const { content } = await getServerSiteContent();
  const audienceList =
    Array.isArray(content?.audiences) && content.audiences.length > 0
      ? content.audiences
      : defaultAudiences;

  const slugs = Array.from(
    new Set([
      ...AUDIENCE_SLUGS,
      ...audienceList.filter((a) => a.enabled !== false).map((a) => a.slug),
    ])
  );

  const params: { locale: string; slug: string }[] = [];
  for (const locale of locales) {
    for (const slug of slugs) {
      params.push({ locale, slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const { content } = await getServerSiteContent();
  const list =
    Array.isArray(content?.audiences) && content.audiences.length > 0
      ? content.audiences
      : defaultAudiences;

  const audience = list.find((a) => a.slug === slug && a.enabled !== false);
  if (!audience) {
    return {
      title: isEn ? 'Pathway Not Found' : 'Jalur Tidak Ditemukan',
    };
  }

  const title = (isEn ? audience.title?.en || audience.title?.id : audience.title?.id || audience.title?.en) || slug;
  const description = (isEn ? audience.intro?.en || audience.intro?.id : audience.intro?.id || audience.intro?.en) || '';

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/for/${slug}/`,
      languages: {
        en: `/en/for/${slug}/`,
        id: `/id/for/${slug}/`,
        'x-default': `/en/for/${slug}/`,
      },
    },
    openGraph: {
      title,
      description,
      url: `/${locale}/for/${slug}/`,
      type: 'website',
    },
  };
}

export default async function AudiencePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const isEn = locale === 'en';

  const { content } = await getServerSiteContent();
  const list =
    Array.isArray(content?.audiences) && content.audiences.length > 0
      ? content.audiences
      : defaultAudiences;

  const audience = list.find((a) => a.slug === slug && a.enabled !== false);
  if (!audience) {
    notFound();
  }

  const audienceTitle =
    (isEn ? audience.title?.en || audience.title?.id : audience.title?.id || audience.title?.en) || slug;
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
        name: audienceTitle,
        item: `${siteUrl}/${locale}/for/${slug}/`,
      },
    ],
  };

  const jsonLdString = JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c');

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString }}
      />

      <div className="bg-paper border-b border-hairline py-3.5">
        <Container>
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-ink-soft">
            <Link
              href={`/${locale}/`}
              className="hover:text-ink hover:underline underline-offset-4 py-1"
            >
              {isEn ? 'Home' : 'Beranda'}
            </Link>
            <span className="text-hairline font-light" aria-hidden="true">/</span>
            <span className="text-ink font-medium" aria-current="page">
              {audienceTitle}
            </span>
          </nav>
        </Container>
      </div>

      <AudiencePageView slug={slug} locale={locale} />
    </>
  );
}
