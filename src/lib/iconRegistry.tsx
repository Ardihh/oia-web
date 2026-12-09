import React from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  FileText,
  Globe,
  GraduationCap,
  Handshake,
  HelpCircle,
  MapPin,
  Microscope,
  Newspaper,
  Phone,
  PlaneLanding,
  PlaneTakeoff,
  ShieldCheck,
  Users,
} from 'lucide-react';

export interface IconOption {
  key: string;
  label: string;
}

export const ICON_OPTIONS: IconOption[] = [
  { key: 'graduation-cap', label: 'Mahasiswa / Wisuda' },
  { key: 'plane-takeoff', label: 'Mobilitas Keluar' },
  { key: 'plane-landing', label: 'Kedatangan / Inbound' },
  { key: 'microscope', label: 'Riset & Peneliti' },
  { key: 'handshake', label: 'Kerja Sama & Mitra' },
  { key: 'shield-check', label: 'Visa & Izin Tinggal' },
  { key: 'file-text', label: 'Panduan & Dokumen' },
  { key: 'globe', label: 'Global / Internasional' },
  { key: 'book-open', label: 'Akademik & Profil' },
  { key: 'award', label: 'Beasiswa & Prestasi' },
  { key: 'users', label: 'Komunitas & Tamu' },
  { key: 'building-2', label: 'Kampus & Rektorat' },
  { key: 'compass', label: 'Jalur & Eksplorasi' },
  { key: 'newspaper', label: 'Berita & Pengumuman' },
  { key: 'help-circle', label: 'Tanya Jawab (FAQ)' },
  { key: 'phone', label: 'Kontak & Konsultasi' },
  { key: 'map-pin', label: 'Lokasi & Peta' },
  { key: 'briefcase', label: 'Magang & Karier' },
];

const ICON_COMPONENTS: Record<
  string,
  React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>
> = {
  award: Award,
  'book-open': BookOpen,
  briefcase: Briefcase,
  'building-2': Building2,
  compass: Compass,
  'file-text': FileText,
  globe: Globe,
  'graduation-cap': GraduationCap,
  handshake: Handshake,
  'help-circle': HelpCircle,
  'map-pin': MapPin,
  microscope: Microscope,
  newspaper: Newspaper,
  phone: Phone,
  'plane-landing': PlaneLanding,
  'plane-takeoff': PlaneTakeoff,
  'shield-check': ShieldCheck,
  users: Users,
};

export const VALID_ICON_KEYS = new Set(Object.keys(ICON_COMPONENTS));

interface CmsIconProps {
  name?: string;
  className?: string;
  strokeWidth?: number;
}

/**
 * Renders an icon from the fixed Lucide allowlist with consistent 1.5 stroke weight.
 */
export function CmsIcon({
  name,
  className = 'w-5 h-5 text-unram-600',
  strokeWidth = 1.5,
}: CmsIconProps) {
  const Component = (name && ICON_COMPONENTS[name]) || Globe;
  return <Component className={className} strokeWidth={strokeWidth} aria-hidden />;
}
