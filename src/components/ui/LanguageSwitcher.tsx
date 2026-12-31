'use client';

import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  className?: string;
  tone?: 'light' | 'dark';
}

export function LanguageSwitcher({ className, tone = 'light' }: LanguageSwitcherProps) {
  const currentLocale = useLocale();

  const switchLocale = (newLocale: string) => {
    if (newLocale === currentLocale) return;
    if (typeof window === 'undefined') return;

    const pathname = window.location.pathname || '/';
    const search = window.location.search || '';
    const hash = window.location.hash || '';

    const segments = pathname.split('/').filter(Boolean);

    let newPath = '';
    if (segments.length > 0 && (segments[0] === 'en' || segments[0] === 'id')) {
      segments[0] = newLocale;
      newPath = '/' + segments.join('/');
      if (pathname.endsWith('/') && !newPath.endsWith('/')) {
        newPath += '/';
      }
    } else {
      newPath = `/${newLocale}${pathname.startsWith('/') ? pathname : '/' + pathname}`;
    }

    window.location.href = `${newPath}${search}${hash}`;
  };

  const isDarkBg = tone === 'dark';

  return (
    <div
      className={cn('inline-flex items-center gap-1.5 text-[13px] tracking-wider', className)}
      role="group"
      aria-label="Language selection"
    >
      <button
        type="button"
        onClick={() => switchLocale('en')}
        className={cn(
          'px-1.5 py-1 min-h-[36px] min-w-[32px] inline-flex items-center justify-center rounded-[4px]',
          currentLocale === 'en'
            ? isDarkBg
              ? 'font-semibold text-paper underline underline-offset-4 decoration-2 decoration-accent'
              : 'font-semibold text-ink underline underline-offset-4 decoration-2 decoration-unram-600'
            : isDarkBg
              ? 'font-normal text-blue-200 hover:text-paper'
              : 'font-normal text-ink-soft hover:text-ink'
        )}
        aria-pressed={currentLocale === 'en'}
        aria-label="Select English"
      >
        EN
      </button>
      <span className={isDarkBg ? 'text-blue-400/60 font-light' : 'text-hairline font-light'} aria-hidden="true">
        /
      </span>
      <button
        type="button"
        onClick={() => switchLocale('id')}
        className={cn(
          'px-1.5 py-1 min-h-[36px] min-w-[32px] inline-flex items-center justify-center rounded-[4px]',
          currentLocale === 'id'
            ? isDarkBg
              ? 'font-semibold text-paper underline underline-offset-4 decoration-2 decoration-accent'
              : 'font-semibold text-ink underline underline-offset-4 decoration-2 decoration-unram-600'
            : isDarkBg
              ? 'font-normal text-blue-200 hover:text-paper'
              : 'font-normal text-ink-soft hover:text-ink'
        )}
        aria-pressed={currentLocale === 'id'}
        aria-label="Pilih Bahasa Indonesia"
      >
        ID
      </button>
    </div>
  );
}
