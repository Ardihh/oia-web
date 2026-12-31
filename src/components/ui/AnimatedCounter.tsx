'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface AnimatedCounterProps {
  value: string | number;
  suffix?: string;
  duration?: number;
  locale?: string;
  className?: string;
}

interface ParsedCounter {
  isNumeric: boolean;
  target: number;
  decimals: number;
  raw: string;
}

function parseCounterValue(value: string | number): ParsedCounter {
  const raw = String(value ?? '').trim();
  if (!raw) {
    return { isNumeric: false, target: 0, decimals: 0, raw: '' };
  }

  const normalized = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)
    ? raw.replace(/,/g, '')
    : raw;

  if (!/^[+-]?\d+(\.\d+)?$/.test(normalized)) {
    return { isNumeric: false, target: 0, decimals: 0, raw };
  }

  const target = Number(normalized);
  if (!Number.isFinite(target)) {
    return { isNumeric: false, target: 0, decimals: 0, raw };
  }

  const dotIdx = normalized.indexOf('.');
  const decimals = dotIdx >= 0 ? normalized.length - dotIdx - 1 : 0;
  return { isNumeric: true, target, decimals, raw };
}

function formatCounterNumber(num: number, decimals: number, localeTag: string): string {
  return num.toLocaleString(localeTag, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Counts a numeric metric from 0 to target once on viewport entry using IntersectionObserver
 * and cubic requestAnimationFrame (~1.4s). Renders the final value in SSR HTML to
 * keep crawlers/no-JS accurate and resets synchronously before first paint when animating.
 */
export function AnimatedCounter({
  value,
  suffix = '',
  duration = 1.4,
  locale = 'id',
  className = '',
}: AnimatedCounterProps) {
  const parsed = parseCounterValue(value);
  const [displayValue, setDisplayValue] = useState<number>(parsed.target);
  const ref = useRef<HTMLSpanElement | null>(null);
  const hasCompletedRef = useRef(false);

  // Reset completion tracking cleanly only when the underlying target changes
  useEffect(() => {
    hasCompletedRef.current = false;
    setDisplayValue(parsed.target);
  }, [parsed.target, parsed.decimals, parsed.isNumeric]);

  // Runs synchronously before first client paint (after matching SSR hydration) to avoid final->0 flash
  useIsomorphicLayoutEffect(() => {
    if (!parsed.isNumeric || parsed.target === 0 || hasCompletedRef.current) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    );

    if (reduceMotion || saveData) {
      hasCompletedRef.current = true;
      setDisplayValue(parsed.target);
      return;
    }

    setDisplayValue(0);

    const el = ref.current;
    if (!el) return;

    let rafId = 0;
    let started = false;

    const startCount = () => {
      if (started || hasCompletedRef.current) return;
      started = true;
      const durationMs = Math.max(200, duration * 1000);
      let startTime: number | null = null;

      const step = (timestamp: number) => {
        if (startTime === null) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = eased * parsed.target;
        const nextVal =
          parsed.decimals > 0
            ? Number(current.toFixed(parsed.decimals))
            : Math.round(current);

        setDisplayValue(nextVal);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          hasCompletedRef.current = true;
          setDisplayValue(parsed.target);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          startCount();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [parsed.isNumeric, parsed.target, parsed.decimals, duration]);

  if (!parsed.isNumeric) {
    return (
      <span ref={ref} className={`tabular-nums ${className}`}>
        <span>{parsed.raw}</span>
        {suffix && <span className="ml-0.5">{suffix}</span>}
      </span>
    );
  }

  const localeTag = locale === 'en' ? 'en-US' : 'id-ID';
  const finalFormatted = formatCounterNumber(parsed.target, parsed.decimals, localeTag);
  const visibleFormatted = formatCounterNumber(displayValue, parsed.decimals, localeTag);
  const fullScreenReaderText = suffix ? `${finalFormatted}${suffix}` : finalFormatted;
  const minWidthCh = Math.max(1, finalFormatted.length);

  return (
    <span ref={ref} className={`inline-flex items-baseline tabular-nums ${className}`}>
      <span className="sr-only">{fullScreenReaderText}</span>
      <span
        aria-hidden="true"
        style={{ minWidth: `${minWidthCh}ch` }}
        className="inline-block text-left"
      >
        {visibleFormatted}
      </span>
      {suffix && (
        <span aria-hidden="true" className="ml-0.5">
          {suffix}
        </span>
      )}
    </span>
  );
}
