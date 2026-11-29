'use client';

import { ShieldAlert } from 'lucide-react';

interface SevereAdvisoryStripProps {
  onViewPlan: () => void;
}

/**
 * Calm, authoritative severe smog advisory strip rendered when AQI >= 400.
 */
export function SevereAdvisoryStrip({ onViewPlan }: SevereAdvisoryStripProps) {
  return (
    <div
      role="region"
      aria-label="Severe Air Quality Advisory"
      className="rounded-2xl border border-[#7e469c]/60 bg-[#7e469c]/15 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
    >
      <div className="flex items-center gap-2 text-white">
        <ShieldAlert className="h-4 w-4 text-[#d8b4fe] shrink-0" aria-hidden="true" />
        <span className="font-medium">Severe smog active — minimize outdoor activity.</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onViewPlan}
          className="rounded-full bg-[#9be564] text-[#0e100f] px-3 py-1 text-[11px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          Safety Plan
        </button>
        <a
          href="https://cpcb.nic.in/grap-action-plan/"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-[#3a3f3b] px-3 py-1 text-[11px] text-[#d4dad6] hover:text-white transition-colors"
        >
          CPCB Advisory
        </a>
      </div>
    </div>
  );
}
