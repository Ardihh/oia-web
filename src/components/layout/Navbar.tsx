'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronDown, ChevronUp, Menu, X } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { CmsIcon } from '@/lib/iconRegistry';
import { useSiteContent, buildDefaultNavigation, NavGroupItem } from '@/context/ContentContext';
import { cn } from '@/lib/utils';
import { resolveInternalHref, sectionHref } from '@/lib/routes';

interface NavbarProps {
  locale: string;
}

function normalizePath(url: string): string {
  const [pathOnly] = url.split(/[?#]/);
  return pathOnly.endsWith('/') ? pathOnly : `${pathOnly}/`;
}

export function Navbar({ locale }: NavbarProps) {
  const pathname = usePathname() || `/${locale}/`;
  const t = useTranslations('nav');
  const { content } = useSiteContent();
  const isEn = locale === 'en';
  const lang = isEn ? 'en' : 'id';

  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileGroups, setExpandedMobileGroups] = useState<Record<string, boolean>>({});
  const [isAdminPath, setIsAdminPath] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | HTMLAnchorElement | null>>({});
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const mobileDialogRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname.includes('/admin')) {
      setIsAdminPath(true);
    }
  }, []);

  const navGroups: NavGroupItem[] = useMemo(() => {
    const source =
      Array.isArray(content?.navigation) && content.navigation.length > 0
        ? content.navigation
        : buildDefaultNavigation();

    return [...source]
      .filter((g) => g.enabled !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((g) => ({
        ...g,
        items: [...(g.items || [])]
          .filter((item) => item.enabled !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0)),
      }));
  }, [content?.navigation]);

  // Close menus whenever route changes
  useEffect(() => {
    setOpenGroupId(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      } else {
        setOpenGroupId(null);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Desktop: Esc closes panel and returns focus to trigger; click outside closes panel
  useEffect(() => {
    if (!openGroupId) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        const returningId = openGroupId;
        setOpenGroupId(null);
        triggerRefs.current[returningId]?.focus();
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenGroupId(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [openGroupId]);

  // Mobile menu: lock scroll, trap focus, Esc closes and returns focus
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus close button immediately on open
    mobileCloseRef.current?.focus();

    // Open the active group (or first group) by default inside the mobile drawer
    const normCurrent = normalizePath(pathname);
    const activeGrp = navGroups.find((g) => {
      const viewAllMatch = normalizePath(resolveInternalHref(g.viewAllHref, locale)) === normCurrent;
      const itemMatch = g.items.some(
        (it) => normalizePath(resolveInternalHref(it.href, locale)) === normCurrent
      );
      return viewAllMatch || itemMatch;
    });
    if (activeGrp) {
      setExpandedMobileGroups((prev) => ({ ...prev, [activeGrp.id]: true }));
    } else if (navGroups[0]) {
      setExpandedMobileGroups((prev) => ({ ...prev, [navGroups[0].id]: true }));
    }

    const handleMobileKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
        mobileToggleRef.current?.focus();
        return;
      }

      if (e.key === 'Tab' && mobileDialogRef.current) {
        const focusables = mobileDialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleMobileKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleMobileKeyDown);
    };
  }, [mobileMenuOpen, navGroups, pathname, locale]);

  // Suppress public navigation bar on admin pages
  if ((pathname && pathname.includes('/admin')) || isAdminPath) {
    return null;
  }

  const normalizedPathname = normalizePath(pathname);

  const isHrefActive = (rawHref: string): boolean => {
    const resolved = normalizePath(resolveInternalHref(rawHref, locale));
    if (resolved === `/${locale}/`) {
      return normalizedPathname === `/${locale}/`;
    }
    return normalizedPathname === resolved || normalizedPathname.startsWith(resolved);
  };

  const isGroupActive = (grp: NavGroupItem): boolean => {
    if (isHrefActive(grp.viewAllHref)) return true;
    return grp.items.some((item) => isHrefActive(item.href));
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent, idx: number, grp: NavGroupItem) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextGrp = navGroups[(idx + 1) % navGroups.length];
      triggerRefs.current[nextGrp.id]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevGrp = navGroups[(idx - 1 + navGroups.length) % navGroups.length];
      triggerRefs.current[prevGrp.id]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      triggerRefs.current[navGroups[0].id]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      triggerRefs.current[navGroups[navGroups.length - 1].id]?.focus();
    } else if (e.key === 'ArrowDown' && grp.items.length > 0) {
      e.preventDefault();
      setOpenGroupId(grp.id);
    }
  };

  const activeDesktopGroup = navGroups.find((g) => g.id === openGroupId) || null;
  const activeItems = activeDesktopGroup?.items || [];
  const desktopGridCols =
    activeItems.length >= 4
      ? 'grid-cols-2 xl:grid-cols-4'
      : activeItems.length === 3
      ? 'grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-2';

  const getText = (obj?: { id?: string; en?: string }): string => {
    if (!obj) return '';
    return (isEn ? obj.en || obj.id : obj.id || obj.en) || '';
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full h-[72px] flex items-center bg-surface border-b border-hairline"
    >
      <Container className="w-full">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Brand Identity */}
          <Link
            href={`/${locale}/`}
            className="flex items-center gap-3 group focus-visible:rounded flex-shrink-0 min-h-[44px]"
            onClick={() => {
              setOpenGroupId(null);
              setMobileMenuOpen(false);
            }}
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 flex-shrink-0 flex items-center justify-center">
              <Image
                src="/logo.png"
                alt="Logo Universitas Mataram"
                width={44}
                height={44}
                className="object-contain w-full h-full"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-normal text-base sm:text-[17px] text-ink tracking-tight leading-tight group-hover:text-unram-600">
                {t('brandName')}
              </span>
              <span className="text-[13px] font-medium text-ink-soft tracking-wide leading-tight">
                {t('brandSub')}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Triggers */}
          <nav
            aria-label={isEn ? 'Main Navigation' : 'Navigasi Utama'}
            className="hidden lg:flex items-center gap-1"
          >
            {navGroups.map((grp, idx) => {
              const label = getText(grp.label);
              const isOpen = openGroupId === grp.id;
              const active = isGroupActive(grp);
              const panelId = `nav-panel-${grp.id}`;

              if (grp.items.length === 0) {
                const directHref = resolveInternalHref(grp.viewAllHref, locale);
                return (
                  <Link
                    key={grp.id}
                    ref={(el) => {
                      triggerRefs.current[grp.id] = el;
                    }}
                    href={directHref}
                    aria-current={active ? 'page' : undefined}
                    onKeyDown={(e) => handleTriggerKeyDown(e, idx, grp)}
                    className={cn(
                      'inline-flex items-center px-3 py-2 min-h-[44px] text-sm rounded-[4px]',
                      active
                        ? 'text-unram-600 font-semibold underline underline-offset-4 decoration-2 decoration-unram-600'
                        : 'text-ink hover:text-unram-600 hover:bg-unram-50 font-medium'
                    )}
                  >
                    {label}
                  </Link>
                );
              }

              return (
                <button
                  key={grp.id}
                  ref={(el) => {
                    triggerRefs.current[grp.id] = el;
                  }}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpenGroupId(isOpen ? null : grp.id)}
                  onKeyDown={(e) => handleTriggerKeyDown(e, idx, grp)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-sm rounded-[4px] whitespace-nowrap',
                    isOpen
                      ? 'bg-unram-50 text-unram-600 font-semibold'
                      : active
                      ? 'text-unram-600 font-semibold underline underline-offset-4 decoration-2 decoration-unram-600'
                      : 'text-ink hover:text-unram-600 hover:bg-unram-50 font-medium'
                  )}
                >
                  <span>{label}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-unram-600" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink-soft" strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Mobile Right Controls: Hamburger */}
          <div className="flex items-center lg:hidden">
            <button
              ref={mobileToggleRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2 text-ink hover:text-unram-600 hover:bg-unram-50 rounded-[4px] border border-hairline"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-dialog"
              aria-label={t('openMenu')}
            >
              <Menu className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </Container>

      {/* Desktop Card Panel (Instant Open/Close, 2–4 Columns) */}
      {activeDesktopGroup && activeItems.length > 0 && (
        <div
          id={`nav-panel-${activeDesktopGroup.id}`}
          role="region"
          aria-label={getText(activeDesktopGroup.label)}
          className="hidden lg:block fixed inset-x-0 top-[72px] z-40 bg-paper border-b border-hairline shadow-subtle"
        >
          <Container className="py-6">
            <div className={cn('grid gap-4', desktopGridCols)}>
              {activeItems.map((item) => {
                const href = resolveInternalHref(item.href, locale);
                const cardTitle = getText(item.title);
                const cardDesc = getText(item.description);
                const itemActive = isHrefActive(item.href);

                return (
                  <Link
                    key={item.id}
                    href={href}
                    aria-current={itemActive ? 'page' : undefined}
                    onClick={() => setOpenGroupId(null)}
                    className={cn(
                      'group h-full flex flex-col justify-start p-4 sm:p-5 rounded-[4px] border bg-surface',
                      itemActive
                        ? 'border-unram-600 bg-unram-50'
                        : 'border-hairline hover:border-unram-600 hover:bg-unram-50'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <CmsIcon
                        name={item.icon}
                        className="w-5 h-5 text-unram-600 flex-shrink-0 mt-0.5"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="text-[16px] font-semibold text-ink group-hover:text-unram-600 leading-snug line-clamp-2">
                          {cardTitle}
                        </div>
                        {cardDesc && (
                          <p className="text-sm text-ink-soft leading-[1.5] line-clamp-2">
                            {cardDesc}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-hairline flex items-center justify-between">
              <span className="text-sm font-medium text-ink-soft">
                {getText(activeDesktopGroup.label)}
              </span>
              <Link
                href={resolveInternalHref(activeDesktopGroup.viewAllHref, locale)}
                onClick={() => setOpenGroupId(null)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-unram-600 hover:text-unram-700 hover:underline underline-offset-4 py-1"
              >
                <span>
                  {getText(activeDesktopGroup.viewAllLabel) ||
                    (isEn ? 'View all' : 'Lihat semua')}
                </span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </div>
      )}

      {/* Mobile Full-Screen Accordion Menu (< 1024px) */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-dialog"
          ref={mobileDialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? 'Mobile navigation menu' : 'Menu navigasi seluler'}
          className="lg:hidden fixed inset-0 z-[100] bg-paper flex flex-col"
        >
          {/* Top Bar */}
          <div className="h-[72px] px-4 sm:px-6 bg-surface border-b border-hairline flex items-center justify-between gap-3 flex-shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <Image
                src="/logo.png"
                alt="Logo Universitas Mataram"
                width={36}
                height={36}
                className="object-contain flex-shrink-0"
              />
              <span className="font-serif text-base text-ink truncate">
                {t('brandName')}
              </span>
            </div>

            <button
              ref={mobileCloseRef}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                mobileToggleRef.current?.focus();
              }}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2 text-ink hover:text-unram-600 hover:bg-unram-50 rounded-[4px] border border-hairline"
              aria-label={t('closeMenu')}
            >
              <X className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Accordion Groups */}
          <nav
            aria-label={isEn ? 'Mobile Menu Links' : 'Tautan Menu Seluler'}
            className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3"
          >
            {navGroups.map((grp) => {
              const groupLabel = getText(grp.label);
              const isExpanded = Boolean(expandedMobileGroups[grp.id]);
              const active = isGroupActive(grp);
              const groupPanelId = `mobile-group-${grp.id}`;

              if (grp.items.length === 0) {
                return (
                  <Link
                    key={grp.id}
                    href={resolveInternalHref(grp.viewAllHref, locale)}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center justify-between w-full min-h-[48px] px-4 py-3 rounded-[4px] border bg-surface text-base font-semibold',
                      active
                        ? 'border-unram-600 text-unram-600 bg-unram-50'
                        : 'border-hairline text-ink hover:border-unram-600'
                    )}
                  >
                    <span>{groupLabel}</span>
                    <ArrowRight className="w-4 h-4 text-unram-600" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                );
              }

              return (
                <div
                  key={grp.id}
                  className="rounded-[4px] border border-hairline bg-surface overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={groupPanelId}
                    onClick={() =>
                      setExpandedMobileGroups((prev) => ({
                        ...prev,
                        [grp.id]: !prev[grp.id],
                      }))
                    }
                    className={cn(
                      'w-full min-h-[48px] px-4 py-3 flex items-center justify-between text-left text-base font-semibold',
                      active ? 'text-unram-600 bg-unram-50/60' : 'text-ink hover:bg-unram-50'
                    )}
                  >
                    <span>{groupLabel}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-unram-600" strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-ink-soft" strokeWidth={1.5} aria-hidden="true" />
                    )}
                  </button>

                  {isExpanded && (
                    <div id={groupPanelId} className="px-3 pb-3 pt-1 space-y-2 border-t border-hairline bg-paper">
                      {grp.items.map((item) => {
                        const itemHref = resolveInternalHref(item.href, locale);
                        const itemTitle = getText(item.title);
                        const itemDesc = getText(item.description);
                        const itemActive = isHrefActive(item.href);

                        return (
                          <Link
                            key={item.id}
                            href={itemHref}
                            aria-current={itemActive ? 'page' : undefined}
                            onClick={() => setMobileMenuOpen(false)}
                            className={cn(
                              'flex items-start gap-3 min-h-[48px] p-3.5 rounded-[4px] border bg-surface',
                              itemActive
                                ? 'border-unram-600 bg-unram-50'
                                : 'border-hairline hover:border-unram-600'
                            )}
                          >
                            <CmsIcon
                              name={item.icon}
                              className="w-5 h-5 text-unram-600 flex-shrink-0 mt-0.5"
                            />
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="text-base font-semibold text-ink leading-snug line-clamp-2">
                                {itemTitle}
                              </div>
                              {itemDesc && (
                                <p className="text-sm text-ink-soft leading-snug line-clamp-2">
                                  {itemDesc}
                                </p>
                              )}
                            </div>
                          </Link>
                        );
                      })}

                      <Link
                        href={resolveInternalHref(grp.viewAllHref, locale)}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between min-h-[44px] px-3 py-2 text-sm font-semibold text-unram-600 hover:underline underline-offset-4"
                      >
                        <span>
                          {getText(grp.viewAllLabel) || (isEn ? 'View all' : 'Lihat semua')}
                        </span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Bottom Controls: Language Switcher + Contact Action */}
          <div className="px-4 sm:px-6 py-4 bg-surface border-t border-hairline flex items-center justify-between gap-4 flex-shrink-0">
            <LanguageSwitcher />
            <Link
              href={sectionHref(locale, 'contact')}
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[48px] text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-[6px]"
            >
              <span>{t('contactBtn')}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
