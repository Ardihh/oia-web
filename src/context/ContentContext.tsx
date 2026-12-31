'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { validateSiteContent } from '@/lib/schemaValidator';
import {
  SiteContent,
  defaultSiteContent,
} from '@/lib/defaultContent';
import {
  getPublishedContent,
  getPublicLiveContent,
  getDraft,
  checkIsAdmin,
  getSupabase,
  mediaUrl,
} from '@/lib/supabase';

export * from '@/lib/defaultContent';

interface ContentContextType {
  content: SiteContent;
  updateContent: (newContent: SiteContent) => void;
  resetContent: () => void;
  isAdminPreview: boolean;
  mediaUrl: (path: string | undefined | null) => string;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export function isSiteContentValid(data: any): boolean {
  return validateSiteContent(data).valid;
}

const INACTIVITY_LIMIT_MS = 60 * 60 * 1000; // 60 minutes

export function ContentProvider({
  children,
  initialContent,
  initialPublishedAt,
}: {
  children: ReactNode;
  initialContent?: SiteContent;
  initialPublishedAt?: string;
}) {
  const [content, setContent] = useState<SiteContent>(initialContent || defaultSiteContent);
  const [isAdminPreview, setIsAdminPreview] = useState(false);

  useEffect(() => {
    // 60-Minute Inactivity Auto Sign-Out tracker
    const recordActivity = () => {
      try {
        localStorage.setItem('unram_last_activity', Date.now().toString());
      } catch {}
    };

    const checkInactivity = async () => {
      try {
        const last = localStorage.getItem('unram_last_activity');
        if (last && Date.now() - Number(last) > INACTIVITY_LIMIT_MS) {
          const sb = getSupabase();
          if (sb) {
            await sb.auth.signOut();
            setIsAdminPreview(false);
            window.location.reload();
          }
        }
      } catch {}
    };

    recordActivity();
    window.addEventListener('pointerdown', recordActivity);
    window.addEventListener('keydown', recordActivity);
    window.addEventListener('scroll', recordActivity, { passive: true });
    const inactivityInterval = setInterval(checkInactivity, 60000); // check every 1 min

    // Load content following strict fallback chain
    const loadContent = async () => {
      const isPublicViewForced =
        typeof window !== 'undefined' && window.location.search.includes('view=public');
      const isAdminRoute =
        typeof window !== 'undefined' && window.location.pathname.includes('/admin');

      if (!isPublicViewForced) {
        const isAdmin = await checkIsAdmin();
        if (isAdmin) {
          setIsAdminPreview(true);
        } else {
          setIsAdminPreview(false);
        }
      } else {
        setIsAdminPreview(false);
      }

      // Skip unnecessary re-fetch if initialContent matches live site_content updated_at
      if (initialContent && initialPublishedAt && !isAdminRoute) {
        try {
          const supabase = getSupabase();
          if (supabase) {
            const { data: liveData } = await supabase
              .from('site_content')
              .select('updated_at')
              .eq('id', 'main')
              .maybeSingle();

            if (liveData?.updated_at && liveData.updated_at === initialPublishedAt) {
              return; // Content is fresh, no re-download needed
            }

            if (!liveData) {
              const { data: pubData } = await supabase
                .from('site_content_published')
                .select('published_at')
                .eq('id', 'main')
                .maybeSingle();

              if (pubData?.published_at && pubData.published_at === initialPublishedAt) {
                return; // Content is fresh
              }
            }
          }
        } catch {
          // Continue to normal fallback flow
        }
      }

      // 1. Primary: Read from Supabase site_content (Live model, published news only)
      try {
        const live = await getPublicLiveContent();
        if (live?.content) {
          setContent(live.content);
          return;
        }
      } catch (err) {
        console.warn('Live content fetch error, trying legacy published:', err);
      }

      // 1b. Legacy draft fallback only when pre-migration site_content is absent
      if (!isPublicViewForced && isAdminRoute) {
        try {
          const isAdmin = await checkIsAdmin();
          if (isAdmin) {
            const draftData = await getDraft();
            if (draftData && draftData.content) {
              setContent(draftData.content);
              return;
            }
          }
        } catch {}
      }

      // 1c. Legacy published content (pre-migration compatibility)
      try {
        const pub = await getPublishedContent();
        if (pub) {
          setContent(pub);
          return;
        }
      } catch (err) {
        console.warn('Supabase published content unavailable, using static fallback:', err);
      }

      // 2. Secondary fallback: Static snapshot /content/site-content.json
      try {
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
        const fetchUrl = `${basePath}/content/site-content.json?v=${Date.now()}`;
        const res = await fetch(fetchUrl, { cache: 'no-cache' });
        if (res.ok) {
          const json = await res.json();
          const validation = validateSiteContent(json);
          if (validation.valid && validation.sanitizedContent) {
            setContent(validation.sanitizedContent);
            return;
          }
        }
      } catch {
        // Silently fallback to bundled default
      }

      // 3. Final safety fallback: Bundled default
      setContent(defaultSiteContent);
    };

    loadContent();

    const handleSync = () => {
      loadContent();
    };

    window.addEventListener('unram_content_changed', handleSync);
    return () => {
      window.removeEventListener('pointerdown', recordActivity);
      window.removeEventListener('keydown', recordActivity);
      window.removeEventListener('scroll', recordActivity);
      clearInterval(inactivityInterval);
      window.removeEventListener('unram_content_changed', handleSync);
    };
  }, []);

  const updateContent = (newContent: SiteContent) => {
    setContent(newContent);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('unram_content_changed'));
    }
  };

  const resetContent = () => {
    setContent(defaultSiteContent);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('unram_content_changed'));
    }
  };

  return (
    <ContentContext.Provider value={{ content, updateContent, resetContent, isAdminPreview, mediaUrl }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useSiteContent() {
  const context = useContext(ContentContext);
  if (!context) {
    return {
      content: defaultSiteContent,
      updateContent: () => {},
      resetContent: () => {},
      isAdminPreview: false,
      mediaUrl: (p: string | undefined | null) => p || '',
    };
  }
  return context;
}
