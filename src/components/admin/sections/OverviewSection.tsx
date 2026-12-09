import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Image as ImageIcon,
  PenSquare,
  Phone,
  Zap,
} from 'lucide-react';
import { FormSection } from '../ui';
import { AdminTab } from '../shell/AdminSidebar';
import { NewsArticle } from '@/context/ContentContext';
import { listSiteContentHistory } from '@/lib/supabase';

interface OverviewSectionProps {
  locale: string;
  news: NewsArticle[];
  onNavigate: (tab: AdminTab) => void;
  onWriteNews: () => void;
}

export function OverviewSection({
  locale,
  news,
  onNavigate,
  onWriteNews,
}: OverviewSectionProps) {
  const [recentHistory, setRecentHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadHistory = async () => {
      setLoadingHistory(true);
      try {
        const list = await listSiteContentHistory();
        if (mounted) {
          setRecentHistory(Array.isArray(list) ? list.slice(0, 5) : []);
        }
      } finally {
        if (mounted) setLoadingHistory(false);
      }
    };
    loadHistory();
    return () => {
      mounted = false;
    };
  }, []);

  const draftCount = news.filter((a) => a.status === 'draft').length;
  const publishedCount = news.filter((a) => a.status !== 'draft').length;

  const shortcuts: Array<{
    id: string;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    action?: () => void;
    href?: string;
  }> = [
    {
      id: 'write-news',
      title: 'Tulis berita',
      desc: 'Buat artikel berita atau pengumuman baru.',
      icon: PenSquare,
      action: onWriteNews,
    },
    {
      id: 'edit-banner',
      title: 'Ganti banner',
      desc: 'Perbarui foto, judul, dan tombol hero beranda.',
      icon: ImageIcon,
      action: () => onNavigate('hero'),
    },
    {
      id: 'edit-quicklinks',
      title: 'Edit akses cepat',
      desc: 'Kelola 6 ubin tautan utama di bawah banner.',
      icon: Zap,
      action: () => onNavigate('quickLinks'),
    },
    {
      id: 'edit-audiences',
      title: 'Edit jalur pengguna',
      desc: 'Perbarui kartu dan panduan untuk 4 audiens.',
      icon: Compass,
      action: () => onNavigate('audiences'),
    },
    {
      id: 'edit-contact',
      title: 'Edit kontak',
      desc: 'Perbarui alamat, email, telepon, jam kerja, dan medsos.',
      icon: Phone,
      action: () => onNavigate('contact'),
    },
    {
      id: 'view-site',
      title: 'Lihat situs',
      desc: 'Buka tampilan publik website KUI UNRAM di tab baru.',
      icon: ExternalLink,
      href: `/${locale}/`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Status Berita (Teks saja, tanpa grafik) */}
      <FormSection
        title="Ringkasan Status Konten"
        description="Status artikel berita saat ini dan akses cepat tugas pengelolaan CMS."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-md border border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-600">Artikel Draf (Belum Tayang)</p>
              <p className="text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                {draftCount}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] text-xs font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-slate-200 rounded-md"
            >
              <span>Kelola Berita</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="p-4 rounded-md border border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-600">Artikel Terbit (Tayang Publik)</p>
              <p className="text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                {publishedCount}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-md"
            >
              <span>Lihat Daftar</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </FormSection>

      {/* Shortcut Cards */}
      <FormSection
        title="Pintasan Tugas Umum"
        description="Pilih tugas yang paling sering dilakukan untuk langsung menuju editor terkait."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            const inner = (
              <div className="h-full flex flex-col justify-between p-4 rounded-md border border-slate-200 bg-white hover:border-blue-600 hover:bg-blue-50/40 text-left">
                <div className="space-y-2">
                  <Icon className="w-5 h-5 text-blue-700" strokeWidth={1.5} />
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
                  <span>Buka</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </div>
              </div>
            );

            if (item.href) {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full"
                >
                  {inner}
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="block w-full h-full"
              >
                {inner}
              </button>
            );
          })}
        </div>
      </FormSection>

      {/* Last 5 History Changes */}
      <FormSection
        title="5 Perubahan Terakhir"
        description="Catatan snapshot terbaru dari riwayat pembaruan seksi situs."
        action={
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 bg-white hover:bg-blue-50 border border-slate-200 rounded-md"
          >
            <span>Lihat semua riwayat</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        }
      >
        {loadingHistory ? (
          <p className="text-xs text-slate-500 py-4">Memuat riwayat perubahan...</p>
        ) : recentHistory.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">
            Belum ada riwayat perubahan yang tercatat di database.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 border border-slate-200 rounded-md bg-white">
            {recentHistory.map((item) => (
              <li
                key={item.id}
                className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono font-semibold text-blue-700 flex-shrink-0">
                    v{item.version}
                  </span>
                  <span className="font-semibold text-slate-800 truncate">
                    Seksi: {item.section_changed || 'Umum'}
                  </span>
                </div>
                <span className="text-slate-500 flex-shrink-0">
                  {new Date(item.updated_at).toLocaleString('id-ID', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </FormSection>
    </div>
  );
}
