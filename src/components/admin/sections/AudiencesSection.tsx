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
  AudienceCardItem,
  AudienceItem,
  FaqItem,
  defaultAudiences,
} from '@/context/ContentContext';
import { saveLiveSection } from '@/lib/supabase';
import { isValidCmsHref } from '@/lib/routes';
import { moveArrayItem, withSequentialOrder } from '@/lib/utils';

interface AudiencesSectionProps {
  initialData: AudienceItem[] | undefined;
  faqItems?: FaqItem[];
  version: number;
  onSaved: (newVersion: number, updatedData?: AudienceItem[]) => void;
  showToast: (msg: string, onUndo?: () => void, type?: 'success' | 'error' | 'info') => void;
}

export function AudiencesSection({
  initialData,
  faqItems = [],
  version,
  onSaved,
  showToast,
}: AudiencesSectionProps) {
  const initialList =
    Array.isArray(initialData) && initialData.length > 0 ? initialData : defaultAudiences;

  const [audiences, setAudiences] = useState<AudienceItem[]>(initialList);
  const [savedSnapshot, setSavedSnapshot] = useState<AudienceItem[]>(initialList);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [conflictModal, setConflictModal] = useState<string | null>(null);

  useEffect(() => {
    const next =
      Array.isArray(initialData) && initialData.length > 0 ? initialData : defaultAudiences;
    setAudiences(next);
    setSavedSnapshot(next);
    setIsDirty(false);
    setValidationError(null);
  }, [initialData]);

  const applyChange = (next: AudienceItem[]) => {
    const ordered = withSequentialOrder(next);
    setAudiences(ordered);
    setIsDirty(JSON.stringify(ordered) !== JSON.stringify(savedSnapshot));
    setValidationError(null);
  };

  const updateAudience = (index: number, patch: Partial<AudienceItem>) => {
    const next = [...audiences];
    next[index] = { ...next[index], ...patch };
    applyChange(next);
  };

  const handleMoveAudience = (index: number, delta: -1 | 1) => {
    applyChange(moveArrayItem(audiences, index, index + delta));
  };

  const handleAddCard = (audIndex: number) => {
    const currentCards = audiences[audIndex].cards || [];
    const newCard: AudienceCardItem = {
      id: `card-${Date.now()}`,
      icon: 'file-text',
      title: { id: 'Kartu Jalur Baru', en: 'New Pathway Card' },
      desc: { id: 'Ringkasan singkat satu baris untuk kartu ini.', en: 'Concise one-line summary.' },
      href: '/services/',
    };
    updateAudience(audIndex, { cards: [...currentCards, newCard] });
  };

  const handleUpdateCard = (
    audIndex: number,
    cardIndex: number,
    patch: Partial<AudienceCardItem>
  ) => {
    const cards = [...(audiences[audIndex].cards || [])];
    cards[cardIndex] = { ...cards[cardIndex], ...patch };
    updateAudience(audIndex, { cards });
  };

  const handleRemoveCard = (audIndex: number, cardIndex: number) => {
    const cards = (audiences[audIndex].cards || []).filter((_, i) => i !== cardIndex);
    updateAudience(audIndex, { cards });
  };

  const handleMoveCard = (audIndex: number, cardIndex: number, delta: -1 | 1) => {
    const cards = moveArrayItem(audiences[audIndex].cards || [], cardIndex, cardIndex + delta);
    updateAudience(audIndex, { cards });
  };

  const handleToggleFaq = (audIndex: number, faqId: string) => {
    const existing = audiences[audIndex].relatedFaqIds || [];
    const nextIds = existing.includes(faqId)
      ? existing.filter((id) => id !== faqId)
      : [...existing, faqId];
    updateAudience(audIndex, { relatedFaqIds: nextIds });
  };

  const handleResetDefaults = () => {
    applyChange(defaultAudiences);
  };

  const handleDiscard = () => {
    setAudiences(savedSnapshot);
    setIsDirty(false);
    setValidationError(null);
  };

  const validate = (list: AudienceItem[]): string | null => {
    const activeSlugs = list.map((a) => a.slug.trim()).filter(Boolean);

    for (let i = 0; i < list.length; i++) {
      const aud = list[i];
      const num = i + 1;
      const slug = aud.slug?.trim() || '';
      if (!/^[a-z0-9-]+$/.test(slug)) {
        return `Jalur #${num}: slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).`;
      }
      if (!aud.title?.id?.trim() && !aud.title?.en?.trim()) {
        return `Jalur #${num}: judul tidak boleh kosong.`;
      }
      if ((aud.intro?.id?.length || 0) > 100 || (aud.intro?.en?.length || 0) > 100) {
        return `Jalur #${num}: deskripsi satu baris maksimal 100 karakter.`;
      }

      const cards = aud.cards || [];
      for (let c = 0; c < cards.length; c++) {
        const card = cards[c];
        if (!card.title?.id?.trim() && !card.title?.en?.trim()) {
          return `Jalur #${num}, Kartu #${c + 1}: judul kartu tidak boleh kosong.`;
        }
        if ((card.title?.id?.length || 0) > 60 || (card.title?.en?.length || 0) > 60) {
          return `Jalur #${num}, Kartu #${c + 1}: judul kartu maksimal 60 karakter.`;
        }
        if ((card.desc?.id?.length || 0) > 100 || (card.desc?.en?.length || 0) > 100) {
          return `Jalur #${num}, Kartu #${c + 1}: deskripsi kartu maksimal 100 karakter.`;
        }
        if (!isValidCmsHref(card.href, activeSlugs)) {
          return `Jalur #${num}, Kartu #${c + 1}: tautan tidak valid (${card.href || 'kosong'}).`;
        }
      }
    }
    return null;
  };

  const handleSave = async () => {
    const normalized = withSequentialOrder(audiences);
    const err = validate(normalized);
    if (err) {
      setValidationError(err);
      return;
    }

    setIsSaving(true);
    const previousSnapshot = [...savedSnapshot];

    const res = await saveLiveSection('audiences', normalized, version);
    setIsSaving(false);

    if (res.success) {
      setSavedSnapshot(normalized);
      setIsDirty(false);
      onSaved(res.version || version + 1, normalized);

      showToast('Jalur Pengguna tersimpan dan langsung tayang.', async () => {
        await saveLiveSection('audiences', previousSnapshot);
        setAudiences(previousSnapshot);
        setSavedSnapshot(previousSnapshot);
        setIsDirty(false);
      });
    } else if (res.conflict) {
      setConflictModal(res.error || 'Terjadi konflik versi di server.');
    } else {
      alert(res.error || 'Gagal menyimpan seksi Jalur Pengguna.');
    }
  };

  const activeSlugs = audiences.map((a) => a.slug.trim()).filter(Boolean);

  return (
    <div className="space-y-6">
      <FormSection
        title="Pengaturan Jalur Pengguna (/for/[slug]/)"
        description="Kelola 4 kartu jalur pengguna di beranda ('Pilih jalur Anda') beserta halaman khusus tiap jalur (/for/international-students/, /for/unram-students/, /for/scholars/, /for/partners/)."
        action={
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Kembalikan Default</span>
          </button>
        }
      >
        {validationError && (
          <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {validationError}
          </div>
        )}

        <div className="space-y-6">
          {audiences.map((aud, aIdx) => (
            <div
              key={aud.id || aIdx}
              className="p-4 sm:p-5 border border-slate-200 rounded-lg bg-slate-50 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-800">
                    Jalur #{aIdx + 1}: /for/{aud.slug}/
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={aud.enabled !== false}
                      onChange={(e) => updateAudience(aIdx, { enabled: e.target.checked })}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    <span>Aktif</span>
                  </label>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveAudience(aIdx, -1)}
                    disabled={aIdx === 0}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white border border-slate-200 rounded disabled:opacity-40"
                    title="Geser jalur ke atas"
                    aria-label={`Geser jalur ${aIdx + 1} ke atas`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveAudience(aIdx, 1)}
                    disabled={aIdx === audiences.length - 1}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white border border-slate-200 rounded disabled:opacity-40"
                    title="Geser jalur ke bawah"
                    aria-label={`Geser jalur ${aIdx + 1} ke bawah`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Slug URL
                  </label>
                  <input
                    type="text"
                    value={aud.slug}
                    onChange={(e) =>
                      updateAudience(aIdx, {
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                      })
                    }
                    className="w-full h-10 px-3 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                  />
                </div>
                <IconPicker
                  label="Ikon Jalur"
                  value={aud.icon}
                  onChange={(val) => updateAudience(aIdx, { icon: val })}
                />
              </div>

              <BilingualField
                label="Judul Jalur"
                value={aud.title || { id: '', en: '' }}
                onChange={(val) => updateAudience(aIdx, { title: val })}
                maxLength={50}
                required
              />

              <BilingualField
                label="Ringkasan Satu Baris (Tampil di Kartu Beranda & Header Halaman)"
                value={aud.intro || { id: '', en: '' }}
                onChange={(val) => updateAudience(aIdx, { intro: val })}
                maxLength={100}
                hint="Maksimal 100 karakter agar tetap rapi."
                required
              />

              {/* Related FAQ Selector */}
              {faqItems.length > 0 && (
                <div className="p-3 bg-white border border-slate-200 rounded-md space-y-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Cuplikan FAQ Terkait (pilih hingga 3 pertanyaan untuk ditampilkan di halaman jalur ini)
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {faqItems.map((faq) => {
                      const checked = (aud.relatedFaqIds || []).includes(faq.id);
                      return (
                        <label
                          key={faq.id}
                          className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleFaq(aIdx, faq.id)}
                            className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                          />
                          <span>{faq.q?.id || faq.q?.en || `FAQ #${faq.id}`}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Nested Cards */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Kartu &amp; Tautan Cepat dalam Jalur Ini ({(aud.cards || []).length})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddCard(aIdx)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Kartu</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(aud.cards || []).map((card, cIdx) => (
                    <div
                      key={card.id || cIdx}
                      className="p-3.5 bg-white border border-slate-200 rounded-md space-y-3"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-xs font-semibold text-slate-700">
                          Kartu #{cIdx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveCard(aIdx, cIdx, -1)}
                            disabled={cIdx === 0}
                            className="p-1 text-slate-500 hover:text-slate-800 border border-slate-200 rounded disabled:opacity-40"
                            title="Geser ke atas"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveCard(aIdx, cIdx, 1)}
                            disabled={cIdx === (aud.cards || []).length - 1}
                            className="p-1 text-slate-500 hover:text-slate-800 border border-slate-200 rounded disabled:opacity-40"
                            title="Geser ke bawah"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveCard(aIdx, cIdx)}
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
                          value={card.icon || 'file-text'}
                          onChange={(val) => handleUpdateCard(aIdx, cIdx, { icon: val })}
                        />
                        <HrefField
                          label="Tautan Kartu"
                          value={card.href}
                          extraAudienceSlugs={activeSlugs}
                          onChange={(val) => handleUpdateCard(aIdx, cIdx, { href: val })}
                        />
                      </div>

                      <BilingualField
                        label="Judul Kartu"
                        value={card.title || { id: '', en: '' }}
                        onChange={(val) => handleUpdateCard(aIdx, cIdx, { title: val })}
                        maxLength={60}
                        required
                      />

                      <BilingualField
                        label="Deskripsi Singkat (1 baris)"
                        value={card.desc || { id: '', en: '' }}
                        onChange={(val) => handleUpdateCard(aIdx, cIdx, { desc: val })}
                        maxLength={100}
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
