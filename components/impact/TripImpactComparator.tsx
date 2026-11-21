'use client';

import React, { useState, useMemo } from 'react';
import { calculateTripImpact } from '@/lib/impact/calculator';
import { TransportMode } from '@/types/userProfile';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  Car,
  Bike,
  Train,
  Bus,
  Zap,
  Footprints,
  Leaf,
  IndianRupee,
  Clock,
  Shield,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface TripImpactComparatorProps {
  initialDistanceKm?: number;
  initialMode?: TransportMode;
  currentAQI?: number;
}

export function TripImpactComparator({
  initialDistanceKm = 12,
  initialMode = 'petrol_car',
  currentAQI = 320,
}: TripImpactComparatorProps) {
  const [distanceKm, setDistanceKm] = useState<number>(initialDistanceKm);
  const [baselineMode, setBaselineMode] = useState<TransportMode>(initialMode);
  const [priorityFilter, setPriorityFilter] = useState<'lowest_emissions' | 'lowest_cost' | 'fastest' | 'balanced'>('balanced');
  const [showMethodology, setShowMethodology] = useState<boolean>(false);

  const impactResult = useMemo(() => {
    return calculateTripImpact(distanceKm, baselineMode, currentAQI);
  }, [distanceKm, baselineMode, currentAQI]);

  const sortedComparisons = useMemo(() => {
    const list = [...impactResult.comparisons];
    if (priorityFilter === 'lowest_emissions') {
      return list.sort((a, b) => a.co2EmittedKg - b.co2EmittedKg);
    }
    if (priorityFilter === 'lowest_cost') {
      return list.sort((a, b) => a.monetaryCostINR - b.monetaryCostINR);
    }
    if (priorityFilter === 'fastest') {
      return list.sort((a, b) => a.travelTimeMinutes - b.travelTimeMinutes);
    }
    // Balanced: Prioritize lower emissions while keeping reasonable time
    return list.sort((a, b) => {
      const scoreA = a.co2EmittedKg * 20 + a.travelTimeMinutes * 0.5 + a.monetaryCostINR * 0.2;
      const scoreB = b.co2EmittedKg * 20 + b.travelTimeMinutes * 0.5 + b.monetaryCostINR * 0.2;
      return scoreA - scoreB;
    });
  }, [impactResult, priorityFilter]);

  const getModeIcon = (mode: TransportMode) => {
    switch (mode) {
      case 'petrol_car':
      case 'diesel_car':
      case 'ev_car':
        return <Car className="h-5 w-5" />;
      case 'petrol_bike':
        return <Bike className="h-5 w-5" />;
      case 'ev_scooter':
        return <Zap className="h-5 w-5 text-amber-400" />;
      case 'metro':
        return <Train className="h-5 w-5 text-cyan-400" />;
      case 'bus':
        return <Bus className="h-5 w-5 text-emerald-400" />;
      case 'walking_cycling':
        return <Footprints className="h-5 w-5 text-lime-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md space-y-6">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            Deterministic Decision Support Engine
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-1">
            Compare Travel Options & Quantify Personal Impact
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Every choice changes your toxic particulate exposure and your environmental contribution.
            All emissions calculations are deterministic and based on ARAI/CPCB factors.
          </p>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-800">
          {/* Trip Distance Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="distance-slider" className="text-sm font-semibold text-slate-200">
                One-Way Trip Distance
              </label>
              <span className="text-lg font-bold text-cyan-400 font-mono">
                {distanceKm} km
              </span>
            </div>
            <input
              id="distance-slider"
              type="range"
              min="1"
              max="50"
              step="1"
              value={distanceKm}
              aria-label="Trip Distance in kilometers"
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>1 km (Hyperlocal)</span>
              <span>15 km (Typical Metro Trip)</span>
              <span>50 km (NCR Commute)</span>
            </div>
          </div>

          {/* Baseline Mode Selector */}
          <div className="space-y-2">
            <label htmlFor="baseline-select" className="text-sm font-semibold text-slate-200">
              Your Usual / Baseline Vehicle
            </label>
            <select
              id="baseline-select"
              value={baselineMode}
              onChange={(e) => setBaselineMode(e.target.value as TransportMode)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
            >
              <option value="petrol_car">Personal Petrol Car (Sedan/Hatchback)</option>
              <option value="diesel_car">Personal Diesel Car (SUV/Diesel)</option>
              <option value="petrol_bike">Motorcycle / Scooter (Petrol 2W)</option>
              <option value="ev_scooter">Electric Two-Wheeler (EV)</option>
              <option value="ev_car">Electric Car (EV)</option>
              <option value="bus">City Bus</option>
              <option value="metro">Delhi Metro / Urban Rail</option>
            </select>
            <p className="text-[11px] text-slate-400">
              Calculates savings and exposure difference relative to this baseline vehicle.
            </p>
          </div>
        </div>

        {/* Priority Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <span className="text-xs font-semibold text-slate-300">
            Sort by Your Personal Priority:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'balanced', label: 'Balanced Choice' },
              { id: 'lowest_emissions', label: 'Lowest Carbon' },
              { id: 'lowest_cost', label: 'Lowest Cost' },
              { id: 'fastest', label: 'Fastest Travel' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPriorityFilter(tab.id as typeof priorityFilter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  priorityFilter === tab.id
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                    : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {sortedComparisons.map((c) => {
          const isRecommended = c.mode === impactResult.recommendedOption.mode;
          const isBaseline = c.isBaseline;

          return (
            <Card
              key={c.mode}
              className={`relative flex flex-col justify-between transition-all hover:scale-[1.01] ${
                isRecommended
                  ? 'border-2 border-emerald-500 bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950/20 shadow-lg shadow-emerald-950/40'
                  : isBaseline
                  ? 'border-slate-700 bg-slate-900/90'
                  : 'border-slate-800/80 bg-slate-900/60'
              }`}
            >
              <div>
                {/* Card Top Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-slate-800 p-2 text-slate-200">
                      {getModeIcon(c.mode)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white leading-tight">
                        {c.modeName}
                      </h3>
                      {isBaseline && (
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">
                          (Your Baseline)
                        </span>
                      )}
                    </div>
                  </div>

                  {isRecommended && (
                    <Badge variant="good" className="text-[10px] px-2 py-0.5">
                      VAAYU Pick
                    </Badge>
                  )}
                </div>

                {/* Metrics Breakdown */}
                <div className="mt-4 space-y-3">
                  {/* CO2 Impact */}
                  <div className="rounded-xl bg-slate-800/40 p-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Leaf className="h-3.5 w-3.5 text-emerald-400" />
                        Carbon Emitted:
                      </span>
                      <span className="font-bold text-white font-mono">
                        {c.co2EmittedKg} kg CO₂
                      </span>
                    </div>

                    {!isBaseline && c.co2AvoidedKg > 0 && (
                      <div className="mt-1 flex items-center justify-between text-[11px] text-emerald-400 font-medium">
                        <span>Avoids vs Baseline:</span>
                        <span>~{c.co2AvoidedKg} kg CO₂ saved</span>
                      </div>
                    )}
                  </div>

                  {/* Monetary Cost */}
                  <div className="rounded-xl bg-slate-800/40 p-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <IndianRupee className="h-3.5 w-3.5 text-amber-400" />
                        Estimated Cost:
                      </span>
                      <span className="font-bold text-white font-mono">
                        ₹{c.monetaryCostINR}
                      </span>
                    </div>

                    {!isBaseline && c.monetarySavingsINR > 0 && (
                      <div className="mt-1 flex items-center justify-between text-[11px] text-amber-400 font-medium">
                        <span>Pocket Savings:</span>
                        <span>₹{c.monetarySavingsINR} saved</span>
                      </div>
                    )}
                  </div>

                  {/* Travel Time */}
                  <div className="rounded-xl bg-slate-800/40 p-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-cyan-400" />
                        Travel Time:
                      </span>
                      <span className="font-bold text-white font-mono">
                        ~{c.travelTimeMinutes} mins
                      </span>
                    </div>

                    {!isBaseline && (
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Time Difference:</span>
                        <span className={c.travelTimeDeltaMinutes <= 0 ? 'text-emerald-400 font-medium' : 'text-slate-300'}>
                          {c.travelTimeDeltaMinutes > 0 ? `+${c.travelTimeDeltaMinutes} min` : `${c.travelTimeDeltaMinutes} min`}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Health Inhalation Risk Badge */}
                  <div className="pt-1">
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <Shield className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="text-slate-400">Exposure Profile:</span>
                    </div>
                    <p className={`mt-0.5 text-xs font-semibold ${
                      c.healthExposureScore.includes('Very Safe')
                        ? 'text-emerald-400'
                        : c.healthExposureScore.includes('High')
                        ? 'text-rose-400'
                        : 'text-amber-400'
                    }`}>
                      {c.healthExposureScore}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap gap-1">
                {c.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] rounded bg-slate-800 px-2 py-0.5 text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Methodology Collapsible */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
        <button
          onClick={() => setShowMethodology(!showMethodology)}
          className="flex w-full items-center justify-between text-xs font-semibold text-slate-300 hover:text-white transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <HelpCircle className="h-4 w-4 text-cyan-400" />
            How was this calculated? Transparent Methodology & Verified ARAI Factors
          </span>
          {showMethodology ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showMethodology && (
          <div className="mt-4 pt-4 border-t border-slate-800 space-y-4 text-xs text-slate-400 animate-in fade-in duration-200">
            <div>
              <h4 className="font-bold text-slate-200 mb-1">Standardized Sources:</h4>
              <ul className="list-disc list-inside space-y-1">
                {impactResult.methodology.sources.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-bold text-slate-200 mb-1">Emission Benchmarks:</h4>
                <ul className="space-y-1">
                  {Object.entries(impactResult.methodology.co2FactorsUsed).map(([k, v]) => (
                    <li key={k} className="flex justify-between border-b border-slate-800/60 py-0.5">
                      <span>{k}:</span>
                      <span className="font-mono text-slate-200 font-semibold">{v}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-200 mb-1">Cost Assumptions:</h4>
                <ul className="space-y-1">
                  {Object.entries(impactResult.methodology.costAssumptionsUsed).map(([k, v]) => (
                    <li key={k} className="flex justify-between border-b border-slate-800/60 py-0.5">
                      <span>{k}:</span>
                      <span className="text-slate-200 font-semibold">{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 italic bg-slate-950/50 p-2.5 rounded-lg border border-slate-800">
              Disclaimer: {impactResult.methodology.disclaimer}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
