'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AdminSidebar, AdminTab } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { MobileDrawer } from './MobileDrawer';
import { AdminLogin } from './AdminLogin';
import { Toast, ToastMessage } from '../ui/Toast';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { AdminSaveProvider, useAdminSave } from '@/context/AdminSaveContext';
import { getSupabase, checkIsAdmin } from '@/lib/supabase';

const INACTIVITY_LIMIT_MS = 60 * 60 * 1000; // 60 minutes
const SIDEBAR_PREFS_KEY = 'unram_admin_sidebar_prefs';

type ViewportTier = 'mobile' | 'tablet' | 'desktop';

interface SidebarPrefs {
  desktop?: boolean;
  tablet?: boolean;
}

function getViewportTier(width: number): ViewportTier {
  if (width >= 1024) return 'desktop';
  if (width >= 768) return 'tablet';
  return 'mobile';
}

function readSidebarPrefs(): SidebarPrefs {
  try {
    const raw = localStorage.getItem(SIDEBAR_PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        desktop: typeof parsed.desktop === 'boolean' ? parsed.desktop : undefined,
        tablet: typeof parsed.tablet === 'boolean' ? parsed.tablet : undefined,
      };
    }
  } catch {
    // Graceful fallback when localStorage is blocked or invalid
  }
  return {};
}

