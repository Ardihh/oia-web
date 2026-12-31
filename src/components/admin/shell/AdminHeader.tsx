'use client';

import React from 'react';
import { Menu, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { AdminTab } from './AdminSidebar';
import { AdminSaveStatus } from '@/context/AdminSaveContext';

interface AdminHeaderProps {
  activeTab: AdminTab;
  isMobileDrawerOpen: boolean;
  onToggleMobileMenu: () => void;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
  mobileDrawerId?: string;
  saveStatus: AdminSaveStatus;
  saveError?: string | null;
}

const TAB_TITLES: Record<AdminTab, string> = {
  overview: 'Ringkasan CMS KUI UNRAM',
  hero: 'Hero & Banner Utama',
  quickLinks: 'Ubin Akses Cepat Beranda',
  audiences: 'Jalur Pengguna (/for/[slug]/)',
  navigation: 'Menu Navigasi & Panel Kartu',
  about: 'Tentang Kami & Profil',
  services: 'Layanan Kantor Urusan Internasional',
  stats: 'Capaian & Statistik Dampak',
  guides: 'Buku Panduan & Unduhan Berkas',
  faq: 'Tanya Jawab (FAQ)',
  contact: 'Narahubung & Alamat Kantor',
  news: 'Manajemen Berita & Siaran Pers',
  partners: 'Kemitraan & Kerja Sama Internasional',
  history: 'Riwayat Versi Konten',
  diagnostics: 'Status & Diagnostik Sistem',
  backup: 'Cadangkan & Migrasi Konten',
};

/**
 * Light sticky admin top bar containing only the small-screen menu button (<768px),
 * active section title, and persistent live save status text.
 */
export function AdminHeader({
  activeTab,
  isMobileDrawerOpen,
  onToggleMobileMenu,
  menuButtonRef,
  mobileDrawerId = 'admin-mobile-drawer',
  saveStatus,
  saveError,
}: AdminHeaderProps) {
  const currentTitle = TAB_TITLES[activeTab] || 'Dashboard CMS';

  const statusMeta = (() => {
    switch (saveStatus) {
      case 'saving':
        return {
          label: 'Menyimpan...',
          colorClass: 'text-blue-700',
          icon: <Clock className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} aria-hidden="true" />,
        };
      case 'dirty':
        return {
          label: 'Belum disimpan',
          colorClass: 'text-amber-700',
          icon: <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} aria-hidden="true" />,
        };
      case 'error':
        return {
          label: saveError || 'Gagal menyimpan',
          colorClass: 'text-rose-700',
          icon: <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} aria-hidden="true" />,
        };
      case 'saved':
      default:
        return {
          label: 'Tersimpan',
          colorClass: 'text-emerald-700',
          icon: <CheckCircle2 className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} aria-hidden="true" />,
        };
    }
  })();

  return (
    <header className="h-16 px-3 sm:px-6 bg-white border-b border-slate-200/80 flex items-center justify-between gap-3 sticky top-0 z-30 flex-shrink-0">
      {/* Left: Single Mobile Menu Button (<768px only) + Section Title */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleMobileMenu}
          aria-expanded={isMobileDrawerOpen}
          aria-controls={mobileDrawerId}
          aria-label={isMobileDrawerOpen ? 'Tutup menu' : 'Buka menu'}
          className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] -ml-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 flex-shrink-0"
        >
          <Menu className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
          {currentTitle}
        </h1>
      </div>

      {/* Right: Persistent Live Save State (visible at every width, no badges) */}
      <div
        role="status"
        aria-live="polite"
        className={`flex items-center gap-1.5 text-xs sm:text-sm font-medium flex-shrink-0 max-w-[45vw] sm:max-w-xs ${statusMeta.colorClass}`}
      >
        {statusMeta.icon}
        <span className="truncate">{statusMeta.label}</span>
      </div>
    </header>
  );
}
