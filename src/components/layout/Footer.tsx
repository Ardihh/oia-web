'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUp, ExternalLink } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { useSiteContent } from '@/context/ContentContext';
import { SECTIONS, AUDIENCE_SLUGS, sectionHref, audienceHref } from '@/lib/routes';

interface FooterProps {
  locale: string;
}

function isSafeExternalHttps(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function Footer({ locale }: FooterProps) {
  const pathname = usePathname();
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');
  const tContact = useTranslations('contact');
  const { content } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const contact = content?.contact as any;
  const addressContent =
    (lang === 'en'
      ? contact?.addressContent?.en || contact?.addressContent?.id || contact?.address?.en || contact?.address?.id
      : contact?.addressContent?.id || contact?.addressContent?.en || contact?.address?.id || contact?.address?.en) ||
    tContact('info.addressContent');
  const emailValue = contact?.emailValue || contact?.email || tContact('info.emailValue');
  const phoneValue = contact?.phoneValue || contact?.phone || tContact('info.phoneValue');
  const hoursValue =
    (lang === 'en'
      ? contact?.hoursValue?.en || contact?.hoursValue?.id || contact?.officeHours?.en || contact?.officeHours?.id
      : contact?.hoursValue?.id || contact?.hoursValue?.en || contact?.officeHours?.id || contact?.officeHours?.en) ||
    tContact('info.hoursValue');

  const socialChannels = [
    { label: 'Instagram', href: contact?.socialInstagram },
    { label: 'LinkedIn', href: contact?.socialLinkedin },
    { label: 'YouTube', href: contact?.socialYoutube },
    { label: 'WhatsApp', href: contact?.socialWhatsapp },
  ].filter((ch) => isSafeExternalHttps(ch.href));

  const [isAdminPath, setIsAdminPath] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname.includes('/admin')) {
      setIsAdminPath(true);
    }
  }, []);

  if ((pathname && pathname.includes('/admin')) || isAdminPath) {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0 });
  };

  const navLinks = SECTIONS.map((sec) => ({
    key: sec.key,
    href: sectionHref(locale, sec.key),
    label: tNav(`links.${sec.navKey}`),
  }));

  const audienceItems = Array.isArray(content?.audiences) && content.audiences.length > 0
    ? content.audiences
        .filter((a) => a.enabled !== false)
        .map((a) => ({
          slug: a.slug,
          label: (isEn ? a.title?.en || a.title?.id : a.title?.id || a.title?.en) || a.slug,
        }))
    : AUDIENCE_SLUGS.map((slug) => ({ slug, label: slug }));

  const externalLinks = [
    { href: 'https://unram.ac.id', label: t('unramMainSite') },
    { href: 'https://library.unram.ac.id', label: t('unramLibrary') },
    { href: 'https://lppm.unram.ac.id', label: t('unramLppm') },
    { href: 'https://siakad.unram.ac.id', label: t('unramAcademic') },
  ];

  return (
    <footer className="bg-unram-950 text-blue-100 pt-14 pb-10 border-t border-unram-900">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-unram-900">
          {/* Brand, Narrative & Social Links */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                <Image
                  src="/logo.png"
                  alt="Logo Universitas Mataram"
                  width={40}
                  height={40}
                  className="object-contain"
                />
              </div>
              <div>
                <h2 className="font-serif font-normal text-paper text-base leading-tight">
                  {t('aboutTitle')}
                </h2>
                <p className="text-[13px] text-blue-200 font-medium tracking-wide">
                  {tCommon('unramName')}
                </p>
              </div>
            </div>

            <p className="text-sm text-blue-200 leading-[1.6] max-w-md">
              {t('aboutDesc')}
            </p>

            {socialChannels.length > 0 && (
              <div className="pt-2">
                <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-blue-200 mb-2">
                  {isEn ? 'Official Channels' : 'Kanal Resmi'}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                  {socialChannels.map((ch) => (
                    <a
                      key={ch.label}
                      href={ch.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 py-1 text-paper hover:underline underline-offset-4"
                    >
                      <span>{ch.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-blue-200" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Links Column */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-paper">
              {t('quickLinksTitle')}
            </h2>
            <ul className="space-y-1.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    className="inline-block py-1 text-blue-200 hover:text-paper hover:underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Audience Pathways + Related Sites Column */}
          <div className="lg:col-span-3 space-y-5">
            <div className="space-y-2.5">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-paper">
                {isEn ? 'Pathways' : 'Jalur Layanan'}
              </h2>
              <ul className="space-y-1.5 text-sm">
                {audienceItems.map((aud) => (
                  <li key={aud.slug}>
                    <Link
                      href={audienceHref(locale, aud.slug)}
                      className="inline-block py-1 text-blue-200 hover:text-paper hover:underline underline-offset-4"
                    >
                      {aud.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-unram-900">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-paper">
                {t('unramLinksTitle')}
              </h2>
              <ul className="space-y-1.5 text-sm">
                {externalLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 py-1 text-blue-200 hover:text-paper hover:underline underline-offset-4"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Direct Address, Contact & Office Hours Column */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-paper">
              {tNav('links.contact')}
            </h2>
            <div className="space-y-2.5 text-sm leading-relaxed text-blue-200">
              <p>{addressContent}</p>
              <p>
                <a
                  href={`mailto:${emailValue}`}
                  className="text-paper hover:underline underline-offset-4 font-medium"
                >
                  {emailValue}
                </a>
              </p>
              <p>{phoneValue}</p>
              <p className="text-blue-200/90 pt-1">{hoursValue}</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Back to Top (No public admin/login link) */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-blue-200">
          <p>{t('copyright')}</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 min-h-[44px] py-1 text-blue-100 hover:text-paper hover:underline underline-offset-4 cursor-pointer"
          >
            <span>{tCommon('backToTop')}</span>
            <ArrowUp className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </Container>
    </footer>
  );
}
