import React, { useState, useRef } from 'react';
import { Upload, X, Film } from 'lucide-react';
import { uploadMedia, mediaUrl } from '@/lib/supabase';

const MAX_VIDEO_BYTES = 10 * 1024 * 1024; // 10 MB hard limit matching bucket policy

interface VideoFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
  required?: boolean;
  className?: string;
}

/**
 * Admin hero background video uploader accepting MP4 (H.264) and WebM up to 10 MB.
 * Validates MIME/extension and size client-side with preview, replace, and remove controls.
 */
export function VideoField({
  label,
  value,
  onChange,
  hint,
  required = false,
  className = '',
}: VideoFieldProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showManualUrl, setShowManualUrl] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayUrl = mediaUrl(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const isMp4OrWebm =
      (ext === 'mp4' || ext === 'webm') &&
      (!file.type || file.type === 'video/mp4' || file.type === 'video/webm');

    if (!isMp4OrWebm) {
      setUploadError('Format tidak didukung. Unggah hanya berkas MP4 (H.264) atau WebM.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      setUploadError(
        `Ukuran video ${(file.size / (1024 * 1024)).toFixed(1)} MB melebihi batas 10 MB. Kompres video terlebih dahulu (disarankan <= 8 MB).`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    try {
      const res = await uploadMedia(file, 'videos');
      if (res.success && res.publicUrl) {
        onChange(res.publicUrl);
      } else {
        setUploadError(res.error || 'Gagal mengunggah video.');
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Terjadi kesalahan saat mengunggah video.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="block text-xs font-medium text-slate-700 tracking-wide">
          {label}
          {required && <span className="ml-1 text-rose-500">*</span>}
        </label>
        <button
          type="button"
          onClick={() => setShowManualUrl(!showManualUrl)}
          className="text-[11px] text-slate-500 hover:text-slate-800"
        >
          {showManualUrl ? 'Mode Unggah Video' : 'Input URL Manual'}
        </button>
      </div>

      <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-md px-3 py-2">
        Spesifikasi rekomendasi: durasi 10–20 detik, resolusi 1280×720, codec H.264 (MP4) atau WebM,
        tanpa trek audio, ukuran maksimal 8 MB (batas keras bucket 10 MB).
      </p>

      {showManualUrl ? (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://.../hero.mp4"
            className="flex-1 h-10 px-3 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-blue-600"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-3 min-h-[44px] text-xs font-medium text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-md"
            >
              Hapus
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {value ? (
            <div className="space-y-2 max-w-md">
              <div className="relative aspect-[16/9] w-full rounded-md border border-slate-200 overflow-hidden bg-slate-950">
                <video
                  src={displayUrl}
                  controls
                  muted
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[44px] bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-md text-xs font-medium disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploading ? 'Mengunggah...' : 'Ganti Video'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChange('')}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[44px] bg-white hover:bg-rose-50 text-rose-600 border border-slate-300 rounded-md text-xs font-medium disabled:opacity-50"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Hapus Video</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full max-w-md py-6 px-4 border border-dashed border-slate-300 rounded-md bg-slate-50/70 hover:bg-slate-50 hover:border-blue-400 flex flex-col items-center justify-center gap-2 text-slate-500 disabled:opacity-50"
            >
              {isUploading ? (
                <span className="text-xs font-medium text-slate-600">
                  Mengunggah video ke Supabase Storage...
                </span>
              ) : (
                <>
                  <Film className="w-5 h-5 text-slate-400" />
                  <span className="text-xs font-medium text-slate-700">
                    Pilih berkas video MP4 / WebM (Maks. 10 MB)
                  </span>
                </>
              )}
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".mp4,video/mp4,.webm,video/webm"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      )}

      {uploadError && <p className="text-xs text-rose-600 font-medium">{uploadError}</p>}
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}
