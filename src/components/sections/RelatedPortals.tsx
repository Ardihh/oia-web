import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Container } from '@/components/ui/Container';

interface RelatedPortalsProps {
  locale: string;
}

export function RelatedPortals({ locale }: RelatedPortalsProps) {
  const isEn = locale === 'en';

  const externalServices = [
    {
      href: 'https://unram.ac.id',
      label: isEn ? 'Universitas Mataram Official Site' : 'Situs Utama Universitas Mataram',
    },
    {
      href: 'https://siakad.unram.ac.id',
      label: isEn ? 'Academic Information System (SIAKAD)' : 'Sistem Informasi Akademik (SIAKAD)',
    },
    {
      href: 'https://library.unram.ac.id',
      label: isEn ? 'UNRAM Central Library' : 'Perpustakaan Pusat UNRAM',
    },
    {
      href: 'https://lppm.unram.ac.id',
      label: isEn ? 'Research & Community Service (LPPM)' : 'Lembaga Penelitian & Pengabdian (LPPM)',
    },
  ];

  const internalServices = [
    {
      href: `/${locale}/services/`,
      label: isEn ? 'All OIA International Services' : 'Semua Layanan Internasional KUI',
    },
    {
      href: `/${locale}/faq/`,
      label: isEn ? 'Frequently Asked Questions (FAQ)' : 'Tanya Jawab Umum (FAQ)',
    },
  ];

  return (
    <section
      aria-labelledby="related-links-heading"
      className="py-10 sm:py-12 bg-surface border-b border-hairline"
    >
      <Container>
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="lg:w-1/3">
            <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-ink-soft mb-1">
              {isEn ? 'University Services' : 'Layanan Universitas'}
            </p>
            <h2
              id="related-links-heading"
              className="font-serif text-2xl font-normal text-ink leading-tight"
            >
              {isEn ? 'Related Links' : 'Tautan Terkait'}
            </h2>
          </div>

          <div className="lg:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 border-t lg:border-t-0 border-hairline pt-4 lg:pt-0">
            {externalServices.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 min-h-[44px] py-2.5 border-b border-hairline text-sm font-medium text-ink hover:text-unram-600 hover:underline underline-offset-4"
              >
                <span>{item.label}</span>
                <ExternalLink className="w-4 h-4 text-ink-soft flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </a>
            ))}

            {internalServices.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-2 min-h-[44px] py-2.5 border-b border-hairline text-sm font-medium text-unram-600 hover:text-unram-700 hover:underline underline-offset-4"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
