import React from 'react';
import { ICON_OPTIONS, CmsIcon } from '@/lib/iconRegistry';

interface IconPickerProps {
  label?: string;
  value: string;
  onChange: (iconKey: string) => void;
  className?: string;
}

export function IconPicker({
  label = 'Ikon',
  value,
  onChange,
  className = '',
}: IconPickerProps) {
  const activeKey = value || 'globe';

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="block text-xs font-medium text-slate-700 tracking-wide">
        {label}
      </label>
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-md border border-slate-300 bg-white flex items-center justify-center flex-shrink-0">
          <CmsIcon name={activeKey} className="w-5 h-5 text-unram-600" />
        </div>
        <select
          value={activeKey}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 h-10 px-3 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-blue-600"
        >
          {ICON_OPTIONS.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label} ({opt.key})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
