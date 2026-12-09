import React, { useState, useEffect } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  BilingualField,
  ConfirmDialog,
  FormSection,
  HrefField,
  IconPicker,
  SaveBar,
} from '../ui';
import { QuickLinkItem, defaultQuickLinks } from '@/context/ContentContext';
import { saveLiveSection } from '@/lib/supabase';
import { isValidCmsHref } from '@/lib/routes';
import { moveArrayItem, withSequentialOrder } from '@/lib/utils';

interface QuickLinksSectionProps {
  initialData: QuickLinkItem[] | undefined;
  version: number;
  onSaved: (newVersion: number, updatedData?: QuickLinkItem[]) => void;
  showToast: (msg: string, onUndo?: () => void, type?: 'success' | 'error' | 'info') => void;
}

export function QuickLinksSection({
  initialData,
  version,
  onSaved,
  showToast,
}: QuickLinksSectionProps) {
  const initialList =
    Array.isArray(initialData) && initialData.length > 0 ? initialData : defaultQuickLinks;

  const [items, setItems] = useState<QuickLinkItem[]>(initialList);
  const [savedSnapshot, setSavedSnapshot] = useState<QuickLinkItem[]>(initialList);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [conflictModal, setConflictModal] = useState<string | null>(null);

  useEffect(() => {
    const next =
      Array.isArray(initialData) && initialData.length > 0 ? initialData : defaultQuickLinks;
    setItems(next);
    setSavedSnapshot(next);
    setIsDirty(false);
    setValidationError(null);
  }, [initialData]);

  const applyChange = (next: QuickLinkItem[]) => {
    const ordered = withSequentialOrder(next);
    setItems(ordered);
    setIsDirty(JSON.stringify(ordered) !== JSON.stringify(savedSnapshot));
    setValidationError(null);
  };

  const handleFieldChange = (index: number, key: keyof QuickLinkItem, val: any) => {
    const next = [...items];
    next[index] = { ...next[index], [key]: val };
    applyChange(next);
  };

  const handleAdd = () => {
    if (items.length >= 8) {
      setValidationError('Maksimal 8 ubin akses cepat yang dapat ditambahkan.');
      return;
    }
    const newItem: QuickLinkItem = {
      id: `ql-${Date.now()}`,
      label: { id: 'Tautan Cepat', en: 'Quick Access' },
      hint: { id: 'Keterangan singkat', en: 'Short hint' },
      icon: 'compass',
      href: '/services/',
      order: items.length + 1,
      enabled: true,
    };
    applyChange([...items, newItem]);
  };

  const handleRemove = (index: number) => {
    if (items.length <= 4) {
      setValidationError('Minimal harus ada 4 ubin akses cepat pada beranda.');
      return;
    }
    applyChange(items.filter((_, i) => i !== index));
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    applyChange(moveArrayItem(items, index, index + delta));
  };

  const handleResetDefaults = () => {
    applyChange(defaultQuickLinks);
  };

  const handleDiscard = () => {
    setItems(savedSnapshot);
    setIsDirty(false);
    setValidationError(null);
  };

  const validate = (list: QuickLinkItem[]): string | null => {
    const enabledCount = list.filter((q) => q.enabled).length;
    if (enabledCount < 4 || enabledCount > 8) {
      return `Jumlah ubin aktif harus antara 4 hingga 8 (saat ini aktif: ${enabledCount}).`;
    }

    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      const num = i + 1;
      const idLabel = q.label?.id?.trim() || '';
      const enLabel = q.label?.en?.trim() || '';
      if (!idLabel && !enLabel) {
        return `Ubin #${num}: label tidak boleh kosong.`;
      }
      if (idLabel.length > 36 || enLabel.length > 36) {
        return `Ubin #${num}: label maksimal 36 karakter (2–3 kata ringkas).`;
      }
      if ((q.hint?.id?.length || 0) > 55 || (q.hint?.en?.length || 0) > 55) {
        return `Ubin #${num}: teks keterangan maksimal 55 karakter.`;
      }
      if (!isValidCmsHref(q.href)) {
        return `Ubin #${num}: tautan tujuan tidak valid atau kosong (${q.href || 'kosong'}).`;
      }
    }
    return null;
  };

  const handleSave = async () => {
    const normalized = withSequentialOrder(items);
    const err = validate(normalized);
    if (err) {
      setValidationError(err);
      return;
    }

    setIsSaving(true);
    const previousSnapshot = [...savedSnapshot];

    const res = await saveLiveSection('quickLinks', normalized, version);
    setIsSaving(false);

    if (res.success) {
      setSavedSnapshot(normalized);
      setIsDirty(false);
      onSaved(res.version || version + 1, normalized);

      showToast('Akses Cepat tersimpan dan langsung tayang.', async () => {
        await saveLiveSection('quickLinks', previousSnapshot);
        setItems(previousSnapshot);
        setSavedSnapshot(previousSnapshot);
        setIsDirty(false);
      });
    } else if (res.conflict) {
      setConflictModal(res.error || 'Terjadi konflik versi di server.');
    } else {
      alert(res.error || 'Gagal menyimpan seksi Akses Cepat.');
    }
  };

  const enabledCount = items.filter((q) => q.enabled).length;

  return (
    <div className="space-y-6">
      <FormSection
        title="Ubin Akses Cepat Beranda"
        description="Kelola 4 hingga 8 ubin tautan cepat tepat di bawah banner utama (6 kolom di desktop). Setiap ubin membutuhkan ikon, label singkat, dan URL valid."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-md"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Default</span>
            </button>
            <button
              type="button"
              onClick={handleAdd}
              disabled={items.length >= 8}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-xs disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Ubin ({items.length}/8)</span>
            </button>
          </div>
        }
      >
        <div className="flex items-center justify-between text-xs text-slate-500 pb-2">
          <span>
            Ubin aktif saat ini: <strong className="text-slate-800">{enabledCount}</strong> (disarankan 6 ubin)
          </span>
        </div>

        {validationError && (
          <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {validationError}
          </div>
        )}

        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={item.id || idx}
              className={`p-4 border rounded-lg space-y-3 ${
                item.enabled ? 'bg-slate-50 border-slate-200' : 'bg-slate-100/70 border-slate-200 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-700">Ubin #{idx + 1}</span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.enabled !== false}
                      onChange={(e) => handleFieldChange(idx, 'enabled', e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    <span>Tampilkan di situs</span>
                  </label>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white border border-slate-200 rounded disabled:opacity-40"
                    title="Geser ke atas"
                    aria-label={`Geser ubin ${idx + 1} ke atas`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === items.length - 1}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white border border-slate-200 rounded disabled:opacity-40"
                    title="Geser ke bawah"
                    aria-label={`Geser ubin ${idx + 1} ke bawah`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white border border-slate-200 rounded"
                    title="Hapus ubin"
                    aria-label={`Hapus ubin ${idx + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <IconPicker
                  label="Ikon Ubin (Lucide)"
                  value={item.icon}
                  onChange={(val) => handleFieldChange(idx, 'icon', val)}
                />
                <HrefField
                  label="Tautan Tujuan"
                  value={item.href}
                  onChange={(val) => handleFieldChange(idx, 'href', val)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <BilingualField
                  label="Label Singkat (2–3 kata)"
                  value={item.label || { id: '', en: '' }}
                  onChange={(val) => handleFieldChange(idx, 'label', val)}
                  maxLength={36}
                  required
                  placeholderId="Mahasiswa Internasional"
                  placeholderEn="International Students"
                />
                <BilingualField
                  label="Keterangan Kecil (Opsional)"
                  value={item.hint || { id: '', en: '' }}
                  onChange={(val) => handleFieldChange(idx, 'hint', val)}
                  maxLength={55}
                  placeholderId="Gelar, pertukaran, BIPA"
                  placeholderEn="Degree, exchange, BIPA"
                />
              </div>
            </div>
          ))}
        </div>
      </FormSection>

      <SaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={handleSave}
        onDiscard={handleDiscard}
      />

      <ConfirmDialog
        isOpen={Boolean(conflictModal)}
        title="Konflik Versi Server"
        message={conflictModal || ''}
        confirmLabel="Muat Ulang Halaman"
        onConfirm={() => window.location.reload()}
        onCancel={() => setConflictModal(null)}
      />
    </div>
  );
}
