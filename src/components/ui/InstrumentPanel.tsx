import React from 'react';
import { OperatingRegion } from '../../types/bjt';

export function RegionBadge({ region }: { region: OperatingRegion }) {
  const styles: Record<OperatingRegion, { bg: string; text: string; dot: string; label: string }> = {
    cutoff: {
      bg: 'bg-rose-500/12 border-rose-500/35',
      text: 'text-rose-600 dark:text-rose-400',
      dot: 'bg-rose-500',
      label: 'Cut-off',
    },
    active: {
      bg: 'bg-emerald-500/12 border-emerald-500/35',
      text: 'text-emerald-700 dark:text-emerald-400',
      dot: 'bg-emerald-500',
      label: 'Forward Active',
    },
    saturation: {
      bg: 'bg-amber-500/12 border-amber-500/35',
      text: 'text-amber-700 dark:text-amber-400',
      dot: 'bg-amber-500',
      label: 'Saturation',
    },
    'reverse-active': {
      bg: 'bg-indigo-500/12 border-indigo-500/35',
      text: 'text-indigo-700 dark:text-indigo-400',
      dot: 'bg-indigo-500',
      label: 'Reverse Active',
    },
    transition: {
      bg: 'bg-sky-500/12 border-sky-500/35',
      text: 'text-sky-700 dark:text-sky-400',
      dot: 'bg-sky-500',
      label: 'Bias Transition',
    },
  };

  const s = styles[region];

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded border text-xs font-mono font-medium tracking-wide whitespace-nowrap ${s.bg} ${s.text}`}
    >
      <span className={`w-2 h-2 rounded-full shrink-0 ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function MeterReadout({
  label,
  value,
  unit,
  accent = 'neutral',
  subtext,
}: {
  label: string;
  value: string;
  unit: string;
  accent?: 'orange' | 'blue' | 'emerald' | 'neutral';
  subtext?: string;
}) {
  const accentColors = {
    orange: 'text-[#42d7f5]',
    blue: 'text-[#5a92ff] dark:text-[#42d7f5]',
    emerald: 'text-emerald-600 dark:text-emerald-400',
    neutral: 'text-[var(--text-primary)]',
  };

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-4 py-3.5 flex flex-col justify-between gap-2 min-w-0">
      <div className="flex items-center justify-between gap-2 min-w-0">
        <span className="text-xs font-medium text-[var(--text-muted)] leading-snug">
          {label}
        </span>
        {subtext && (
          <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
            {subtext}
          </span>
        )}
      </div>
      <div className="flex items-baseline gap-1.5 min-w-0">
        <span
          className={`text-xl sm:text-2xl font-mono font-semibold tabular-nums leading-none ${accentColors[accent]}`}
        >
          {value}
        </span>
        <span className="text-xs font-mono text-[var(--text-secondary)] shrink-0">{unit}</span>
      </div>
    </div>
  );
}

export function PanelHeader({
  code,
  title,
  subtitle,
  right,
}: {
  code?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          {code && (
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-[var(--text-secondary)] shrink-0">
              {code}
            </span>
          )}
          <h2 className="lab-card-title">{title}</h2>
        </div>
        {subtitle && <p className="lab-desc">{subtitle}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2 shrink-0">{right}</div>}
    </div>
  );
}

export function PageHeader({
  code,
  title,
  subtitle,
  status,
  right,
}: {
  code?: string;
  title: string;
  subtitle?: string;
  status?: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <header className="lab-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          {code && (
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-[#42d7f5]/12 text-[#42d7f5] border border-[#42d7f5]/30 font-medium">
              {code}
            </span>
          )}
          {status}
        </div>
        <h1 className="lab-page-title">{title.split(" ").slice(0, -1).join(" ")} <span className="text-[#42d7f5]">{title.split(" ").pop()}</span></h1>
        {subtitle && <p className="lab-desc max-w-3xl">{subtitle}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{right}</div>}
    </header>
  );
}
