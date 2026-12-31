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
import {
  NavCardItem,
  NavGroupItem,
  buildDefaultNavigation,
} from '@/context/ContentContext';
import { saveLiveSection } from '@/lib/supabase';
import { isValidCmsHref } from '@/lib/routes';
import { moveArrayItem, withSequentialOrder } from '@/lib/utils';

interface NavigationSectionProps {
  initialData: NavGroupItem[] | undefined;
  version: number;
  onSaved: (newVersion: number, updatedData?: NavGroupItem[]) => void;
  showToast: (msg: string, onUndo?: () => void, type?: 'success' | 'error' | 'info') => void;
}

export function NavigationSection({
  initialData,
  version,
  onSaved,
  showToast,
}: NavigationSectionProps) {
  const defaultNav = buildDefaultNavigation();
  const initialList =
    Array.isArray(initialData) && initialData.length > 0 ? initialData : defaultNav;

  const [groups, setGroups] = useState<NavGroupItem[]>(initialList);
  const [savedSnapshot, setSavedSnapshot] = useState<NavGroupItem[]>(initialList);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [conflictModal, setConflictModal] = useState<string | null>(null);

  useEffect(() => {
    const next =
      Array.isArray(initialData) && initialData.length > 0
        ? initialData
        : buildDefaultNavigation();
    setGroups(next);
    setSavedSnapshot(next);
    setIsDirty(false);
    setValidationError(null);
  }, [initialData]);

  const applyChange = (next: NavGroupItem[]) => {
    const ordered = withSequentialOrder(
      next.map((g) => ({
        ...g,
        items: withSequentialOrder(g.items || []),
      }))
    );
    setGroups(ordered);
    setIsDirty(JSON.stringify(ordered) !== JSON.stringify(savedSnapshot));
    setValidationError(null);
  };

  const updateGroup = (groupIndex: number, patch: Partial<NavGroupItem>) => {
    const next = [...groups];
    next[groupIndex] = { ...next[groupIndex], ...patch };
    applyChange(next);
  };

  const handleMoveGroup = (groupIndex: number, delta: -1 | 1) => {
    applyChange(moveArrayItem(groups, groupIndex, groupIndex + delta));
  };

  const handleAddGroup = () => {
    const newGroup: NavGroupItem = {
      id: `nav-${Date.now()}`,
      group: `group-${groups.length + 1}`,
      label: { id: 'Menu Baru', en: 'New Menu' },
      viewAllHref: '/services/',
      viewAllLabel: { id: 'Lihat semua', en: 'View all' },
      order: groups.length + 1,
      enabled: true,
      items: [],
    };
    applyChange([...groups, newGroup]);
  };

  const handleRemoveGroup = (groupIndex: number) => {
    applyChange(groups.filter((_, i) => i !== groupIndex));
  };

  const handleAddItem = (groupIndex: number) => {
    const current = groups[groupIndex].items || [];
    const newItem: NavCardItem = {
      id: `nav-item-${Date.now()}`,
      icon: 'globe',
      title: { id: 'Tautan Kartu Baru', en: 'New Menu Card' },
      description: {
        id: 'Keterangan singkat satu baris maksimal 90 karakter.',
        en: 'Concise one-line description up to 90 characters.',
      },
      href: '/services/',
      order: current.length + 1,
      enabled: true,
    };
    updateGroup(groupIndex, { items: [...current, newItem] });
  };

  const handleUpdateItem = (
    groupIndex: number,
    itemIndex: number,
    patch: Partial<NavCardItem>
  ) => {
    const items = [...(groups[groupIndex].items || [])];
    items[itemIndex] = { ...items[itemIndex], ...patch };
    updateGroup(groupIndex, { items });
  };

  const handleRemoveItem = (groupIndex: number, itemIndex: number) => {
    const items = (groups[groupIndex].items || []).filter((_, i) => i !== itemIndex);
    updateGroup(groupIndex, { items });
  };

  const handleMoveItem = (groupIndex: number, itemIndex: number, delta: -1 | 1) => {
    const items = moveArrayItem(
      groups[groupIndex].items || [],
      itemIndex,
      itemIndex + delta
    );
    updateGroup(groupIndex, { items });
  };

  const handleResetDefaults = () => {
    applyChange(buildDefaultNavigation());
  };

  const handleDiscard = () => {
    setGroups(savedSnapshot);
    setIsDirty(false);
    setValidationError(null);
  };

  const validate = (list: NavGroupItem[]): string | null => {
    for (let g = 0; g < list.length; g++) {
      const grp = list[g];
      if (!grp.label?.id?.trim() && !grp.label?.en?.trim()) {
        return `Menu #${g + 1}: label menu utama tidak boleh kosong.`;
      }
      if ((grp.label?.id?.length || 0) > 32 || (grp.label?.en?.length || 0) > 32) {
        return `Menu #${g + 1}: label menu maksimal 32 karakter (disarankan maks. 2 kata).`;
      }
      if (!isValidCmsHref(grp.viewAllHref)) {
        return `Menu #${g + 1}: tautan "Lihat semua" tidak valid (${grp.viewAllHref || 'kosong'}).`;
      }

      const items = grp.items || [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.title?.id?.trim() && !it.title?.en?.trim()) {
          return `Menu #${g + 1}, Kartu #${i + 1}: judul kartu tidak boleh kosong.`;
        }
        if ((it.title?.id?.length || 0) > 40 || (it.title?.en?.length || 0) > 40) {
          return `Menu #${g + 1}, Kartu #${i + 1}: judul kartu maksimal 40 karakter.`;
        }
        if ((it.description?.id?.length || 0) > 90 || (it.description?.en?.length || 0) > 90) {
          return `Menu #${g + 1}, Kartu #${i + 1}: deskripsi kartu maksimal 90 karakter.`;
        }
        if (!isValidCmsHref(it.href)) {
          return `Menu #${g + 1}, Kartu #${i + 1}: tautan kartu tidak valid (${it.href || 'kosong'}).`;
        }
      }
    }
    return null;
  };

  const handleSave = async () => {
    const normalized = withSequentialOrder(
      groups.map((g) => ({
        ...g,
        items: withSequentialOrder(g.items || []),
      }))
    );
    const err = validate(normalized);
    if (err) {
      setValidationError(err);
      return;
    }

    setIsSaving(true);
    const previousSnapshot = [...savedSnapshot];

    const res = await saveLiveSection('navigation', normalized, version);
    setIsSaving(false);

    if (res.success) {
      setSavedSnapshot(normalized);
      setIsDirty(false);
      onSaved(res.version || version + 1, normalized);

      showToast('Menu Navigasi tersimpan dan langsung tayang.', async () => {
        await saveLiveSection('navigation', previousSnapshot);
        setGroups(previousSnapshot);
        setSavedSnapshot(previousSnapshot);
        setIsDirty(false);
      });
    } else if (res.conflict) {
      setConflictModal(res.error || 'Terjadi konflik versi di server.');
    } else {
      alert(res.error || 'Gagal menyimpan seksi Menu Navigasi.');
    }
  };

  return (
    <div className="space-y-6">
      <FormSection
        title="Struktur Menu & Panel Kartu Header"
        description="Kelola item menu utama beserta kartu dropdown (maks. 40 karakter untuk judul kartu dan 90 karakter untuk deskripsi)."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-md"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Default Rute</span>
            </button>
            <button
              type="button"
              onClick={handleAddGroup}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Menu Utama</span>
            </button>
          </div>
        }
      >
        {validationError && (
          <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {validationError}
          </div>
        )}

        <div className="space-y-6">
          {groups.map((grp, gIdx) => (
            <div
              key={grp.id || gIdx}
              className={`p-4 sm:p-5 border rounded-lg space-y-4 ${
                grp.enabled ? 'bg-slate-50 border-slate-200' : 'bg-slate-100/70 border-slate-200 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-800">
                    Menu #{gIdx + 1}: {grp.label?.id || grp.group}
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={grp.enabled !== false}
                      onChange={(e) => updateGroup(gIdx, { enabled: e.target.checked })}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    <span>Aktif</span>
                  </label>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveGroup(gIdx, -1)}
                    disabled={gIdx === 0}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white border border-slate-200 rounded disabled:opacity-40"
                    title="Geser menu ke atas"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveGroup(gIdx, 1)}
                    disabled={gIdx === groups.length - 1}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white border border-slate-200 rounded disabled:opacity-40"
                    title="Geser menu ke bawah"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveGroup(gIdx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white border border-slate-200 rounded"
                    title="Hapus menu"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <BilingualField
                  label="Label Menu Utama (maks. 2 kata)"
                  value={grp.label || { id: '', en: '' }}
                  onChange={(val) => updateGroup(gIdx, { label: val })}
                  maxLength={32}
                  required
                />
                <HrefField
                  label='Tautan "Lihat semua" di bawah panel'
                  value={grp.viewAllHref}
                  onChange={(val) => updateGroup(gIdx, { viewAllHref: val })}
                />
              </div>

              <BilingualField
                label='Teks Tautan "Lihat semua" (Opsional)'
                value={grp.viewAllLabel || { id: 'Lihat semua', en: 'View all' }}
                onChange={(val) => updateGroup(gIdx, { viewAllLabel: val })}
                maxLength={45}
              />

              {/* Nested Card Items */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Daftar Kartu dalam Panel ({(grp.items || []).length})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddItem(gIdx)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Kartu</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(grp.items || []).map((item, iIdx) => (
                    <div
                      key={item.id || iIdx}
                      className={`p-3.5 border rounded-md space-y-3 ${
                        item.enabled !== false
                          ? 'bg-white border-slate-200'
                          : 'bg-slate-100 border-slate-200 opacity-75'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold text-slate-700">
                            Kartu #{iIdx + 1}
                          </span>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.enabled !== false}
                              onChange={(e) =>
                                handleUpdateItem(gIdx, iIdx, { enabled: e.target.checked })
                              }
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                            />
                            <span>Aktif</span>
                          </label>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveItem(gIdx, iIdx, -1)}
                            disabled={iIdx === 0}
                            className="p-1 text-slate-500 hover:text-slate-800 border border-slate-200 rounded disabled:opacity-40"
                            title="Geser ke atas"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveItem(gIdx, iIdx, 1)}
                            disabled={iIdx === (grp.items || []).length - 1}
                            className="p-1 text-slate-500 hover:text-slate-800 border border-slate-200 rounded disabled:opacity-40"
                            title="Geser ke bawah"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(gIdx, iIdx)}
                            className="p-1 text-slate-400 hover:text-rose-600 border border-slate-200 rounded"
                            title="Hapus kartu"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <IconPicker
                          label="Ikon Kartu"
                          value={item.icon}
                          onChange={(val) => handleUpdateItem(gIdx, iIdx, { icon: val })}
                        />
                        <HrefField
                          label="Tautan Kartu"
                          value={item.href}
                          onChange={(val) => handleUpdateItem(gIdx, iIdx, { href: val })}
                        />
                      </div>

                      <BilingualField
                        label="Judul Kartu (maks. 40 karakter)"
                        value={item.title || { id: '', en: '' }}
                        onChange={(val) => handleUpdateItem(gIdx, iIdx, { title: val })}
                        maxLength={40}
                        required
                      />

                      <BilingualField
                        label="Deskripsi Satu Baris (maks. 90 karakter)"
                        value={item.description || { id: '', en: '' }}
                        onChange={(val) => handleUpdateItem(gIdx, iIdx, { description: val })}
                        maxLength={90}
                        required
                      />
                    </div>
                  ))}
                </div>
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
