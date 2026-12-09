'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  LayoutGrid,
  BookOpen,
  Sparkles,
  BarChart3,
  FileText,
  HelpCircle,
  Phone,
  Newspaper,
  Handshake,
  History,
  Activity,
  HardDrive,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  Compass,
  Menu,
  Home,
  ExternalLink,
} from 'lucide-react';

export type AdminTab =
  | 'overview'
  | 'hero'
  | 'quickLinks'
  | 'audiences'
  | 'navigation'
  | 'about'
  | 'services'
  | 'stats'
  | 'guides'
  | 'faq'
  | 'contact'
  | 'news'
  | 'partners'
  | 'history'
  | 'diagnostics'
  | 'backup';

interface NavItem {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Ringkasan',
    items: [{ id: 'overview', label: 'Ringkasan', icon: Home }],
  },
  {
    title: 'Konten Halaman',
    items: [
      { id: 'hero', label: 'Hero & Banner', icon: LayoutGrid },
      { id: 'quickLinks', label: 'Akses Cepat', icon: Zap },
      { id: 'audiences', label: 'Jalur Pengguna', icon: Compass },
      { id: 'navigation', label: 'Menu Navigasi', icon: Menu },
      { id: 'about', label: 'Tentang Kami', icon: BookOpen },
      { id: 'services', label: 'Layanan KUI', icon: Sparkles },
      { id: 'stats', label: 'Capaian Dampak', icon: BarChart3 },
      { id: 'guides', label: 'Panduan & Berkas', icon: FileText },
      { id: 'faq', label: 'Tanya Jawab (FAQ)', icon: HelpCircle },
      { id: 'contact', label: 'Narahubung & Alamat', icon: Phone },
    ],
  },
  {
    title: 'Publikasi',
    items: [
      { id: 'news', label: 'Berita & Pengumuman', icon: Newspaper },
      { id: 'partners', label: 'Mitra Kerja Sama', icon: Handshake },
    ],
  },
  {
    title: 'Sistem & Data',
    items: [
      { id: 'history', label: 'Riwayat Perubahan', icon: History },
      { id: 'diagnostics', label: 'Diagnostik Sistem', icon: Activity },
      { id: 'backup', label: 'Cadangkan & Pulihkan', icon: HardDrive },
    ],
  },
];

interface AdminSidebarProps {
  locale: string;
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  toggleButtonRef?: React.RefObject<HTMLButtonElement | null>;
  sidebarId?: string;
  userEmail?: string | null;
  onSignOut: () => void;
  hideCollapseToggle?: boolean;
  className?: string;
}

interface RailPopoverState {
  label: string;
  top: number;
}

/**
 * Collapsible left admin navigation sidebar (256px expanded / 64px icon rail).
 * Uses zero motion classes, provides accessible hover/focus popovers in rail mode,
 * keeps DOM focus order: toggle -> navigation items -> footer, and houses account actions.
 */
