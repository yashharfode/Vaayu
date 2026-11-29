import { AQICategory } from '@/types/airQuality';
import { ActionPriority, DayPlanSlot } from '@/types/recommendation';

/**
 * Formats a numeric value using Indian locale grouping.
 */
export function formatNumber(val: number, decimals: number = 1): string {
  return Number(val.toFixed(decimals)).toLocaleString('en-IN');
}

/**
 * Formats an INR monetary value with zero decimal places.
 */
export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Converts a freshness duration in seconds into a compact human-readable minute count.
 */
export function formatMinutesAgo(freshnessSeconds: number): number {
  return Math.max(1, Math.round(freshnessSeconds / 60));
}

/**
 * Formats a signed travel-time delta in minutes (e.g., "+7m" or "-15m").
 */
export function formatTimeDelta(minutes: number): string {
  return minutes > 0 ? `+${minutes}m` : `${minutes}m`;
}

/**
 * Pill visual styles mapped by Indian NAQI category.
 */
export const AQI_CATEGORY_PILL_STYLES: Record<AQICategory, string> = {
  Good: 'bg-[#9be564] text-[#0e100f]',
  Satisfactory: 'bg-[#9be564] text-[#0e100f]',
  Moderate: 'bg-[#eab308] text-[#0e100f]',
  Poor: 'bg-[#f97316] text-[#0e100f]',
  'Very Poor': 'bg-[#7e469c] text-white',
  Severe: 'bg-[#7e469c] text-white',
};

/**
 * Priority badge metadata mapped by action priority level.
 */
export const ACTION_PRIORITY_BADGE_STYLES: Record<
  ActionPriority,
  { label: string; className: string }
> = {
  critical: {
    label: 'Critical',
    className: 'bg-[#7e469c]/30 text-[#e9d5ff] border border-[#7e469c]/50',
  },
  high: {
    label: 'High',
    className: 'bg-[#eab308]/20 text-[#fde047] border border-[#eab308]/40',
  },
  medium: {
    label: 'Recommended',
    className: 'bg-[#232724] text-[#d4dad6]',
  },
  low: {
    label: 'Consider',
    className: 'bg-[#232724] text-[#8f9691]',
  },
};

/**
 * Timeline status pill styles mapped by day-planner slot status.
 */
export const PLANNER_STATUS_BADGE_STYLES: Record<
  DayPlanSlot['status'],
  { label: string; className: string }
> = {
  avoid: {
    label: 'Hazard Window',
    className: 'bg-rose-950 text-rose-300 border border-rose-800/80',
  },
  caution: {
    label: 'Caution',
    className: 'bg-amber-950 text-amber-300 border border-amber-800/80',
  },
  recommended: {
    label: 'Safe Window',
    className: 'bg-emerald-950 text-emerald-300 border border-emerald-800/80',
  },
};
