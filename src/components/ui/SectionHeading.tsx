import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  as?: 'h1' | 'h2';
  align?: 'left' | 'center';
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  kicker,
  title,
  subtitle,
  as = 'h2',
  align = 'left',
  light = false,
  className,
}: SectionHeadingProps) {
  const HeadingTag = as;

  return (
    <div
      className={cn(
        'max-w-3xl',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className
      )}
    >
      {kicker && (
        <p
          className={cn(
            'text-[13px] font-medium uppercase tracking-[0.12em] mb-2',
            light ? 'text-blue-200' : 'text-ink-soft'
          )}
        >
          {kicker}
        </p>
      )}
      <HeadingTag
        className={cn(
          'font-serif text-3xl sm:text-4xl lg:text-[40px] font-normal leading-[1.15] tracking-[-0.02em]',
          light ? 'text-paper' : 'text-ink'
        )}
      >
        {title}
      </HeadingTag>
      {subtitle && (
        <p
          className={cn(
            'mt-3 text-sm sm:text-base leading-[1.6] max-w-[68ch] line-clamp-2',
            light ? 'text-blue-200' : 'text-ink-soft'
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
