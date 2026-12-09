import { getSectionByKey } from '@/lib/routes';

export const CURRENT_SCHEMA_VERSION = 1;

export interface StatItem {
  id: string;
  value: string;
  suffix: string;
  label: { id: string; en: string };
  desc: { id: string; en: string };
  isPlaceholder?: boolean;
}

export interface ServiceItem {
  id: string;
  title: { id: string; en: string };
  desc: { id: string; en: string };
  href: string;
}

export interface FaqItem {
  id: string;
  q: { id: string; en: string };
  a: { id: string; en: string };
}

export interface GuideItem {
  id: string;
  title: { id: string; en: string };
  category: { id: string; en: string };
  desc: { id: string; en: string };
  fileUrl: string;
  fileSize: string;
  updatedAt: string;
}

export interface NewsArticle {
  id: string;
  category: { id: string; en: string };
  date: { id: string; en: string };
  publishedAt?: string;
  title: { id: string; en: string };
  summary: { id: string; en: string };
  content?: { id: string; en: string };
  image: string;
  author?: string;
  status?: 'draft' | 'published';
  slug?: string;
  imageCaption?: { id: string; en: string } | string;
  imageCredit?: string;
  translationMeta?: {
    idStatus?: 'auto' | 'reviewed';
    enStatus?: 'auto' | 'reviewed';
    lastTranslated?: string;
  };
}

export interface AdmissionStepItem {
  id: string;
  title: { id: string; en: string };
  desc: { id: string; en: string };
}

export interface PartnerItem {
  id: string;
  name: string;
  logo: string;
  url?: string;
  country?: string;
}

export interface PartnersSection {
  kicker: { id: string; en: string };
  title: { id: string; en: string };
  subtitle: { id: string; en: string };
  summary: { id: string; en: string };
  items: PartnerItem[];
  becomePartnerTitle?: { id: string; en: string };
  becomePartnerDesc?: { id: string; en: string };
  becomePartnerBtn?: { id: string; en: string };
  becomePartnerUrl?: string;
}

export interface QuickLinkItem {
  id: string;
  label: { id: string; en: string };
  hint?: { id: string; en: string };
  icon: string;
  href: string;
  order: number;
  enabled: boolean;
}

export interface AudienceCardItem {
  id: string;
  title: { id: string; en: string };
  desc: { id: string; en: string };
  href: string;
  icon?: string;
}

export interface AudienceItem {
  id: string;
  slug: string;
  title: { id: string; en: string };
  intro: { id: string; en: string };
  icon: string;
  cards: AudienceCardItem[];
  relatedFaqIds: string[];
  newsCategory?: { id: string; en: string };
  order: number;
  enabled: boolean;
}

export interface NavCardItem {
  id: string;
  icon: string;
  title: { id: string; en: string };
  description: { id: string; en: string };
  href: string;
  order: number;
  enabled: boolean;
}

export interface NavGroupItem {
  id: string;
  group: string;
  label: { id: string; en: string };
  viewAllHref: string;
  viewAllLabel?: { id: string; en: string };
  order: number;
  enabled: boolean;
  items: NavCardItem[];
}

export type HeroMediaType = 'image' | 'video';
export type HeroScrimStrength = 'soft' | 'medium' | 'strong';
export type HeroFocusX = 'left' | 'center' | 'right';
export type HeroFocusY = 'top' | 'center' | 'bottom';

export interface HeroFocusPoint {
  x?: HeroFocusX;
  y?: HeroFocusY;
}

export interface SiteContent {
  schemaVersion?: number;
  updatedAt?: string;
  hero: {
    badge: { id: string; en: string };
    titlePrefix: { id: string; en: string };
    titleHighlight: { id: string; en: string };
    subtitle: { id: string; en: string };
    ctaStudy: { id: string; en: string };
    ctaPartner: { id: string; en: string };
    trustPill: { id: string; en: string };
    bgImage: string;
    bgImageAlt?: { id: string; en: string };
    isDecorative?: boolean;
    mediaType?: HeroMediaType;
    videoUrl?: string;
    scrim?: HeroScrimStrength;
    focus?: HeroFocusPoint;
  };
  admissionSteps?: AdmissionStepItem[];
  about: {
    kicker: { id: string; en: string };
    title: { id: string; en: string };
    description1: { id: string; en: string };
    description2: { id: string; en: string };
    visionTitle: { id: string; en: string };
    visionDesc: { id: string; en: string };
    missionTitle: { id: string; en: string };
    missionItems: { id: string[]; en: string[] };
    messageTitle: { id: string; en: string };
    messageQuote: { id: string; en: string };
    messageAuthor: { id: string; en: string };
    messageRole: { id: string; en: string };
    messageOffice: { id: string; en: string };
    headPhoto: string;
  };
  stats: {
    kicker: { id: string; en: string };
    title: { id: string; en: string };
    subtitle: { id: string; en: string };
    items: StatItem[];
  };
  services: {
    kicker: { id: string; en: string };
    title: { id: string; en: string };
    subtitle: { id: string; en: string };
    items: ServiceItem[];
  };
  faq: {
    kicker: { id: string; en: string };
    title: { id: string; en: string };
    subtitle: { id: string; en: string };
    items: FaqItem[];
  };
  contact: {
    addressContent: { id: string; en: string };
    emailValue: string;
    phoneValue: string;
    hoursValue: { id: string; en: string };
    mapUrl: string;
    socialInstagram: string;
    socialLinkedin: string;
    socialYoutube: string;
    socialWhatsapp: string;
  };
  guides: GuideItem[];
  news: NewsArticle[];
  partners?: PartnersSection;
  quickLinks?: QuickLinkItem[];
  audiences?: AudienceItem[];
  navigation?: NavGroupItem[];
}

export const defaultGuides: GuideItem[] = [
  {
    id: 'guide-1',
    title: {
      id: 'Buku Panduan Mahasiswa Internasional UNRAM 2026/2027',
      en: 'UNRAM International Student Handbook 2026/2027',
    },
    category: {
      id: 'Penerimaan Mahasiswa Asing',
      en: 'International Admissions',
    },
    desc: {
      id: 'Panduan komprehensif tentang kurikulum, biaya kuliah, registrasi akademik, dan orientasi kehidupan kampus di Lombok.',
      en: 'Comprehensive guide covering academic curriculum, tuition structure, registration, and student life in Lombok.',
    },
    fileUrl: '',
    fileSize: 'PDF • 4.2 MB',
    updatedAt: '10 Nov 2026',
  },
  {
    id: 'guide-2',
    title: {
      id: 'Pedoman Mobilitas Mahasiswa Keluar (IISMA & Exchange)',
      en: 'Outbound Student Mobility & IISMA Guidelines',
    },
    category: {
      id: 'Mobilitas Mahasiswa',
      en: 'Student Mobility',
    },
    desc: {
      id: 'Persyaratan berkas, format proposal esai, konversi SKS mata kuliah luar negeri, dan jadwal seleksi wawancara tingkat universitas.',
      en: 'Eligibility criteria, essay structures, credit transfer policies, and institutional interview timelines.',
    },
    fileUrl: '',
    fileSize: 'PDF • 2.8 MB',
    updatedAt: '05 Nov 2026',
  },
  {
    id: 'guide-3',
    title: {
      id: 'Panduan Prosedur Visa Belajar (Study Permit) & e-ITAS',
      en: 'Study Permit & e-ITAS Visa Regulatory Procedure',
    },
    category: {
      id: 'Visa & Izin Tinggal',
      en: 'Visa & Stay Permits',
    },
    desc: {
      id: 'Alur permohonan izin belajar Kemendikbudristek, dokumen telex visa imigrasi, dan pelaporan berkala bagi mahasiswa & peneliti asing.',
      en: 'Step-by-step instructions for Ministry study permits, immigration clearance, and local police reporting for visiting scholars.',
    },
    fileUrl: '',
    fileSize: 'PDF • 1.9 MB',
    updatedAt: '28 Okt 2026',
  },
];

