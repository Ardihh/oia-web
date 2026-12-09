'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useLocale } from 'next-intl';
import { AdminShell } from '@/components/admin/shell/AdminShell';
import { AdminTab } from '@/components/admin/shell/AdminSidebar';
import { ToastMessage } from '@/components/admin/ui/Toast';
import {
  OverviewSection,
  HeroSection,
  AboutSection,
  ServicesSection,
  StatsSection,
  GuidesSection,
  FaqSection,
  ContactSection,
  PartnersSection,
  NewsSection,
  HistorySection,
  DiagnosticsSection,
  BackupSection,
  QuickLinksSection,
  AudiencesSection,
  NavigationSection,
} from '@/components/admin/sections';
import { useSiteContent, defaultSiteContent, SiteContent } from '@/context/ContentContext';
import { getLiveContent } from '@/lib/supabase';

export default function AdminPage() {
  const locale = useLocale();
  const { content: contextContent } = useSiteContent();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [newArticleSignal, setNewArticleSignal] = useState<number>(0);
  const [content, setContent] = useState<SiteContent>(contextContent || defaultSiteContent);
  const [version, setVersion] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (message: string, onUndo?: () => void, type: 'success' | 'error' | 'info' = 'success') => {
      setToast({
        id: String(Date.now()),
        type,
        message,
        onUndo,
      });
    },
    []
  );

  const loadLatestContent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getLiveContent();
      if (res?.content) {
        setContent(res.content);
        setVersion(res.version || 1);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLatestContent();
  }, [loadLatestContent]);

  const handleSavedVersion = (newVersion: number, sectionKey?: keyof SiteContent, updatedData?: any) => {
    setVersion(newVersion);
    if (sectionKey && updatedData !== undefined) {
      setContent((prev) => ({ ...prev, [sectionKey]: updatedData }));
    }
  };

  return (
    <AdminShell
      locale={locale}
      activeTab={activeTab}
      onSelectTab={(tab) => setActiveTab(tab)}
      toast={toast}
      onCloseToast={() => setToast(null)}
    >
      {loading && (
        <div className="flex items-center gap-2 mb-4 p-3 bg-blue-50 border border-blue-100 rounded-md text-xs text-blue-700">
          <span>Memuat data konten terbaru dari server...</span>
        </div>
      )}

      {activeTab === 'overview' && (
        <OverviewSection
          locale={locale}
          news={content.news || []}
          onNavigate={(tab) => setActiveTab(tab)}
          onWriteNews={() => {
            setNewArticleSignal((n) => n + 1);
            setActiveTab('news');
          }}
        />
      )}

      {activeTab === 'hero' && (
        <HeroSection
          initialData={content.hero}
          version={version}
          onSaved={(v, d) => handleSavedVersion(v, 'hero', d)}
          showToast={showToast}
        />
      )}

      {activeTab === 'quickLinks' && (
        <QuickLinksSection
          initialData={content.quickLinks}
          version={version}
          onSaved={(v, d) => handleSavedVersion(v, 'quickLinks', d)}
          showToast={showToast}
        />
      )}

      {activeTab === 'audiences' && (
        <AudiencesSection
          initialData={content.audiences}
          faqItems={content.faq?.items}
          version={version}
          onSaved={(v, d) => handleSavedVersion(v, 'audiences', d)}
          showToast={showToast}
        />
      )}

      {activeTab === 'navigation' && (
        <NavigationSection
          initialData={content.navigation}
          version={version}
          onSaved={(v, d) => handleSavedVersion(v, 'navigation', d)}
          showToast={showToast}
        />
      )}

      {activeTab === 'about' && (
        <AboutSection
          initialData={content.about}
          version={version}
          onSaved={handleSavedVersion}
          showToast={showToast}
        />
      )}

      {activeTab === 'services' && (
        <ServicesSection
          initialData={content.services}
          version={version}
          onSaved={handleSavedVersion}
          showToast={showToast}
        />
      )}

      {activeTab === 'stats' && (
        <StatsSection
          initialData={content.stats}
          version={version}
          onSaved={(v, d) => handleSavedVersion(v, 'stats', d)}
          showToast={showToast}
        />
      )}

      {activeTab === 'guides' && (
        <GuidesSection
          initialData={content.guides}
          version={version}
          onSaved={handleSavedVersion}
          showToast={showToast}
        />
      )}

      {activeTab === 'faq' && (
        <FaqSection
          initialData={content.faq}
          version={version}
          onSaved={handleSavedVersion}
          showToast={showToast}
        />
      )}

      {activeTab === 'contact' && (
        <ContactSection
          initialData={content.contact}
          version={version}
          onSaved={(v, d) => handleSavedVersion(v, 'contact', d)}
          showToast={showToast}
        />
      )}

      {activeTab === 'partners' && (
        <PartnersSection
          initialData={content.partners}
          version={version}
          onSaved={handleSavedVersion}
          showToast={showToast}
        />
      )}

      {activeTab === 'news' && (
        <NewsSection
          initialNews={content.news}
          openNewSignal={newArticleSignal}
          onArticlesChange={(articles) => setContent((prev) => ({ ...prev, news: articles }))}
          showToast={showToast}
        />
      )}

      {activeTab === 'history' && (
        <HistorySection
          showToast={showToast}
          onRestored={loadLatestContent}
        />
      )}

      {activeTab === 'diagnostics' && <DiagnosticsSection />}

      {activeTab === 'backup' && (
        <BackupSection
          currentContent={content}
          showToast={showToast}
          onRefreshContent={loadLatestContent}
        />
      )}
    </AdminShell>
  );
}
