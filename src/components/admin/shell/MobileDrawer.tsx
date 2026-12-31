'use client';

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { AdminSidebar, AdminTab } from './AdminSidebar';

interface MobileDrawerProps {
  id?: string;
  locale: string;
  isOpen: boolean;
  onClose: (restoreFocus?: boolean) => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => boolean;
  userEmail?: string | null;
  onSignOut: () => void;
}

/**
 * Full-height left navigation drawer strictly for small viewports (<768px).
 * Closes on Escape, backdrop tap, or item selection, traps keyboard focus while open,
 * and returns focus to the top-bar menu toggle button when closed cleanly.
 */
export function MobileDrawer({
  id = 'admin-mobile-drawer',
  locale,
  isOpen,
  onClose,
  returnFocusRef,
  activeTab,
  onSelectTab,
  userEmail,
  onSignOut,
}: MobileDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);
  const skipFocusRestoreRef = useRef(false);

  // Move focus into drawer when opened, restore to trigger button when closed without confirm dialog
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      skipFocusRestoreRef.current = false;
      closeButtonRef.current?.focus();
      return;
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (!skipFocusRestoreRef.current) {
        returnFocusRef.current?.focus();
      }
      skipFocusRestoreRef.current = false;
    }
  }, [isOpen, returnFocusRef]);

  // Escape key & focus trap inside mobile drawer
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose(true);
        return;
      }

      if (e.key !== 'Tab' || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] md:hidden">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => onClose(true)}
        className="fixed inset-0 bg-slate-900/60"
      />

      {/* Drawer Panel */}
      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi admin"
        className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#0B192C] shadow-2xl flex flex-col z-10"
      >
        <div className="absolute top-2.5 right-2.5 z-20">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => onClose(true)}
            aria-label="Tutup menu"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-slate-300 hover:text-white bg-slate-800/80 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <AdminSidebar
          locale={locale}
          activeTab={activeTab}
          onSelectTab={(tab) => {
            const switchedImmediately = onSelectTab(tab);
            if (!switchedImmediately) {
              // Unsaved-changes dialog is taking focus; avoid bouncing focus back to menu button.
              skipFocusRestoreRef.current = true;
            }
            onClose(false);
          }}
          userEmail={userEmail}
          onSignOut={onSignOut}
          isCollapsed={false}
          hideCollapseToggle={true}
          sidebarId="admin-mobile-sidebar"
          className="w-full flex-1"
        />
      </div>
    </div>
  );
}
