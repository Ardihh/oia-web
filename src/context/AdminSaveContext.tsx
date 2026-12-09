'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type AdminSaveStatus = 'saved' | 'saving' | 'dirty' | 'error';

export interface AdminSaveContextValue {
  saveStatus: AdminSaveStatus;
  saveError: string | null;
  setSaveStatus: (status: AdminSaveStatus, errorMessage?: string | null) => void;
}

const noop = () => {};

const AdminSaveContext = createContext<AdminSaveContextValue>({
  saveStatus: 'saved',
  saveError: null,
  setSaveStatus: noop,
});

interface AdminSaveProviderProps {
  children: React.ReactNode;
}

/**
 * Provides active section save status ('saved' | 'saving' | 'dirty' | 'error')
 * across the admin shell, header status indicator, and section SaveBars.
 */
export function AdminSaveProvider({ children }: AdminSaveProviderProps) {
  const [saveStatus, setStatusState] = useState<AdminSaveStatus>('saved');
  const [saveError, setSaveError] = useState<string | null>(null);

  const setSaveStatus = useCallback(
    (status: AdminSaveStatus, errorMessage: string | null = null) => {
      setStatusState(status);
      setSaveError(status === 'error' ? errorMessage || 'Gagal menyimpan perubahan.' : null);
    },
    []
  );

  const value = useMemo(
    () => ({
      saveStatus,
      saveError,
      setSaveStatus,
    }),
    [saveStatus, saveError, setSaveStatus]
  );

  return <AdminSaveContext.Provider value={value}>{children}</AdminSaveContext.Provider>;
}

/**
 * Returns shared admin save state so section editors and header indicator stay synchronized.
 */
export function useAdminSave(): AdminSaveContextValue {
  return useContext(AdminSaveContext);
}
