import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind CSS class names deterministically without conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export {
  formatNumber,
  formatCurrencyINR,
  formatMinutesAgo,
  formatTimeDelta,
  AQI_CATEGORY_PILL_STYLES,
  ACTION_PRIORITY_BADGE_STYLES,
  PLANNER_STATUS_BADGE_STYLES,
} from './utils/formatters';
