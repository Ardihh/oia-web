interface AnimatedCounterProps {
  value: string | number;
  suffix?: string;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  suffix = '',
  className = '',
}: AnimatedCounterProps) {
  const numeric = parseInt(String(value).replace(/[^0-9]/g, ''), 10);
  const formatted = Number.isNaN(numeric) ? String(value) : numeric.toLocaleString('id-ID');

  return (
    <span className={`tabular-nums ${className}`}>
      <span>{formatted}</span>
      {suffix && <span className="ml-0.5">{suffix}</span>}
    </span>
  );
}