function writeSidebarPrefs(prefs: SidebarPrefs): void {
  try {
    localStorage.setItem(SIDEBAR_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function getDefaultCollapsedForTier(tier: ViewportTier, prefs: SidebarPrefs): boolean {
  if (tier === 'tablet') {
    return typeof prefs.tablet === 'boolean' ? prefs.tablet : true;
  }
  if (tier === 'desktop') {
    return typeof prefs.desktop === 'boolean' ? prefs.desktop : false;
  }
  return false;
}

interface AdminShellProps {
  locale: string;
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  toast: ToastMessage | null;
  onCloseToast: () => void;
  children: React.ReactNode;
}

interface AdminShellInnerProps extends AdminShellProps {
  userEmail: string | null;
  onSignOut: () => void;
}

function AdminShellInner({
  locale,
  activeTab,
  onSelectTab,
  toast,
  onCloseToast,
  userEmail,
  onSignOut,
  children,
}: AdminShellInnerProps) {
  const { saveStatus, saveError, setSaveStatus } = useAdminSave();
  const [viewportTier, setViewportTier] = useState<ViewportTier>('desktop');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [pendingTab, setPendingTab] = useState<AdminTab | null>(null);

  const sidebarToggleRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const tierRef = useRef<ViewportTier>('desktop');
  const shouldFocusToggleRef = useRef(false);

  // Initialize responsive tier and localStorage collapse preference on mount
  useEffect(() => {
    const syncViewportAndPrefs = () => {
      const nextTier = getViewportTier(window.innerWidth);
      const prevTier = tierRef.current;
      tierRef.current = nextTier;
      setViewportTier(nextTier);

      if (nextTier !== 'mobile') {
        setIsMobileDrawerOpen(false);
      }

      if (nextTier !== prevTier) {
        const prefs = readSidebarPrefs();
        setIsSidebarCollapsed(getDefaultCollapsedForTier(nextTier, prefs));
      }
    };

    const initialTier = getViewportTier(window.innerWidth);
    tierRef.current = initialTier;
    setViewportTier(initialTier);
    setIsSidebarCollapsed(getDefaultCollapsedForTier(initialTier, readSidebarPrefs()));

    window.addEventListener('resize', syncViewportAndPrefs);
    return () => window.removeEventListener('resize', syncViewportAndPrefs);
  }, []);

  const setCollapsedAndPersist = useCallback((nextCollapsed: boolean) => {
    setIsSidebarCollapsed(nextCollapsed);
    const tier = tierRef.current;
    if (tier === 'desktop' || tier === 'tablet') {
      const currentPrefs = readSidebarPrefs();
      writeSidebarPrefs({
        ...currentPrefs,
        [tier]: nextCollapsed,
      });
    }
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setCollapsedAndPersist(!isSidebarCollapsed);
  }, [isSidebarCollapsed, setCollapsedAndPersist]);

  const closeTabletOverlay = useCallback(
    (restoreFocus: boolean) => {
      if (restoreFocus) {
        shouldFocusToggleRef.current = true;
      }
      setCollapsedAndPersist(true);
    },
    [setCollapsedAndPersist]
  );

  // Restore focus cleanly after tablet overlay finishes collapsing back into the rail
  useEffect(() => {
    if (isSidebarCollapsed && shouldFocusToggleRef.current) {
      shouldFocusToggleRef.current = false;
      sidebarToggleRef.current?.focus();
    }
  }, [isSidebarCollapsed]);

  // Keyboard shortcuts: Ctrl/Cmd+B toggles menu; Esc collapses tablet overlay back to rail
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        const target = e.target as HTMLElement | null;
        if (target && (target.isContentEditable || target.closest('[contenteditable="true"]'))) {
          return;
        }
        e.preventDefault();
        if (tierRef.current === 'mobile') {
          setIsMobileDrawerOpen((prev) => !prev);
        } else {
          setCollapsedAndPersist(!isSidebarCollapsed);
        }
        return;
      }

      if (e.key === 'Escape' && tierRef.current === 'tablet' && !isSidebarCollapsed) {
        e.preventDefault();
        closeTabletOverlay(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarCollapsed, setCollapsedAndPersist, closeTabletOverlay]);

  // Warn before browser tab unload when edits are unsaved
  useEffect(() => {
    if (saveStatus !== 'dirty') return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [saveStatus]);

  const hasUnsavedGuard =
    saveStatus === 'dirty' || saveStatus === 'error' || saveStatus === 'saving';

  /**
   * Handles tab navigation from sidebar/drawer, guarding unsaved changes.
   * Returns true if navigation happened immediately, false if confirmation dialog opened.
   */
  const handleTabSelection = useCallback(
    (nextTab: AdminTab): boolean => {
      const isTabletOverlayOpen = tierRef.current === 'tablet' && !isSidebarCollapsed;
      if (nextTab === activeTab) {
        if (isTabletOverlayOpen) closeTabletOverlay(false);
        return true;
      }

      if (hasUnsavedGuard) {
        setPendingTab(nextTab);
        if (isTabletOverlayOpen) closeTabletOverlay(false);
        return false;
      }

      onSelectTab(nextTab);
      if (isTabletOverlayOpen) closeTabletOverlay(false);
      return true;
    },
    [activeTab, hasUnsavedGuard, isSidebarCollapsed, onSelectTab, closeTabletOverlay]
  );

  const handleConfirmTabSwitch = () => {
    if (!pendingTab) return;
    const next = pendingTab;
    setPendingTab(null);
    setSaveStatus('saved');
    onSelectTab(next);
  };

  const isTabletOverlay = viewportTier === 'tablet' && !isSidebarCollapsed;
  const effectiveSaveStatus = toast?.type === 'error' ? 'error' : saveStatus;
  const effectiveSaveError = toast?.type === 'error' ? toast.message : saveError;

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-x-clip font-sans">
      {/* Desktop & Tablet Left Sidebar (>=768px only) — keep stable slot order so React preserves toggle focus */}
      <div className="hidden md:flex flex-shrink-0">
        {isTabletOverlay ? <div aria-hidden="true" className="w-16 flex-shrink-0" /> : null}
        {isTabletOverlay ? (
          <div
            aria-hidden="true"
            onClick={() => closeTabletOverlay(true)}
            className="fixed inset-0 z-40 bg-slate-900/50"
          />
        ) : null}
        <AdminSidebar
          locale={locale}
          activeTab={activeTab}
          onSelectTab={handleTabSelection}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
          toggleButtonRef={sidebarToggleRef}
          userEmail={userEmail}
          onSignOut={onSignOut}
          className={
            isTabletOverlay
              ? 'fixed inset-y-0 left-0 z-50 shadow-2xl'
              : 'h-screen sticky top-0 z-40'
          }
        />
      </div>

      {/* Small Screen Full-Height Drawer (<768px only) */}
      <MobileDrawer
        locale={locale}
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        returnFocusRef={mobileMenuButtonRef}
        activeTab={activeTab}
        onSelectTab={handleTabSelection}
        userEmail={userEmail}
        onSignOut={onSignOut}
      />

      {/* Right Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          activeTab={activeTab}
          isMobileDrawerOpen={isMobileDrawerOpen}
          onToggleMobileMenu={() => setIsMobileDrawerOpen((prev) => !prev)}
          menuButtonRef={mobileMenuButtonRef}
          saveStatus={effectiveSaveStatus}
          saveError={effectiveSaveError}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24">
          {children}
        </main>
      </div>

      {/* Unsaved Changes Prompt on Sidebar/Drawer Navigation */}
      <ConfirmDialog
        isOpen={pendingTab !== null}
        variant="warning"
        title="Ada perubahan belum disimpan"
        message="Anda masih memiliki perubahan yang belum disimpan pada seksi ini. Jika berpindah halaman, perubahan tersebut akan hilang."
        confirmLabel="Pindah Tanpa Simpan"
        cancelLabel="Kembali Mengedit"
        onConfirm={handleConfirmTabSwitch}
        onCancel={() => setPendingTab(null)}
      />

      {/* Global Toast */}
      <Toast toast={toast} onClose={onCloseToast} />
    </div>
  );
}

/**
 * Authenticated admin shell managing session verification, inactivity timeout,
 * responsive left navigation rail/overlay/drawer, and save status state.
 */
export function AdminShell(props: AdminShellProps) {
  const { locale } = props;
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Check auth & inactivity session on mount
  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      const supabase = getSupabase();
      if (!supabase) {
        if (isMounted) setIsAuthenticated(false);
        return;
      }

      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData?.session?.user) {
          if (isMounted) setIsAuthenticated(false);
          return;
        }

        const isAdmin = await checkIsAdmin();
        if (isMounted) {
          if (isAdmin) {
            setIsAuthenticated(true);
            setUserEmail(sessionData.session.user.email || null);
          } else {
            setIsAuthenticated(false);
          }
        }
      } catch {
        if (isMounted) setIsAuthenticated(false);
      }
    };

    verifySession();

    const recordActivity = () => {
      try {
        localStorage.setItem('unram_admin_activity', String(Date.now()));
      } catch {}
    };

    const checkInactivity = async () => {
      try {
        const last = localStorage.getItem('unram_admin_activity');
        if (last && Date.now() - Number(last) > INACTIVITY_LIMIT_MS) {
          const supabase = getSupabase();
          if (supabase) {
            await supabase.auth.signOut();
            setIsAuthenticated(false);
          }
        }
      } catch {}
    };

    recordActivity();
    window.addEventListener('pointerdown', recordActivity);
    window.addEventListener('keydown', recordActivity);
    window.addEventListener('scroll', recordActivity, { passive: true });
    const timer = setInterval(checkInactivity, 60000);

    return () => {
      isMounted = false;
      window.removeEventListener('pointerdown', recordActivity);
      window.removeEventListener('keydown', recordActivity);
      window.removeEventListener('scroll', recordActivity);
      clearInterval(timer);
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    setUserEmail(null);
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <p className="text-xs text-slate-600 font-medium">Memverifikasi sesi admin...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminLogin
        locale={locale}
        onSuccess={(email) => {
          setIsAuthenticated(true);
          setUserEmail(email);
        }}
      />
    );
  }

  return (
    <AdminSaveProvider>
      <AdminShellInner {...props} userEmail={userEmail} onSignOut={handleSignOut} />
    </AdminSaveProvider>
  );
}