export const defaultNews: NewsArticle[] = [
  {
    id: '1',
    slug: 'unram-hosts-iisma-information-session-for-prestigious-overseas-universities',
    publishedAt: '2026-11-10T00:00:00.000Z',
    status: 'published',
    category: { id: 'Program Mobilitas', en: 'Mobility Program' },
    date: { id: '10 Nov 2026', en: '10 Nov 2026' },
    title: {
      id: 'Sosialisasi Seleksi IISMA UNRAM Menuju Universitas Top Dunia',
      en: 'UNRAM Hosts IISMA Information Session for Prestigious Overseas Universities',
    },
    summary: {
      id: 'Ratusan mahasiswa UNRAM antusias mengikuti pembekalan esai, wawancara, dan tes kecakapan bahasa Inggris bersama alumni program.',
      en: 'Hundreds of UNRAM undergraduates attended comprehensive essay-writing, interview coaching, and language certification workshops with program alumni.',
    },
    content: {
      id: 'Kantor Urusan Internasional (KUI) Universitas Mataram secara resmi menyelenggarakan sesi sosialisasi intensif program Indonesian International Student Mobility Awards (IISMA) 2026. Acara yang dihadiri lebih dari 350 mahasiswa dari berbagai fakultas ini berfokus pada strategi penulisan esai motivasi, simulasi wawancara bahasa Inggris, serta tata cara pemilihan universitas mitra terkemuka di kawasan Eropa, Amerika, dan Asia.\n\nDalam sambutannya, Wakil Rektor Bidang Kerja Sama dan Internasionalisasi UNRAM menegaskan komitmen universitas dalam memfasilitasi mahasiswa dengan pelatihan TOEFL/IELTS intensif serta pendampingan administrasi penuh. Sejumlah alumni IISMA tahun sebelumnya turut berbagi tips praktis mengenai adaptasi budaya dan keberhasilan studi di kampus tujuan.',
      en: 'The Office of International Affairs (OIA) of Universitas Mataram officially hosted a comprehensive briefing session for the Indonesian International Student Mobility Awards (IISMA) 2026. Attended by over 350 undergraduates across diverse faculties, the session spotlighted strategic essay formulating, English interview simulations, and tailored university selection across top-tier partner institutions in Europe, the Americas, and Asia.\n\nIn his opening keynote, UNRAM\'s Vice Rector for Cooperation and Global Affairs emphasized institutional commitments to provide subsidized language certifications and seamless credit transfer frameworks. Awardees from preceding cohorts shared firsthand reflections on cross-cultural adaptation and academic excellence abroad.',
    },
    image: '/images/news-1.jpg',
    author: 'Tim Humas & Media KUI UNRAM',
  },
  {
    id: '2',
    slug: 'signing-of-joint-marine-and-environmental-research-mou',
    publishedAt: '2026-11-04T00:00:00.000Z',
    status: 'published',
    category: { id: 'Kemitraan Global', en: 'Global Partnership' },
    date: { id: '04 Nov 2026', en: '04 Nov 2026' },
    title: {
      id: 'Penandatanganan Nota Kesepahaman Riset Bersama Konsorsium Internasional',
      en: 'Signing of Joint Marine & Environmental Research MoU with International Consortium',
    },
    summary: {
      id: 'UNRAM memperluas kolaborasi riset kelautan dan keanekaragaman hayati Lombok bersama perwakilan universitas mitra asing.',
      en: 'UNRAM deepens collaborative research in marine conservation and tropical ecology with partner delegates from abroad.',
    },
    content: {
      id: 'Universitas Mataram menandatangani Nota Kesepahaman (MoU) dan Perjanjian Kerja Sama Riset (MoA) dengan konsorsium universitas riset internasional terkemuka di bidang biologi kelautan dan kelestarian ekosistem terumbu karang.\n\nKolaborasi ini mencakup pendanaan hibah penelitian bersama, pertukaran profesor tamu, serta pemanfaatan stasiun laboratorium laut tropis UNRAM di pesisir Pulau Lombok. Inisiatif strategis ini diharapkan mempercepat hilirisasi publikasi saintifik internasional bereputasi dan memberikan solusi nyata bagi mitigasi perubahan iklim di wilayah pesisir Nusa Tenggara Barat.',
      en: 'Universitas Mataram ratified a comprehensive Memorandum of Understanding (MoU) and research implementation agreement with an international consortium specializing in marine biotechnology and coral reef preservation.\n\nThe multilateral initiative unlocks collaborative research grants, reciprocal faculty fellowships, and field deployments at UNRAM\'s tropical marine research station in coastal Lombok. This strategic partnership directly bolsters high-impact global publications and community-driven climate resilience models across the Indonesian archipelago.',
    },
    image: '/images/news-2.jpg',
    author: 'Subbagian Kerja Sama Luar Negeri',
  },
  {
    id: '3',
    slug: 'welcoming-orientation-for-international-students-bipa',
    publishedAt: '2026-10-28T00:00:00.000Z',
    status: 'published',
    category: { id: 'Inbound Students', en: 'Inbound Students' },
    date: { id: '28 Okt 2026', en: '28 Oct 2026' },
    title: {
      id: 'Penyambutan Mahasiswa Asing Program Indonesian Culture & Language',
      en: 'Welcoming Orientation for International Students of Indonesian Language & Culture Program',
    },
    summary: {
      id: 'KUI UNRAM menggelar sesi orientasi budaya, tata tertib kampus, serta kelas adaptasi bagi mahasiswa asing semester ini.',
      en: 'OIA UNRAM delivered campus orientation, cultural adaptation briefings, and student welfare support for incoming international fellows.',
    },
    content: {
      id: 'KUI Universitas Mataram menyambut hangat rombongan mahasiswa internasional baru dari berbagai negara seperti Jerman, Jepang, Korea Selatan, dan Timor Leste yang mengikuti program semesteran Bahasa Indonesia bagi Penutur Asing (BIPA) dan Studi Budaya Sasak.\n\nOrientasi mencakup pengenalan sistem akademik digital SIAKAD, tata tertib kampus, panduan keselamatan lingkungan, serta pendampingan langsung oleh rekan mahasiswa UNRAM (Student Buddies) untuk membantu adaptasi di lingkungan masyarakat Mataram.',
      en: 'OIA Universitas Mataram warmly welcomed incoming international students from Germany, Japan, South Korea, and Timor-Leste enrolled in the Indonesian Language for Foreign Speakers (BIPA) and Sasak Cultural Studies programs.\n\nThe onboarding program delivered comprehensive walkthroughs of campus academic portals, immigration protocol, student welfare amenities, and paired international candidates with local UNRAM Student Buddies to facilitate seamless cultural integration.',
    },
    image: '/images/news-3.jpg',
    author: 'Divisi Layanan Mahasiswa Asing KUI',
  },
];

