import React, { useEffect, useRef } from 'react';
import { Save } from 'lucide-react';
import { useAdminSave } from '@/context/AdminSaveContext';

interface SaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  error?: string | null;
  onSave: () => void;
  onDiscard: () => void;
  saveLabel?: string;
  discardLabel?: string;
}

export function SaveBar({
  isDirty,
  isSaving,
  error = null,
  onSave,
  onDiscard,
  saveLabel = 'Simpan Langsung',
  discardLabel = 'Batalkan',
}: SaveBarProps) {
  const { setSaveStatus } = useAdminSave();
  const wasSavingRef = useRef(false);

  // Synchronize live header save-state indicator with the active section SaveBar
  useEffect(() => {
    const finishedSaving = wasSavingRef.current && !isSaving;
    wasSavingRef.current = isSaving;

    if (isSaving) {
      setSaveStatus('saving');
    } else if (error) {
      setSaveStatus('error', error);
    } else if (finishedSaving && isDirty) {
      // Save completed without clearing isDirty -> conflict or save failure
      setSaveStatus('error', 'Gagal menyimpan perubahan');
    } else if (isDirty) {
      setSaveStatus('dirty');
    } else {
      setSaveStatus('saved');
    }
  }, [isDirty, isSaving, error, setSaveStatus]);

  useEffect(() => {
    return () => {
      setSaveStatus('saved');
    };
  }, [setSaveStatus]);
  // Listen for Ctrl+S or Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (isDirty && !isSaving) {
          onSave();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDirty, isSaving, onSave]);

  if (!isDirty && !isSaving) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4">
      <div className="bg-slate-900 text-white rounded-lg shadow-xl border border-slate-700/80 p-3 sm:p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-slate-100 truncate">
              Ada perubahan belum disimpan
            </p>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Tekan <kbd className="px-1.5 py-0.5 text-[10px] bg-slate-800 border border-slate-700 rounded text-slate-300">Ctrl+S</kbd> untuk simpan cepat
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={onDiscard}
            disabled={isSaving}
            className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md disabled:opacity-50"
          >
            {discardLabel}
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-md shadow-sm flex items-center gap-1.5 disabled:opacity-50"
          >
            {isSaving ? (
              <span>Menyimpan...</span>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>{saveLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
