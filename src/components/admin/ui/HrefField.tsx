import React from 'react';
import { SECTIONS, AUDIENCE_SLUGS, isValidCmsHref } from '@/lib/routes';

interface HrefFieldProps {
  label?: string;
  value: string;
  onChange: (href: string) => void;
  extraAudienceSlugs?: string[];
  placeholder?: string;
  className?: string;
}

const PRESET_ROUTES: Array<{ label: string; href: string }> = [
  { label: 'Beranda (/)', href: '/' },
  ...SECTIONS.map((s) => ({ label: `${s.title.id} (/${s.slug}/)`, href: `/${s.slug}/` })),
  ...AUDIENCE_SLUGS.map((slug) => ({ label: `Jalur: ${slug} (/for/${slug}/)`, href: `/for/${slug}/` })),
  { label: 'Pencarian (/search/)', href: '/search/' },
];

export function HrefField({
  label = 'Tautan Tujuan (URL)',
  value,
  onChange,
  extraAudienceSlugs = [],
  placeholder = '/admission/ atau https://...',
  className = '',
}: HrefFieldProps) {
  const trimmed = (value || '').trim();
  const isValid = isValidCmsHref(trimmed, extraAudienceSlugs);

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-slate-700 tracking-wide">
          {label} <span className="text-rose-500">*</span>
        </label>
        <select
          aria-label="Pilih rute cepat"
          value=""
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
          className="h-7 px-2 text-[11px] bg-white border border-slate-200 rounded text-slate-600 focus:outline-none focus:border-blue-600 max-w-[200px]"
        >
          <option value="">Sisipkan rute resmi...</option>
          {PRESET_ROUTES.map((p) => (
            <option key={p.href} value={p.href}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full h-9 px-3 text-xs font-mono bg-white border rounded-md focus:outline-none focus:ring-2 ${
          isValid
            ? 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
            : 'border-rose-400 focus:border-rose-600 focus:ring-rose-500/20 bg-rose-50/30'
        }`}
      />

      {!isValid && (
        <p className="text-[11px] text-rose-600 font-medium">
          {trimmed === ''
            ? 'Tautan wajib diisi.'
            : 'Tautan tidak valid. Gunakan rute internal resmi (mis. /admission/, /for/scholars/) atau URL https://.'}
        </p>
      )}
    </div>
  );
}