export const defaultPartners: PartnersSection = {
  kicker: {
    id: 'Jejaring Kolaborasi',
    en: 'Global Network',
  },
  title: {
    id: 'Mitra Universitas & Institusi Internasional',
    en: 'Partner Universities & Academic Consortia',
  },
  subtitle: {
    id: 'Kami bangga berkolaborasi dengan institusi pendidikan tinggi terkemuka dan konsorsium global dalam memajukan tridharma perguruan tinggi.',
    en: 'We are proud to collaborate with esteemed international higher education institutions and networks to advance research and learning.',
  },
  summary: {
    id: 'Kemitraan institusi aktif di Australia, Jepang, Jerman, Malaysia, Inggris, Amerika Serikat, dan 20+ negara mitra lainnya.',
    en: 'Active institutional partnerships spanning Australia, Japan, Germany, Malaysia, United Kingdom, United States, and 20+ countries.',
  },
  items: [
    { id: 'partner-1', name: 'University of Western Australia', logo: '/partners/partner-1.svg', url: 'https://www.uwa.edu.au', country: 'Australia' },
    { id: 'partner-2', name: 'Hiroshima University', logo: '/partners/partner-2.svg', url: 'https://www.hiroshima-u.ac.jp', country: 'Jepang' },
    { id: 'partner-3', name: 'Universiti Malaya', logo: '/partners/partner-3.svg', url: 'https://www.um.edu.my', country: 'Malaysia' },
    { id: 'partner-4', name: 'Goethe University Frankfurt', logo: '/partners/partner-4.svg', url: 'https://www.uni-frankfurt.de', country: 'Jerman' },
    { id: 'partner-5', name: 'University of Nottingham', logo: '/partners/partner-5.svg', url: 'https://www.nottingham.ac.uk', country: 'Inggris' },
    { id: 'partner-6', name: 'Michigan State University', logo: '/partners/partner-6.svg', url: 'https://msu.edu', country: 'Amerika Serikat' },
  ],
  becomePartnerTitle: {
    id: 'Tertarik Bermitra dengan Universitas Mataram?',
    en: 'Interested in Partnering with Universitas Mataram?',
  },
  becomePartnerDesc: {
    id: 'Kami membuka peluang kerja sama dalam riset kepulauan, pertukaran pelajar, dan program transfer kredit.',
    en: 'We actively welcome collaborative proposals in island biodiversity, marine science, student exchange, and credit transfer.',
  },
  becomePartnerBtn: {
    id: 'Inisiasi Kerja Sama (MoU)',
    en: 'Initiate Partnership (MoU)',
  },
  becomePartnerUrl: '#contact',
};

export const defaultQuickLinks: QuickLinkItem[] = [
  {
    id: 'ql-international-students',
    label: { id: 'Mahasiswa Internasional', en: 'International Students' },
    hint: { id: 'Gelar, pertukaran, BIPA', en: 'Degree, exchange, BIPA' },
    icon: 'graduation-cap',
    href: '/for/international-students/',
    order: 1,
    enabled: true,
  },
  {
    id: 'ql-unram-students',
    label: { id: 'Mahasiswa UNRAM', en: 'UNRAM Outbound' },
    hint: { id: 'IISMA & beasiswa luar', en: 'IISMA & study abroad' },
    icon: 'plane-takeoff',
    href: '/for/unram-students/',
    order: 2,
    enabled: true,
  },
  {
    id: 'ql-scholars',
    label: { id: 'Dosen & Peneliti', en: 'Faculty & Scholars' },
    hint: { id: 'Visiting scholar & riset', en: 'Visiting scholar & research' },
    icon: 'microscope',
    href: '/for/scholars/',
    order: 3,
    enabled: true,
  },
  {
    id: 'ql-partners',
    label: { id: 'Kerja Sama & MoU', en: 'Partnerships & MoU' },
    hint: { id: 'Mitra universitas global', en: 'Global partner network' },
    icon: 'handshake',
    href: '/for/partners/',
    order: 4,
    enabled: true,
  },
  {
    id: 'ql-visa',
    label: { id: 'Visa & Izin Tinggal', en: 'Visa & Stay Permits' },
    hint: { id: 'Izin belajar & e-ITAS', en: 'Study permit & e-ITAS' },
    icon: 'shield-check',
    href: '/services/',
    order: 5,
    enabled: true,
  },
  {
    id: 'ql-guides',
    label: { id: 'Panduan & Berkas', en: 'Guides & Handbooks' },
    hint: { id: 'Alur masuk & unduhan', en: 'Admission & downloads' },
    icon: 'file-text',
    href: '/admission/',
    order: 6,
    enabled: true,
  },
];

