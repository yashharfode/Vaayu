'use client';

import { useState } from 'react';
import { TransportMode } from '@/types/userProfile';
import { useTripImpact, TripPriorityFilter } from '@/hooks/useTripImpact';
import { TripModeCard } from './TripModeCard';
import { ImpactHeroSummary } from './ImpactHeroSummary';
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

  return (
    <section aria-labelledby="impact-heading" className="space-y-6">
      <ImpactHeroSummary
        recommendedOption={recommendedOption}
        baselineComparison={baselineComparison}
      />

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