export function AdminSidebar({
  locale,
  activeTab,
  onSelectTab,
  isCollapsed = false,
  onToggleCollapse,
  toggleButtonRef,
  sidebarId = 'admin-sidebar-panel',
  userEmail,
  onSignOut,
  hideCollapseToggle = false,
  className = '',
}: AdminSidebarProps) {
  const asideRef = useRef<HTMLElement | null>(null);
  const [popover, setPopover] = useState<RailPopoverState | null>(null);

  const showPopover = (el: HTMLElement, label: string) => {
    if (!isCollapsed || !asideRef.current) return;
    const asideRect = asideRef.current.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setPopover({
      label,
      top: elRect.top - asideRect.top + elRect.height / 2,
    });
  };

  const hidePopover = () => {
    setPopover(null);
  };

  return (
    <aside
      ref={asideRef}
      id={sidebarId}
      aria-label="Navigasi admin"
      className={`relative h-full flex flex-col bg-[#0B192C] text-slate-300 select-none ${
        isCollapsed ? 'w-16' : 'w-64'
      } ${className}`}
    >
      {/* Top Bar: Brand Identity + Sidebar Toggle */}
      <div
        className={`h-16 flex items-center border-b border-slate-800/80 flex-shrink-0 ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        {!isCollapsed && (
          <div className={`flex items-center gap-2.5 min-w-0 ${hideCollapseToggle ? 'pr-12' : ''}`}>
            <div className="w-8 h-8 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              OIA
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white tracking-wide truncate">
                CMS KUI UNRAM
              </p>
              <p className="text-[11px] text-slate-400 truncate">Sistem Live Editing</p>
            </div>
          </div>
        )}

        {!hideCollapseToggle && onToggleCollapse && (
          <button
            ref={toggleButtonRef}
            type="button"
            onClick={() => {
              hidePopover();
              onToggleCollapse();
            }}
            onMouseEnter={(e) =>
              showPopover(e.currentTarget, isCollapsed ? 'Buka menu (Ctrl+B)' : 'Tutup menu (Ctrl+B)')
            }
            onMouseLeave={hidePopover}
            onFocus={(e) =>
              showPopover(e.currentTarget, isCollapsed ? 'Buka menu (Ctrl+B)' : 'Tutup menu (Ctrl+B)')
            }
            onBlur={hidePopover}
            aria-expanded={!isCollapsed}
            aria-controls={sidebarId}
            aria-label={isCollapsed ? 'Buka menu' : 'Tutup menu'}
            className={`hidden md:inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md text-slate-300 hover:text-white hover:bg-slate-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
              isCollapsed ? 'border border-slate-700/80 bg-slate-900/60' : '-mr-1.5'
            }`}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <ChevronLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Navigation Links (Independently Scrollable) */}
      <nav aria-label="Menu seksi CMS" className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {NAV_GROUPS.map((group, gIdx) => (
          <div key={group.title} className="space-y-1">
            {isCollapsed ? (
              gIdx > 0 && (
                <div role="separator" className="my-2 mx-2 border-t border-slate-800" />
              )
            ) : (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {group.title}
              </p>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    hidePopover();
                    onSelectTab(item.id);
                  }}
                  onMouseEnter={(e) => showPopover(e.currentTarget, item.label)}
                  onMouseLeave={hidePopover}
                  onFocus={(e) => showPopover(e.currentTarget, item.label)}
                  onBlur={hidePopover}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[44px] flex items-center text-xs rounded-r-md border-l-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-inset ${
                    isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'
                  } ${
                    isActive
                      ? 'border-blue-400 bg-slate-800/90 text-white font-semibold'
                      : 'border-transparent text-slate-300 font-normal hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                    strokeWidth={isActive ? 2.25 : 1.5}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar Footer: Account Email, View Site Link, Sign Out */}
      <div className="p-2.5 border-t border-slate-800/80 flex-shrink-0 bg-slate-950/50 space-y-1.5">
        {!isCollapsed ? (
          <>
            <div className="flex items-center gap-2.5 px-2 py-1.5">
              <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 flex-shrink-0">
                <ShieldCheck className="w-4 h-4 text-blue-400" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-white font-medium truncate">
                  {userEmail || 'Admin KUI'}
                </p>
                <p className="text-[11px] text-slate-400">Editor Resmi</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <Link
                href={`/${locale}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md border border-slate-700/80 bg-slate-900/60 hover:bg-slate-800 text-xs font-medium text-slate-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">Lihat situs</span>
              </Link>

              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md border border-rose-500/30 bg-rose-950/30 hover:bg-rose-900/50 text-xs font-medium text-rose-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                <LogOut className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">Keluar</span>
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <span className="sr-only">Akun: {userEmail || 'Admin KUI'}</span>
            <Link
              href={`/${locale}/`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Lihat situs (${userEmail || 'Admin KUI'})`}
              onMouseEnter={(e) => showPopover(e.currentTarget, 'Lihat situs')}
              onMouseLeave={hidePopover}
              onFocus={(e) => showPopover(e.currentTarget, 'Lihat situs')}
              onBlur={hidePopover}
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-md text-slate-300 hover:text-white hover:bg-slate-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <ExternalLink className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={onSignOut}
              aria-label="Keluar"
              onMouseEnter={(e) => showPopover(e.currentTarget, 'Keluar')}
              onMouseLeave={hidePopover}
              onFocus={(e) => showPopover(e.currentTarget, 'Keluar')}
              onBlur={hidePopover}
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-md text-slate-300 hover:text-rose-300 hover:bg-slate-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Collapsed Rail Label Popover (hover + focus, unclipped outside scroll container) */}
      {isCollapsed && popover && (
        <div
          role="tooltip"
          style={{ top: `${popover.top}px` }}
          className="pointer-events-none absolute left-[68px] -translate-y-1/2 z-[120] whitespace-nowrap rounded-md bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-white border border-slate-700 shadow-lg"
        >
          {popover.label}
        </div>
      )}
    </aside>
  );
}