export const defaultAudiences: AudienceItem[] = [
  {
    id: 'aud-international-students',
    slug: 'international-students',
    title: {
      id: 'Mahasiswa Internasional',
      en: 'International Students',
    },
    intro: {
      id: 'Penerimaan gelar dan non-gelar, BIPA, visa belajar, serta kehidupan kampus di Lombok.',
      en: 'Degree and non-degree study, BIPA immersion, study permits, and campus life in Lombok.',
    },
    icon: 'graduation-cap',
    order: 1,
    enabled: true,
    relatedFaqIds: ['1', '2', '3'],
    newsCategory: { id: 'Inbound Students', en: 'Inbound Students' },
    cards: [
      {
        id: 'aud-is-1',
        icon: 'compass',
        title: { id: 'Alur Pendaftaran Mahasiswa Asing', en: 'Admission Pathway & Requirements' },
        desc: {
          id: 'Empat tahapan pendaftaran resmi program sarjana, pascasarjana, dan non-gelar.',
          en: 'Four-step application workflow for degree, non-degree, and cultural immersion tracks.',
        },
        href: '/admission/',
      },
      {
        id: 'aud-is-2',
        icon: 'shield-check',
        title: { id: 'Layanan Visa Belajar & e-ITAS', en: 'Study Permit & e-ITAS Assistance' },
        desc: {
          id: 'Pendampingan izin belajar Kementerian, telex e-Visa, dan lapor imigrasi.',
          en: 'Official guidance for Ministry study permits, e-ITAS visas, and arrival clearance.',
        },
        href: '/services/',
      },
      {
        id: 'aud-is-3',
        icon: 'help-circle',
        title: { id: 'Beasiswa, Asrama & BIPA', en: 'Scholarships, Housing & BIPA' },
        desc: {
          id: 'Informasi beasiswa KNB, asrama Rusunawa, dan kursus Bahasa Indonesia.',
          en: 'Details on KNB grants, Rusunawa dormitories, and intensive Indonesian courses.',
        },
        href: '/faq/',
      },
      {
        id: 'aud-is-4',
        icon: 'newspaper',
        title: { id: 'Berita & Orientasi Mahasiswa Asing', en: 'Inbound Student News & Updates' },
        desc: {
          id: 'Liputan kegiatan orientasi budaya dan kedatangan mahasiswa internasional UNRAM.',
          en: 'Recent campus orientations and cultural immersion activities for visiting students.',
        },
        href: '/news/?category=Inbound%20Students',
      },
    ],
  },
  {
    id: 'aud-unram-students',
    slug: 'unram-students',
    title: {
      id: 'Mahasiswa UNRAM ke Luar Negeri',
      en: 'UNRAM Outbound Students',
    },
    intro: {
      id: 'Program pertukaran pelajar, IISMA, informasi beasiswa global, dan magang luar negeri.',
      en: 'Semester exchange, IISMA mobility, global scholarship clinics, and overseas internships.',
    },
    icon: 'plane-takeoff',
    order: 2,
    enabled: true,
    relatedFaqIds: ['4', '1', '5'],
    newsCategory: { id: 'Program Mobilitas', en: 'Mobility Program' },
    cards: [
      {
        id: 'aud-us-1',
        icon: 'plane-takeoff',
        title: { id: 'Mobilitas Keluar & IISMA', en: 'Outbound Exchange & IISMA' },
        desc: {
          id: 'Pendampingan pendaftaran IISMA, pertukaran semester, dan magang luar negeri.',
          en: 'Endorsement and preparation support for IISMA, exchange, and global internships.',
        },
        href: '/services/',
      },
      {
        id: 'aud-us-2',
        icon: 'award',
        title: { id: 'Pusat Informasi Beasiswa Global', en: 'Global Scholarship Guidance' },
        desc: {
          id: 'Referensi beasiswa Erasmus+, MEXT, Fulbright, LPDP, serta klinik berkas.',
          en: 'Guidance on Erasmus+, MEXT, Fulbright, LPDP opportunities, and dossier reviews.',
        },
        href: '/services/',
      },
      {
        id: 'aud-us-3',
        icon: 'file-text',
        title: { id: 'Pedoman & Unduhan Mobilitas', en: 'Mobility Guidelines & Handbooks' },
        desc: {
          id: 'Akses panduan pendaftaran, konversi SKS, dan jadwal seleksi universitas.',
          en: 'Check eligibility procedures, credit transfer rules, and official handbook files.',
        },
        href: '/admission/',
      },
      {
        id: 'aud-us-4',
        icon: 'phone',
        title: { id: 'Konsultasi Nominasi & Rekomendasi', en: 'Request Institutional Endorsement' },
        desc: {
          id: 'Ajukan konsultasi persiapan berkas dan surat rekomendasi resmi ke tim KUI.',
          en: 'Reach OIA UNRAM officers for official endorsement letters and pre-departure help.',
        },
        href: '/contact/',
      },
    ],
  },
  {
    id: 'aud-scholars',
    slug: 'scholars',
    title: {
      id: 'Dosen & Peneliti',
      en: 'Faculty & Researchers',
    },
    intro: {
      id: 'Layanan visiting scholar, kolaborasi riset bersama, serta mobilitas akademik dosen.',
      en: 'Visiting scholar hosting, joint research collaborations, and outbound faculty support.',
    },
    icon: 'microscope',
    order: 3,
    enabled: true,
    relatedFaqIds: ['2', '6', '5'],
    newsCategory: { id: 'Kemitraan Global', en: 'Global Partnership' },
    cards: [
      {
        id: 'aud-sc-1',
        icon: 'users',
        title: { id: 'Visiting Scholar & Profesor Tamu', en: 'Visiting Scholars & Faculty Hosting' },
        desc: {
          id: 'Penyambutan, koordinasi akses laboratorium, dan jadwal kuliah tamu internasional.',
          en: 'Administrative concierge, lab coordination, and guest lecture hosting at UNRAM.',
        },
        href: '/services/',
      },
      {
        id: 'aud-sc-2',
        icon: 'microscope',
        title: { id: 'Kolaborasi Riset & Konsorsium', en: 'Joint Research & Consortia' },
        desc: {
          id: 'Jejaring riset kelautan tropis, keanekaragaman hayati, dan mitra lintas benua.',
          en: 'Cross-border tropical marine, island ecology, and consortium research alliances.',
        },
        href: '/partners/',
      },
      {
        id: 'aud-sc-3',
        icon: 'shield-check',
        title: { id: 'Dukungan Izin & Visa Peneliti', en: 'Research Visa & Permit Guidance' },
        desc: {
          id: 'Bantuan rekomendasi izin tinggal terbatas (e-ITAS) dan pelaporan keimigrasian.',
          en: 'Assistance with limited stay permits (e-ITAS) and official institutional letters.',
        },
        href: '/admission/',
      },
      {
        id: 'aud-sc-4',
        icon: 'phone',
        title: { id: 'Koordinasi Kegiatan Akademik', en: 'Coordinate Academic Visits' },
        desc: {
          id: 'Hubungi sekretariat KUI untuk undangan peneliti tamu dan mobilitas dosen.',
          en: 'Contact OIA UNRAM for visiting researcher invitations and faculty mobility support.',
        },
        href: '/contact/',
      },
    ],
  },
  {
    id: 'aud-partners',
    slug: 'partners',
    title: {
      id: 'Mitra & Kerja Sama',
      en: 'Partners & Cooperation',
    },
    intro: {
      id: 'Direktori universitas mitra global, penyusunan naskah MoU/MoA, dan inisiasi kemitraan.',
      en: 'Global partner directory, bilateral MoU/MoA ratification, and new institutional ties.',
    },
    icon: 'handshake',
    order: 4,
    enabled: true,
    relatedFaqIds: ['6', '1', '2'],
    newsCategory: { id: 'Kemitraan Global', en: 'Global Partnership' },
    cards: [
      {
        id: 'aud-pt-1',
        icon: 'building-2',
        title: { id: 'Direktori Mitra Universitas', en: 'Partner Universities Directory' },
        desc: {
          id: 'Daftar perguruan tinggi mitra aktif di Asia, Australia, Eropa, dan Amerika.',
          en: 'Explore UNRAM partner universities across Asia, Australia, Europe, and the Americas.',
        },
        href: '/partners/',
      },
      {
        id: 'aud-pt-2',
        icon: 'handshake',
        title: { id: 'Layanan Penyusunan MoU & MoA', en: 'MoU & MoA Drafting Services' },
        desc: {
          id: 'Inisiasi, tinjauan hukum, dan evaluasi implementasi kerja sama antarlembaga.',
          en: 'Initiation, legal review, and implementation tracking for bilateral agreements.',
        },
        href: '/services/',
      },
      {
        id: 'aud-pt-3',
        icon: 'globe',
        title: { id: 'Capaian & Dampak Global', en: 'Global Footprint & Impact' },
        desc: {
          id: 'Ringkasan jejaring kerja sama, negara mitra, dan program internasional aktif.',
          en: 'Overview of active global agreements, partner nations, and mobility cohorts.',
        },
        href: '/impact/',
      },
      {
        id: 'aud-pt-4',
        icon: 'phone',
        title: { id: 'Ajukan Proposal Kerja Sama', en: 'Initiate a Partnership' },
        desc: {
          id: 'Kirimkan draf proposal dan surat pengantar kemitraan resmi ke tim KUI UNRAM.',
          en: 'Submit your letter of intent and draft partnership proposal directly to OIA UNRAM.',
        },
        href: '/contact/',
      },
    ],
  },
];

