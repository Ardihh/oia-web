import React, { useState, useEffect } from 'react';
import {
  FormSection,
  BilingualField,
  ImageField,
  VideoField,
  Select,
  SaveBar,
  ConfirmDialog,
} from '../ui';
import { HeroMedia } from '@/components/sections/HeroMedia';
import {
  HeroFocusX,
  HeroFocusY,
  HeroMediaType,
  HeroScrimStrength,
} from '@/lib/defaultContent';
import { mediaUrl, saveLiveSection } from '@/lib/supabase';

interface HeroSectionProps {
  initialData: any;
  version: number;
  onSaved: (newVersion: number, updatedData?: any) => void;
  showToast: (msg: string, onUndo?: () => void, type?: 'success' | 'error' | 'info') => void;
}

const MAX_SUBTITLE_LENGTH = 160;

export function HeroSection({
  initialData,
  version,
  onSaved,
  showToast,
}: HeroSectionProps) {
  const [data, setData] = useState(initialData || {});
  const [savedSnapshot, setSavedSnapshot] = useState(initialData || {});
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [conflictModal, setConflictModal] = useState<string | null>(null);
  const [previewLang, setPreviewLang] = useState<'id' | 'en'>('id');

  useEffect(() => {
    setData(initialData || {});
    setSavedSnapshot(initialData || {});
    setIsDirty(false);
    setSaveError(null);
    setValidationError(null);
  }, [initialData]);

  const handleChange = (field: string, val: any) => {
    const updated = { ...data, [field]: val };
    setData(updated);
    setValidationError(null);
    setSaveError(null);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(savedSnapshot));
  };

  const handleFocusChange = (axis: 'x' | 'y', value: HeroFocusX | HeroFocusY) => {
    const currentFocus = data.focus || { x: 'center', y: 'center' };
    handleChange('focus', {
      ...currentFocus,
      [axis]: value,
    });
  };

  const handleDiscard = () => {
    setData(savedSnapshot);
    setIsDirty(false);
    setValidationError(null);
    setSaveError(null);
  };

  const validateHero = (candidate: any): string | null => {
    const subIdLen = (candidate?.subtitle?.id || '').length;
    const subEnLen = (candidate?.subtitle?.en || '').length;
    if (subIdLen > MAX_SUBTITLE_LENGTH || subEnLen > MAX_SUBTITLE_LENGTH) {
      return `Subtitle hero maksimal ${MAX_SUBTITLE_LENGTH} karakter per bahasa (ID: ${subIdLen}, EN: ${subEnLen}).`;
    }
    if (candidate?.mediaType === 'video' && !(candidate?.bgImage || '').trim()) {
      return 'Foto poster wajib diisi ketika jenis media Video dipilih.';
    }
    if (
      !candidate?.isDecorative &&
      !(candidate?.bgImageAlt?.id || '').trim() &&
      !(candidate?.bgImageAlt?.en || '').trim()
    ) {
      return 'Isi teks alternatif gambar (alt text) atau aktifkan opsi "Gambar dekoratif".';
    }
    return null;
  };

  const handleSave = async () => {
    const err = validateHero(data);
    if (err) {
      setValidationError(err);
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    const previousSnapshot = { ...savedSnapshot };

    const res = await saveLiveSection('hero', data, version);
    setIsSaving(false);

    if (res.success) {
      setSavedSnapshot(data);
      setIsDirty(false);
      onSaved(res.version || version + 1, data);

      showToast('Seksi Hero tersimpan dan langsung tayang di website.', async () => {
        await saveLiveSection('hero', previousSnapshot);
        setData(previousSnapshot);
        setSavedSnapshot(previousSnapshot);
        setIsDirty(false);
      });
    } else if (res.conflict) {
      const msg = res.error || 'Terjadi konflik versi di server.';
      setSaveError(msg);
      setConflictModal(msg);
    } else {
      const msg = res.error || 'Gagal menyimpan seksi hero.';
      setSaveError(msg);
      showToast(msg, undefined, 'error');
    }
  };

  const mediaType: HeroMediaType = data.mediaType === 'video' ? 'video' : 'image';
  const scrim: HeroScrimStrength =
    data.scrim === 'soft' || data.scrim === 'strong' ? data.scrim : 'medium';
  const focusX: HeroFocusX =
    data.focus?.x === 'left' || data.focus?.x === 'right' ? data.focus.x : 'center';
  const focusY: HeroFocusY =
    data.focus?.y === 'top' || data.focus?.y === 'bottom' ? data.focus.y : 'center';
  const isDecorative = Boolean(data.isDecorative);

  const previewBadge = (data.badge?.[previewLang] || '').trim();
  const previewTitlePrefix = data.titlePrefix?.[previewLang] || 'Membuka Peluang Dunia dari';
  const previewTitleHighlight = data.titleHighlight?.[previewLang] || 'Lombok untuk Masa Depan';
  const previewSubtitle = data.subtitle?.[previewLang] || '';
  const previewCta1 =
    data.ctaStudy?.[previewLang] || data.ctaPrimary?.[previewLang] || 'Kuliah di UNRAM';
  const previewCta2 =
    data.ctaPartner?.[previewLang] || data.ctaSecondary?.[previewLang] || 'Kemitraan Institusi';
  const previewImageSrc = mediaUrl(data.bgImage || '/images/hero-campus.jpg') || '/images/hero-campus.jpg';
  const previewImageAlt =
    data.bgImageAlt?.[previewLang] || 'Universitas Mataram Hero Preview';

  return (
    <div className="space-y-6">
      {validationError && (
        <div className="p-3.5 rounded-md bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
          {validationError}
        </div>
      )}

      <FormSection
        title="Pengaturan Teks & Judul Hero"
        description="Eyebrow opsional, judul utama serif (maks. 3 baris), dan deskripsi singkat (maks. 160 karakter tanpa pemotongan elipsis)."
      >
        <BilingualField
          label="Eyebrow Atas (Opsional)"
          value={data.badge || { id: '', en: '' }}
          onChange={(val) => handleChange('badge', val)}
          placeholderId="KANTOR URUSAN INTERNASIONAL"
          placeholderEn="OFFICE OF INTERNATIONAL AFFAIRS"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BilingualField
            label="Awalan Judul (Prefix)"
            value={data.titlePrefix || { id: '', en: '' }}
            onChange={(val) => handleChange('titlePrefix', val)}
            placeholderId="Membuka Peluang Dunia dari"
            placeholderEn="Unlocking Global Horizons from"
          />

          <BilingualField
            label="Sorotan Judul (Highlight Emas)"
            value={data.titleHighlight || { id: '', en: '' }}
            onChange={(val) => handleChange('titleHighlight', val)}
            placeholderId="Lombok untuk Masa Depan Global"
            placeholderEn="Lombok for an Interconnected Future"
          />
        </div>

        <BilingualField
          label="Deskripsi / Subtitle Hero"
          value={data.subtitle || { id: '', en: '' }}
          onChange={(val) => handleChange('subtitle', val)}
          multiline
          rows={3}
          maxLength={MAX_SUBTITLE_LENGTH}
          placeholderId="Ringkasan maksimal 160 karakter untuk 2 baris di layar desktop..."
          placeholderEn="Concise intro under 160 characters fitting two lines on desktop..."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BilingualField
            label="Tombol Utama (CTA 1 Emas)"
            value={data.ctaStudy || data.ctaPrimary || { id: '', en: '' }}
            onChange={(val) => handleChange('ctaStudy', val)}
            placeholderId="Kuliah di UNRAM"
            placeholderEn="Study at UNRAM"
          />

          <BilingualField
            label="Tombol Kedua (CTA 2 Outline Putih)"
            value={data.ctaPartner || data.ctaSecondary || { id: '', en: '' }}
            onChange={(val) => handleChange('ctaPartner', val)}
            placeholderId="Kemitraan Institusi"
            placeholderEn="Partner With Us"
          />
        </div>
      </FormSection>

      <FormSection
        title="Media Latar, Scrim & Titik Fokus Hero"
        description="Pilih latar foto atau video ambient (dengan poster foto wajib), kekuatan lapisan kontras biru navy UNRAM, dan posisi fokus."
      >
        {/* Media Type Selector */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-700 tracking-wide">
            Jenis Media Latar Hero
          </span>
          <div role="radiogroup" aria-label="Jenis media hero" className="inline-flex rounded-md border border-slate-300 bg-white overflow-hidden">
            <button
              type="button"
              role="radio"
              aria-checked={mediaType === 'image'}
              onClick={() => handleChange('mediaType', 'image')}
              className={`min-h-[44px] px-5 text-xs font-semibold ${
                mediaType === 'image'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Foto (Default)
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={mediaType === 'video'}
              onClick={() => handleChange('mediaType', 'video')}
              className={`min-h-[44px] px-5 text-xs font-semibold border-l border-slate-300 ${
                mediaType === 'video'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Video (Opsional)
            </button>
          </div>
        </div>

        {/* Video Uploader when Video mode selected */}
        {mediaType === 'video' && (
          <VideoField
            label="Berkas Video Latar Hero (MP4 H.264 / WebM)"
            value={data.videoUrl || ''}
            onChange={(url) => handleChange('videoUrl', url)}
            hint="Diputar otomatis tanpa suara hanya di layar >=768px setelah halaman termuat penuh (dan tidak aktif saat penghemat data atau prefers-reduced-motion aktif)."
          />
        )}

        {/* Required Poster / Default Photo */}
        <ImageField
          label={
            mediaType === 'video'
              ? 'Foto Poster Video & Cadangan Mobile (Wajib)'
              : 'Foto Banner Hero'
          }
          value={data.bgImage || ''}
          onChange={(url) => handleChange('bgImage', url)}
          required={mediaType === 'video'}
          aspectRatio="wide"
          hint={
            mediaType === 'video'
              ? 'Wajib diisi sebagai gambar LCP cepat dan tampilan pengganti pada ponsel.'
              : 'Gunakan gambar lanskap resolusi tinggi (min. 1600x900px).'
          }
        />

        {/* Alt Text + Decorative Switch */}
        <div className="space-y-3 pt-1">
          <label className="inline-flex items-center gap-2.5 min-h-[44px] text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isDecorative}
              onChange={(e) => handleChange('isDecorative', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>Gambar bersifat dekoratif (kosongkan atribut alt=&quot;&quot; untuk pembaca layar)</span>
          </label>

          {!isDecorative && (
            <BilingualField
              label="Teks Alternatif Gambar (Alt Text)"
              value={data.bgImageAlt || { id: '', en: '' }}
              onChange={(val) => handleChange('bgImageAlt', val)}
              required={!isDecorative}
              placeholderId="Gedung Rektorat dan Kantor Urusan Internasional Universitas Mataram"
              placeholderEn="Universitas Mataram Rectorate and Office of International Affairs Campus"
              hint="Mendeskripsikan foto untuk pembaca layar dan SEO."
            />
          )}
        </div>

        {/* Scrim Strength & Focal Point Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-1.5">
            <label htmlFor="hero-scrim-select" className="block text-xs font-medium text-slate-700">
              Lapisan Kontras Navy (Scrim)
            </label>
            <Select
              id="hero-scrim-select"
              value={scrim}
              onChange={(e) => handleChange('scrim', e.target.value as HeroScrimStrength)}
            >
              <option value="soft">Ringan (Foto Gelap)</option>
              <option value="medium">Sedang (Standar AA)</option>
              <option value="strong">Kuat (Foto Terang)</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="hero-focus-x" className="block text-xs font-medium text-slate-700">
              Titik Fokus Horizontal
            </label>
            <Select
              id="hero-focus-x"
              value={focusX}
              onChange={(e) => handleFocusChange('x', e.target.value as HeroFocusX)}
            >
              <option value="left">Kiri (Left)</option>
              <option value="center">Tengah (Center)</option>
              <option value="right">Kanan (Right)</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="hero-focus-y" className="block text-xs font-medium text-slate-700">
              Titik Fokus Vertikal
            </label>
            <Select
              id="hero-focus-y"
              value={focusY}
              onChange={(e) => handleFocusChange('y', e.target.value as HeroFocusY)}
            >
              <option value="top">Atas (Top)</option>
              <option value="center">Tengah (Center)</option>
              <option value="bottom">Bawah (Bottom)</option>
            </Select>
          </div>
        </div>
      </FormSection>

      {/* Static Legibility Preview Using Shared HeroMedia Component */}
      <FormSection
        title="Pratinjau Keterbacaan & Kontras Hero (Statis)"
        description="Gunakan pratinjau ini untuk menilai keterbacaan teks putih di atas foto/poster dan posisi fokus sebelum menyimpan."
        action={
          <div className="inline-flex rounded border border-slate-300 overflow-hidden text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setPreviewLang('id')}
              className={`px-3 py-1.5 ${previewLang === 'id' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'}`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setPreviewLang('en')}
              className={`px-3 py-1.5 border-l border-slate-300 ${previewLang === 'en' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'}`}
            >
              EN
            </button>
          </div>
        }
      >
        <div className="relative w-full min-h-[300px] sm:min-h-[340px] rounded-md border border-slate-200 overflow-hidden bg-unram-950 flex items-center">
          <HeroMedia
            mediaType={mediaType}
            imageSrc={previewImageSrc}
            imageAlt={previewImageAlt}
            isDecorative={isDecorative}
            scrim={scrim}
            focus={{ x: focusX, y: focusY }}
            previewOnly={true}
          />
          <div className="relative z-10 p-6 sm:p-8 max-w-xl space-y-3 text-left">
            {previewBadge && (
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-blue-200">
                {previewBadge}
              </p>
            )}
            <p className="font-serif text-2xl sm:text-3xl font-normal text-white leading-tight">
              {previewTitlePrefix}{' '}
              <em className="italic font-serif font-normal text-accent">{previewTitleHighlight}</em>
            </p>
            {previewSubtitle && (
              <p className="text-sm text-white/95 leading-relaxed">{previewSubtitle}</p>
            )}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <span className="inline-flex items-center px-4 py-2 rounded-[6px] bg-accent text-ink text-xs font-semibold">
                {previewCta1}
              </span>
              <span className="inline-flex items-center px-4 py-2 rounded-[6px] border border-white text-white text-xs font-semibold">
                {previewCta2}
              </span>
            </div>
          </div>
        </div>
      </FormSection>

      <SaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        error={saveError}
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
