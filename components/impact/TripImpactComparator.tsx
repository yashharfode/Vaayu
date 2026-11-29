'use client';

import { useState } from 'react';
import { TransportMode } from '@/types/userProfile';
import { useTripImpact, TripPriorityFilter } from '@/hooks/useTripImpact';
import { formatTimeDelta } from '@/lib/utils/formatters';
import { TripModeCard } from './TripModeCard';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface TripImpactComparatorProps {
  initialDistanceKm?: number;
  initialMode?: TransportMode;
  currentAQI?: number;
}

const PRIORITY_TABS: ReadonlyArray<{ id: TripPriorityFilter; label: string }> = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'lowest_emissions', label: 'Lowest Carbon' },
  { id: 'lowest_cost', label: 'Lowest Cost' },
  { id: 'fastest', label: 'Fastest' },
];

/**
 * Interactive commute impact and mode comparator showing quantified CO₂,
 * cost, time, and exposure differences across Indian urban transit options.
 */
export function TripImpactComparator({
  initialDistanceKm = 10,
  initialMode = 'petrol_car',
  currentAQI = 415,
}: TripImpactComparatorProps) {
  const {
    distanceKm,
    setDistanceKm,
    priorityFilter,
    setPriorityFilter,
    impactResult,
    sortedComparisons,
    baselineComparison,
  } = useTripImpact(initialDistanceKm, initialMode, currentAQI);

  const [showMethodology, setShowMethodology] = useState<boolean>(false);
  const recommendedOption = impactResult.recommendedOption;

  const recommendedWidthPct = Math.max(
    6,
    Math.min(100, (recommendedOption.co2EmittedKg / (baselineComparison.co2EmittedKg || 1)) * 100)
  );

  return (
    <section aria-labelledby="impact-heading" className="space-y-6">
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

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">How Should You Travel?</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulate travel alternatives for your typical urban route.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="trip-distance-slider" className="text-xs text-slate-400">
              One-way distance:
            </label>
            <input
              id="trip-distance-slider"
              type="range"
              min="1"
              max="40"
              step="1"
              value={distanceKm}
              aria-label="Trip distance in kilometers"
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg w-32"
            />
            <span className="text-sm font-bold text-cyan-400 font-mono w-14 text-right">
              {distanceKm} km
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80 text-xs">
          <span className="text-slate-400 font-medium">Prioritize:</span>
          {PRIORITY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={priorityFilter === tab.id}
              onClick={() => setPriorityFilter(tab.id)}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                priorityFilter === tab.id
                  ? 'bg-slate-800 text-cyan-300 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {sortedComparisons.slice(0, 4).map((c) => (
            <TripModeCard
              key={c.mode}
              comparison={c}
              isRecommended={c.mode === recommendedOption.mode}
            />
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3.5">
        <button
          type="button"
          aria-expanded={showMethodology}
          aria-controls="impact-methodology-panel"
          onClick={() => setShowMethodology(!showMethodology)}
          className="flex w-full items-center justify-between text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            How was this calculated? Transparent Methodology (ARAI &amp; CPCB Emission Factors)
          </span>
          {showMethodology ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        {showMethodology && (
          <div
            id="impact-methodology-panel"
            className="mt-3 pt-3 border-t border-slate-800 space-y-2 text-xs text-slate-400 animate-in fade-in duration-200"
          >
            <p>
              Calculations reference <strong>ARAI (Automotive Research Association of India)</strong> factors: Petrol ICE car @ ~142 g CO₂/km; Delhi Metro @ ~8.5 g CO₂/passenger-km; CNG bus @ ~26 g CO₂/passenger-km. All values are scientific approximations labeled as <em>Estimated</em>.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