export function buildDefaultNavigation(): NavGroupItem[] {
  const aboutSec = getSectionByKey('about');
  const servicesSec = getSectionByKey('services');
  const impactSec = getSectionByKey('impact');
  const partnersSec = getSectionByKey('partners');
  const newsSec = getSectionByKey('news');
  const admissionSec = getSectionByKey('admission');
  const faqSec = getSectionByKey('faq');
  const contactSec = getSectionByKey('contact');

  return [
    {
      id: 'nav-about',
      group: 'about',
      label: { id: 'Tentang Kami', en: 'About Us' },
      viewAllHref: `/${aboutSec?.slug || 'about'}/`,
      viewAllLabel: { id: 'Lihat semua tentang KUI', en: 'Explore About OIA' },
      order: 1,
      enabled: true,
      items: [
        {
          id: 'nav-about-profile',
          icon: 'book-open',
          title: { id: 'Profil, Visi & Misi KUI', en: 'Profile, Vision & Mission' },
          description: {
            id: 'Mandat kelembagaan dan sambutan Kepala Kantor Urusan Internasional.',
            en: 'Institutional mandate and message from the Head of Office.',
          },
          href: `/${aboutSec?.slug || 'about'}/`,
          order: 1,
          enabled: true,
        },
        {
          id: 'nav-about-impact',
          icon: 'globe',
          title: { id: 'Capaian & Statistik Dampak', en: 'Global Footprint & Impact' },
          description: {
            id: 'Metrik kemitraan global, negara mitra, dan mobilitas tahunan UNRAM.',
            en: 'Verifiable international collaboration and student mobility metrics.',
          },
          href: `/${impactSec?.slug || 'impact'}/`,
          order: 2,
          enabled: true,
        },
        {
          id: 'nav-about-contact',
          icon: 'map-pin',
          title: { id: 'Lokasi & Jam Layanan', en: 'Office Location & Hours' },
          description: {
            id: 'Alamat Gedung Rektorat, kontak resmi, dan jam operasional KUI.',
            en: 'Rectorate office location, official channels, and service hours.',
          },
          href: `/${contactSec?.slug || 'contact'}/`,
          order: 3,
          enabled: true,
        },
      ],
    },
    {
      id: 'nav-students',
      group: 'students',
      label: { id: 'Mahasiswa', en: 'Students' },
      viewAllHref: '/for/international-students/',
      viewAllLabel: { id: 'Lihat portal mahasiswa', en: 'Explore Student Pathways' },
      order: 2,
      enabled: true,
      items: [
        {
          id: 'nav-stu-inbound',
          icon: 'graduation-cap',
          title: { id: 'Mahasiswa Internasional', en: 'International Students' },
          description: {
            id: 'Program gelar, BIPA, visa belajar, dan panduan tinggal di Lombok.',
            en: 'Degree tracks, BIPA courses, study permits, and Lombok campus life.',
          },
          href: '/for/international-students/',
          order: 1,
          enabled: true,
        },
        {
          id: 'nav-stu-outbound',
          icon: 'plane-takeoff',
          title: { id: 'Mahasiswa UNRAM Keluar', en: 'UNRAM Outbound Mobility' },
          description: {
            id: 'Program IISMA, pertukaran semester, magang, dan beasiswa global.',
            en: 'IISMA, semester exchange, overseas internships, and scholarships.',
          },
          href: '/for/unram-students/',
          order: 2,
          enabled: true,
        },
        {
          id: 'nav-stu-admission',
          icon: 'file-text',
          title: { id: 'Alur Pendaftaran & Panduan', en: 'Admission & Handbooks' },
          description: {
            id: 'Tahapan registrasi mahasiswa asing dan dokumen pedoman resmi.',
            en: 'Step-by-step application workflow and official PDF handbooks.',
          },
          href: `/${admissionSec?.slug || 'admission'}/`,
          order: 3,
          enabled: true,
        },
        {
          id: 'nav-stu-faq',
          icon: 'help-circle',
          title: { id: 'Tanya Jawab Mahasiswa', en: 'Student FAQ' },
          description: {
            id: 'Jawaban seputar beasiswa, visa e-ITAS, asrama, dan perkuliahan.',
            en: 'Answers on scholarships, e-ITAS visas, housing, and instruction.',
          },
          href: `/${faqSec?.slug || 'faq'}/`,
          order: 4,
          enabled: true,
        },
      ],
    },
    {
      id: 'nav-scholars',
      group: 'scholars',
      label: { id: 'Dosen & Peneliti', en: 'Scholars' },
      viewAllHref: '/for/scholars/',
      viewAllLabel: { id: 'Lihat portal dosen & peneliti', en: 'Explore Scholar Resources' },
      order: 3,
      enabled: true,
      items: [
        {
          id: 'nav-sch-portal',
          icon: 'microscope',
          title: { id: 'Portal Dosen & Peneliti', en: 'Faculty & Scholars Portal' },
          description: {
            id: 'Panduan visiting scholar, riset bersama, dan layanan akademik.',
            en: 'Visiting scholar hosting, joint research, and faculty mobility.',
          },
          href: '/for/scholars/',
          order: 1,
          enabled: true,
        },
        {
          id: 'nav-sch-services',
          icon: 'users',
          title: { id: 'Layanan Visiting Scholar', en: 'Visiting Scholar Services' },
          description: {
            id: 'Koordinasi laboratorium, kuliah tamu, dan izin tinggal peneliti.',
            en: 'Lab access coordination, guest lectures, and permit support.',
          },
          href: `/${servicesSec?.slug || 'services'}/`,
          order: 2,
          enabled: true,
        },
        {
          id: 'nav-sch-partners',
          icon: 'handshake',
          title: { id: 'Konsorsium & Riset Mitra', en: 'Partner Consortia & Research' },
          description: {
            id: 'Jejaring universitas mitra untuk kolaborasi publikasi dan riset.',
            en: 'International partner network supporting joint academic research.',
          },
          href: `/${partnersSec?.slug || 'partners'}/`,
          order: 3,
          enabled: true,
        },
        {
          id: 'nav-sch-contact',
          icon: 'phone',
          title: { id: 'Koordinasi Kunjungan Riset', en: 'Coordinate Academic Visit' },
          description: {
            id: 'Hubungi tim KUI untuk surat undangan dan pendampingan tamu.',
            en: 'Reach OIA officers for invitation letters and hosting logistics.',
          },
          href: `/${contactSec?.slug || 'contact'}/`,
          order: 4,
          enabled: true,
        },
      ],
    },
    {
      id: 'nav-partners',
      group: 'partners',
      label: { id: 'Kerja Sama', en: 'Partnerships' },
      viewAllHref: `/${partnersSec?.slug || 'partners'}/`,
      viewAllLabel: { id: 'Lihat semua kemitraan', en: 'View All Partnerships' },
      order: 4,
      enabled: true,
      items: [
        {
          id: 'nav-prt-hub',
          icon: 'compass',
          title: { id: 'Jalur Mitra & Kerja Sama', en: 'Partner Pathway' },
          description: {
            id: 'Ringkasan peluang kerja sama, transfer kredit, dan riset bersama.',
            en: 'Overview of bilateral collaboration, credit transfer, and MoUs.',
          },
          href: '/for/partners/',
          order: 1,
          enabled: true,
        },
        {
          id: 'nav-prt-dir',
          icon: 'building-2',
          title: { id: 'Direktori Universitas Mitra', en: 'Partner Universities Directory' },
          description: {
            id: 'Institusi pendidikan tinggi mitra aktif di lima benua.',
            en: 'Active partner institutions across Asia, Europe, and beyond.',
          },
          href: `/${partnersSec?.slug || 'partners'}/`,
          order: 2,
          enabled: true,
        },
        {
          id: 'nav-prt-mou',
          icon: 'handshake',
          title: { id: 'Layanan Legalitas MoU & MoA', en: 'MoU & MoA Services' },
          description: {
            id: 'Perumusan, legalitas, dan evaluasi implementasi naskah kerja sama.',
            en: 'Drafting, ratification, and monitoring of international MoUs.',
          },
          href: `/${servicesSec?.slug || 'services'}/`,
          order: 3,
          enabled: true,
        },
        {
          id: 'nav-prt-init',
          icon: 'phone',
          title: { id: 'Inisiasi Kerja Sama Baru', en: 'Initiate New MoU' },
          description: {
            id: 'Kirim surat minat dan draf perjanjian ke kantor kami.',
            en: 'Submit your letter of intent and draft agreement to OIA UNRAM.',
          },
          href: `/${contactSec?.slug || 'contact'}/`,
          order: 4,
          enabled: true,
        },
      ],
    },
    {
      id: 'nav-info',
      group: 'information',
      label: { id: 'Informasi', en: 'Information' },
      viewAllHref: `/${newsSec?.slug || 'news'}/`,
      viewAllLabel: { id: 'Lihat semua berita & informasi', en: 'View All News & Updates' },
      order: 5,
      enabled: true,
      items: [
        {
          id: 'nav-inf-news',
          icon: 'newspaper',
          title: { id: 'Berita & Pengumuman Resmi', en: 'News & Announcements' },
          description: {
            id: 'Siaran pers, kunjungan delegasi, dan agenda mobilitas terbaru.',
            en: 'Official press releases, delegation visits, and global agendas.',
          },
          href: `/${newsSec?.slug || 'news'}/`,
          order: 1,
          enabled: true,
        },
        {
          id: 'nav-inf-services',
          icon: 'shield-check',
          title: { id: 'Daftar Layanan Internasional', en: 'International Services' },
          description: {
            id: 'Seluruh layanan inbound, outbound, beasiswa, dan keimigrasian.',
            en: 'Inbound, outbound, scholarship, and immigration support services.',
          },
          href: `/${servicesSec?.slug || 'services'}/`,
          order: 2,
          enabled: true,
        },
        {
          id: 'nav-inf-guides',
          icon: 'file-text',
          title: { id: 'Buku Panduan & Unduhan', en: 'Guides & Downloads' },
          description: {
            id: 'Alur pendaftaran dan dokumen pedoman resmi KUI UNRAM.',
            en: 'Admission workflows and downloadable OIA UNRAM handbooks.',
          },
          href: `/${admissionSec?.slug || 'admission'}/`,
          order: 3,
          enabled: true,
        },
        {
          id: 'nav-inf-faq',
          icon: 'help-circle',
          title: { id: 'Tanya Jawab (FAQ)', en: 'Frequently Asked Questions' },
          description: {
            id: 'Pertanyaan umum seputar beasiswa, visa, asrama, dan bahasa.',
            en: 'Direct answers on grants, student visas, housing, and courses.',
          },
          href: `/${faqSec?.slug || 'faq'}/`,
          order: 4,
          enabled: true,
        },
      ],
    },
    {
      id: 'nav-contact',
      group: 'contact',
      label: { id: 'Kontak', en: 'Contact' },
      viewAllHref: `/${contactSec?.slug || 'contact'}/`,
      viewAllLabel: { id: 'Buka halaman kontak lengkap', en: 'Open Contact Page' },
      order: 6,
      enabled: true,
      items: [
        {
          id: 'nav-cnt-office',
          icon: 'map-pin',
          title: { id: 'Hubungi Kami & Peta Kampus', en: 'Contact Us & Campus Map' },
          description: {
            id: 'Formulir pesan, email resmi, telepon, dan lokasi Gedung Rektorat.',
            en: 'Inquiry form, official email, phone, and Rectorate building map.',
          },
          href: `/${contactSec?.slug || 'contact'}/`,
          order: 1,
          enabled: true,
        },
        {
          id: 'nav-cnt-faq',
          icon: 'help-circle',
          title: { id: 'Pertanyaan yang Sering Diajukan', en: 'Frequently Asked Questions' },
          description: {
            id: 'Cek jawaban cepat sebelum menghubungi staf KUI UNRAM.',
            en: 'Browse common answers before reaching out to our office.',
          },
          href: `/${faqSec?.slug || 'faq'}/`,
          order: 2,
          enabled: true,
        },
      ],
    },
  ];
}

