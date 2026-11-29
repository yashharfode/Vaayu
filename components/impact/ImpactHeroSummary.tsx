'use client';

import { ModeComparison } from '@/types/impact';
import { formatTimeDelta } from '@/lib/utils/formatters';

interface ImpactHeroSummaryProps {
  recommendedOption: ModeComparison;
  baselineComparison: ModeComparison;
}

/**
 * Quantified commute savings banner with Car vs. Metro visual emission bars.
 */
export function ImpactHeroSummary({
  recommendedOption,
  baselineComparison,
}: ImpactHeroSummaryProps) {
  const recommendedWidthPct = Math.max(
    6,
    Math.min(100, (recommendedOption.co2EmittedKg / (baselineComparison.co2EmittedKg || 1)) * 100)
  );

  return (
    <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-900/90 p-6 backdrop-blur-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
            QUANTIFIED ENVIRONMENTAL SAVINGS
          </span>
          <h2 id="impact-heading" className="text-xl md:text-2xl font-bold text-white tracking-tight">
            Your Commute Impact
          </h2>
          <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
            Choosing public electrified transit over driving alone directly reduces urban emissions and avoids direct toxic roadside exposure.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0" aria-live="polite" aria-atomic="true">
          <div className="rounded-xl bg-slate-800/60 p-3 text-center border border-slate-700/60">
            <span className="text-[10px] text-slate-400 block font-medium">CO₂ Avoided</span>
            <span className="text-xl font-black text-emerald-400 font-mono">
              ~{recommendedOption.co2AvoidedKg} kg
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Estimated</span>
          </div>

          <div className="rounded-xl bg-slate-800/60 p-3 text-center border border-slate-700/60">
            <span className="text-[10px] text-slate-400 block font-medium">Money Saved</span>
            <span className="text-xl font-black text-amber-300 font-mono">
              ₹{recommendedOption.monetarySavingsINR}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Estimated</span>
          </div>

          <div className="rounded-xl bg-slate-800/60 p-3 text-center border border-slate-700/60">
            <span className="text-[10px] text-slate-400 block font-medium">Time Delta</span>
            <span className="text-xl font-black text-slate-200 font-mono">
              {formatTimeDelta(recommendedOption.travelTimeDeltaMinutes)}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Vs usual car</span>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400 font-medium">
              Your Usual Commute ({baselineComparison.modeName}):
            </span>
            <span className="text-slate-200 font-mono">{baselineComparison.co2EmittedKg} kg CO₂</span>
          </div>
          <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden" aria-hidden="true">
            <div className="h-full bg-rose-500/80 rounded-full w-full" />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-emerald-400 font-medium">Recommended Choice (Metro / Rail):</span>
            <span className="text-emerald-300 font-mono">{recommendedOption.co2EmittedKg} kg CO₂</span>
          </div>
          <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden" aria-hidden="true">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all duration-700"
              style={{ width: `${recommendedWidthPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