export const defaultNavigation: NavGroupItem[] = buildDefaultNavigation();

export const defaultSiteContent: SiteContent = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  updatedAt: '2026-11-10T00:00:00.000Z',
  hero: {
    badge: {
      id: 'Pintu Gerbang Internasionalisasi UNRAM',
      en: "UNRAM's Gateway to the World",
    },
    titlePrefix: {
      id: 'Membuka Peluang Dunia dari',
      en: 'Unlocking Global Horizons from',
    },
    titleHighlight: {
      id: 'Lombok untuk Masa Depan Global',
      en: 'Lombok for an Interconnected Future',
    },
    subtitle: {
      id: 'KUI Universitas Mataram memfasilitasi pertukaran mahasiswa, kolaborasi riset internasional, dan kemitraan akademik lintas benua di Nusa Tenggara Barat.',
      en: 'The Office of International Affairs connects UNRAM students, faculty, and global research consortia from Lombok, West Nusa Tenggara.',
    },
    ctaStudy: {
      id: 'Kuliah di UNRAM',
      en: 'Study at UNRAM',
    },
    ctaPartner: {
      id: 'Kemitraan Institusi',
      en: 'Partner With Us',
    },
    trustPill: {
      id: 'TODO: replace (00+ Mitra Universitas Dunia • Akreditasi Unggul)',
      en: 'TODO: replace (00+ Global Partner Universities • Premier Accreditation)',
    },
    bgImage: '/images/hero-campus.jpg',
    bgImageAlt: {
      id: 'Gedung Rektorat dan Kantor Urusan Internasional Universitas Mataram, Lombok',
      en: 'Universitas Mataram Rectorate and Office of International Affairs Campus, Lombok',
    },
    isDecorative: false,
    mediaType: 'image',
    videoUrl: '',
    scrim: 'medium',
    focus: { x: 'center', y: 'center' },
  },
  admissionSteps: [
    {
      id: 'step-1',
      title: { id: 'Pilih Program Studi', en: 'Explore Study Programs' },
      desc: {
        id: 'Telusuri katalog program studi sarjana, pascasarjana, atau kursus singkat kebudayaan yang tersedia di UNRAM.',
        en: 'Browse undergraduate, postgraduate, or Indonesian language and culture immersion offerings at UNRAM.',
      },
    },
    {
      id: 'step-2',
      title: { id: 'Persiapan Dokumen', en: 'Prepare Requirements' },
      desc: {
        id: 'Siapkan transkrip nilai, sertifikat kemampuan bahasa Inggris/Indonesia, paspor berlaku minimal 24 bulan, dan surat rekomendasi.',
        en: 'Gather academic transcripts, English/Indonesian proficiency tests, a valid passport (min. 24 months), and letters of recommendation.',
      },
    },
    {
      id: 'step-3',
      title: { id: 'Pengajuan Berkas Online', en: 'Submit Online Dossier' },
      desc: {
        id: 'Kirimkan formulir pendaftaran dan kelengkapan dokumen melalui portal pendaftaran resmi KUI UNRAM.',
        en: 'Complete the official OIA UNRAM online registration form and upload certified digital copies of all required documents.',
      },
    },
    {
      id: 'step-4',
      title: { id: 'Izin Belajar & Kedatangan', en: 'Study Permit & Arrival' },
      desc: {
        id: 'Setelah Letter of Acceptance (LoA) terbit, tim KUI membantu penerbitan izin belajar Kemendikbudristek dan e-Visa (KITAS).',
        en: 'After the Letter of Acceptance (LoA) is issued, the OIA team assists with the Ministry of Education study permit and e-Visa (KITAS).',
      },
    },
  ],
  about: {
    kicker: { id: 'Tentang Kami', en: 'About Us' },
    title: {
      id: 'Menghubungkan Universitas Mataram dengan Komunitas Akademik Global',
      en: 'Connecting Universitas Mataram with the Global Academic Community',
    },
    description1: {
      id: 'Kantor Urusan Internasional (KUI) adalah unit kerja pelaksana di bawah Rektorat Universitas Mataram yang bertanggung jawab menginisiasi, mengembangkan, serta mengelola kerja sama akademik dan mobilitas internasional.',
      en: 'The Office of International Affairs (OIA) is the executive bureau under the Rectorate of Universitas Mataram entrusted with fostering, expanding, and overseeing international academic partnerships and cross-border mobility.',
    },
    description2: {
      id: 'Kami bertekad menjadikan UNRAM sebagai episentrum pendidikan tinggi berdaya saing global berbasis riset kepulauan dan kearifan lokal Nusa Tenggara Barat.',
      en: 'We are committed to establishing UNRAM as an archipelago-focused international research hub that champions local wisdom and sustainable tropical development.',
    },
    visionTitle: { id: 'Visi Internasional', en: 'Our Vision' },
    visionDesc: {
      id: 'Menjadi universitas berdaya saing global yang terkemuka dalam riset berbasis kepulauan dan inovasi berkelanjutan.',
      en: 'To be a globally competitive university eminent in island-based scientific innovation and sustainable development.',
    },
    missionTitle: { id: 'Misi Strategis', en: 'Our Mission' },
    missionItems: {
      id: [
        'Memperluas jejaring kemitraan dengan universitas dan lembaga riset bereputasi di seluruh benua.',
        'Meningkatkan partisipasi mahasiswa dan dosen UNRAM dalam program mobilitas, pertukaran, dan konferensi global.',
        'Memberikan layanan prima perizinan, imigrasi, dan pendampingan bagi mahasiswa serta peneliti internasional.',
        'Mendorong penyelenggaraan program studi bertaraf internasional dan riset kolaboratif lintas disiplin.',
      ],
      en: [
        'Broaden strategic academic consortia and research alliances across continents.',
        'Empower UNRAM faculty and students through outbound exchange, fellowships, and conferences.',
        'Deliver hospitality, legal study permits, and cultural concierge for incoming international scholars.',
        'Catalyze international curriculum accreditations and interdisciplinary collaborative research.',
      ],
    },
    messageTitle: { id: 'Pesan Kepala Kantor', en: 'Message from the Head of Office' },
    messageQuote: {
      id: 'Pintu gerbang kami senantiasa terbuka lebar bagi mahasiswa dan mitra dari seluruh penjuru dunia untuk berkarya dan bertumbuh bersama di Lombok.',
      en: 'Our gateway is widely open to global scholars, students, and research consortia wishing to collaborate and innovate in Lombok.',
    },
    messageAuthor: {
      id: 'TODO: replace (Nama Kepala Kantor, Ph.D.)',
      en: 'TODO: replace (Head of Office Name, Ph.D.)',
    },
    messageRole: {
      id: 'Kepala Kantor Urusan Internasional',
      en: 'Head of Office of International Affairs',
    },
    messageOffice: {
      id: 'Universitas Mataram',
      en: 'Universitas Mataram',
    },
    headPhoto: '/images/head-of-office.jpg',
  },
  stats: {
    kicker: { id: 'Capaian & Dampak', en: 'Global Footprint' },
    title: { id: 'Jejaring Internasional dalam Angka', en: 'International Impact in Numbers' },
    subtitle: {
      id: 'Komitmen nyata Universitas Mataram dalam membangun kolaborasi akademik terukur dan berkelanjutan.',
      en: 'Verifiable metrics driving UNRAM\'s sustained globalization and bilateral institutional engagements.',
    },
    items: [
      {
        id: 'partners',
        value: '45',
        suffix: '+',
        label: { id: 'Mitra Universitas Global', en: 'Global Partner Universities' },
        desc: { id: 'MoU & MoA aktif lintas 5 benua', en: 'Active MoUs across 5 continents' },
      },
      {
        id: 'countries',
        value: '18',
        suffix: '',
        label: { id: 'Negara Asal Kolaborasi', en: 'Countries Represented' },
        desc: { id: 'Asia, Eropa, Australia, & Amerika', en: 'Asia, Europe, Australia, & Americas' },
      },
      {
        id: 'students',
        value: '120',
        suffix: '+',
        label: { id: 'Mahasiswa Mobilitas / Tahun', en: 'Annual Mobility Scholars' },
        desc: { id: 'Program Inbound & Outbound (IISMA)', en: 'Inbound & Outbound cohorts' },
      },
      {
        id: 'programs',
        value: '14',
        suffix: '',
        label: { id: 'Program Internasional Aktif', en: 'Active Global Programs' },
        desc: { id: 'Gelar ganda, riset bersama, & BIPA', en: 'Joint research, BIPA, & dual degrees' },
      },
    ],
  },
  services: {
    kicker: { id: 'Layanan Kami', en: 'Our Services' },
    title: { id: 'Dukungan Komprehensif Mobilitas & Kemitraan', en: 'End-to-End International Support' },
    subtitle: {
      id: 'Fasilitas dan pendampingan menyeluruh bagi mahasiswa, dosen, serta calon institusi mitra internasional.',
      en: 'Dedicated administrative and concierge services tailored for international candidates, faculty, and institutional partners.',
    },
    items: [
      {
        id: 'inbound',
        title: { id: 'Mahasiswa Asing (Inbound)', en: 'Inbound International Students' },
        desc: {
          id: 'Penerimaan sarjana/pascasarjana, program non-gelar, kursus Bahasa Indonesia (BIPA), dan magang riset.',
          en: 'Full-degree admissions, short-term non-degree programs, BIPA language immersion, and research internships.',
        },
        href: '#admission',
      },
      {
        id: 'outbound',
        title: { id: 'Mobilitas Keluar (Outbound)', en: 'Outbound Mobility' },
        desc: {
          id: 'Fasilitasi program IISMA, pertukaran pelajar semesteran, konferensi pemuda global, dan magang luar negeri untuk mahasiswa UNRAM.',
          en: 'Endorsement and coaching for Indonesian International Student Mobility Awards (IISMA), overseas internships, and semester exchange.',
        },
        href: '#contact',
      },
      {
        id: 'partnerships',
        title: { id: 'Kemitraan & MoU', en: 'Partnerships & MoUs' },
        desc: {
          id: 'Inisiasi, perumusan, legalitas, serta evaluasi naskah kerja sama (MoU/MoA) dengan universitas dan lembaga mitra terkemuka dunia.',
          en: 'Initiation, legal drafting, ratification, and implementation monitoring for bilateral MoUs and MoAs with international universities.',
        },
        href: '#contact',
      },
      {
        id: 'scholarships',
        title: { id: 'Informasi Beasiswa', en: 'Scholarship Guidance' },
        desc: {
          id: 'Pusat informasi beasiswa mobilitas global (Erasmus+, MEXT, KNB, Fulbright, LPDP) dan pelatihan persiapan seleksi berkas.',
          en: 'Resource hub for worldwide scholarship opportunities (Erasmus+, MEXT, KNB Indonesia, Fulbright, LPDP) and application clinics.',
        },
        href: '#contact',
      },
      {
        id: 'scholars',
        title: { id: 'Visiting Scholar & Peneliti', en: 'Visiting Scholars & Researchers' },
        desc: {
          id: 'Penyambutan dan administrasi profesor tamu, peneliti internasional, serta kolaborasi riset saintifik di laboratorium UNRAM.',
          en: 'Administrative concierge, laboratory access coordination, and guest lecture management for visiting international faculty.',
        },
        href: '#contact',
      },
      {
        id: 'visa',
        title: { id: 'Layanan Izin Tinggal & Visa', en: 'Visa & Stay Permit Assistance' },
        desc: {
          id: 'Bantuan rekomendasi izin belajar (Study Permit Kemendikbudristek), visa tinggal terbatas (KITAS/e-ITAS), dan lapor kepolisian/imigrasi.',
          en: 'Formal support for study permits via the Ministry of Education, limited stay visas (e-ITAS/KITAS), and local immigration reporting.',
        },
        href: '#contact',
      },
    ],
  },
  faq: {
    kicker: { id: 'Tanya Jawab', en: 'Frequently Asked Questions' },
    title: { id: 'Pertanyaan yang Sering Diajukan', en: 'Everything You Need to Know' },
    subtitle: {
      id: 'Jawaban lengkap atas pertanyaan umum seputar studi internasional, beasiswa, dan prosedur tinggal di Lombok.',
      en: 'Direct answers to key inquiries regarding international admission, visa regulations, and student life in Lombok.',
    },
    items: [
      {
        id: '1',
        q: {
          id: 'Apakah Universitas Mataram menyediakan beasiswa untuk mahasiswa internasional?',
          en: 'Does Universitas Mataram offer scholarships for international students?',
        },
        a: {
          id: 'Ya, mahasiswa internasional dapat mendaftar melalui beasiswa Kemitraan Negara Berkembang (KNB) dari Pemerintah Indonesia, beasiswa bilateral, atau program bebas biaya kuliah parsial dari UNRAM sesuai kualifikasi akademik.',
          en: 'Yes, international students may apply through the Indonesian Government\'s Developing Countries Partnership (KNB) Scholarship, bilateral governmental grants, or selective UNRAM tuition waiver programs based on academic excellence.',
        },
      },
      {
        id: '2',
        q: {
          id: 'Bagaimana prosedur permohonan visa dan izin tinggal bagi mahasiswa asing?',
          en: 'What is the procedure for obtaining a student visa and stay permit?',
        },
        a: {
          id: 'Setelah diterima resmi, KUI UNRAM akan mengurus Rekomendasi Izin Belajar ke Kementerian. Selanjutnya, tim kami memandu proses permohonan e-Visa tinggal terbatas hingga kedatangan di Bandara Internasional Lombok.',
          en: 'Once admitted, OIA UNRAM assists in obtaining the mandatory Study Permit from the Ministry of Higher Education. We then guide you through the electronic limited-stay visa (e-ITAS) process prior to landing at Lombok International Airport.',
        },
      },
      {
        id: '3',
        q: {
          id: 'Apakah tersedia akomodasi atau asrama mahasiswa di sekitar kampus UNRAM?',
          en: 'Is on-campus or student accommodation provided near the university?',
        },
        a: {
          id: 'UNRAM menyediakan Asrama Mahasiswa (Rusunawa) di dalam area kampus dan staf KUI siap mendampingi pencarian tempat tinggal alternatif seperti kos atau homestay yang aman dan terjangkau di sekitar Kota Mataram.',
          en: 'UNRAM provides campus dormitories (Rusunawa), and our office helps international students find verified, budget-friendly off-campus private rooms and homestays within safe walking distance.',
        },
      },
      {
        id: '4',
        q: {
          id: 'Bagaimana mahasiswa UNRAM dapat mendaftar program pertukaran ke luar negeri (IISMA / Outbound)?',
          en: 'How can UNRAM domestic students apply for outbound exchange programs like IISMA?',
        },
        a: {
          id: 'Mahasiswa aktif UNRAM dapat memantau info seleksi di situs KUI, mengikuti workshop pembekalan, dan mengajukan rekomendasi resmi universitas ke kantor kami sebelum batas tenggat program nasional.',
          en: 'Enrolled UNRAM students can access eligibility guidelines on our portal, participate in preparation workshops, and request official institutional nomination letters from OIA UNRAM ahead of national deadlines.',
        },
      },
      {
        id: '5',
        q: {
          id: 'Bahasa apa yang digunakan dalam proses perkuliahan untuk mahasiswa internasional?',
          en: 'What is the primary language of instruction for international students?',
        },
        a: {
          id: 'Tersedia kelas internasional berbahasa pengantar Inggris untuk program studi tertentu. Bagi program reguler, UNRAM menyediakan kursus Bahasa Indonesia bagi Penutur Asing (BIPA) secara intensif.',
          en: 'Select degree programs offer English-taught courses. For regular Indonesian-language tracks, UNRAM delivers intensive Indonesian Language for Foreign Speakers (BIPA) preparatory classes.',
        },
      },
      {
        id: '6',
        q: {
          id: 'Bagaimana institusi luar negeri dapat menginisiasi penandatanganan MoU dengan UNRAM?',
          en: 'How can an overseas university or research body initiate an MoU with UNRAM?',
        },
        a: {
          id: 'Perwakilan institusi dapat mengirimkan draf proposal kerja sama dan surat pengantar melalui formulir kontak kami atau via email resmi KUI di io@unram.ac.id untuk ditindaklanjuti bagian hukum dan kerja sama.',
          en: 'Prospective institutions can submit a formal letter of intent and draft agreement via our contact form or directly to io@unram.ac.id for review by our Rectorate and Legal Partnerships bureau.',
        },
      },
    ],
  },
  contact: {
    addressContent: {
      id: 'Gedung Rektorat UNRAM Lantai 1, Jl. Majapahit No. 62, Mataram, Nusa Tenggara Barat 83125, Indonesia',
      en: 'UNRAM Rectorate Building, 1st Floor, Jl. Majapahit No. 62, Mataram, West Nusa Tenggara 83125, Indonesia',
    },
    emailValue: 'io@unram.ac.id',
    phoneValue: '+62 (370) 633007',
    hoursValue: {
      id: 'Senin - Jumat: 08.00 - 16.00 WITA (GMT+8)',
      en: 'Monday – Friday: 08:00 – 16:00 WITA (GMT+8)',
    },
    mapUrl: 'https://maps.google.com/maps?q=Universitas%20Mataram%20Jl.%20Majapahit%20No.62&t=&z=15&ie=UTF8&iwloc=&output=embed',
    socialInstagram: 'https://instagram.com/io_unram',
    socialLinkedin: 'https://linkedin.com/school/universitas-mataram',
    socialYoutube: 'https://youtube.com/@universitasmataram',
    socialWhatsapp: 'https://wa.me/6281234567890',
  },
  guides: defaultGuides,
  news: defaultNews,
  partners: defaultPartners,
  quickLinks: defaultQuickLinks,
  audiences: defaultAudiences,
  navigation: defaultNavigation,
};
