'use client';

import React, { useState, useMemo } from 'react';
import { calculateTripImpact } from '@/lib/impact/calculator';
import { TransportMode } from '@/types/userProfile';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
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
  HelpCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

interface TripImpactComparatorProps {
  initialDistanceKm?: number;
  initialMode?: TransportMode;
  currentAQI?: number;
}

export function TripImpactComparator({
  initialDistanceKm = 10,
  initialMode = 'petrol_car',
  currentAQI = 415,
}: TripImpactComparatorProps) {
  const [distanceKm, setDistanceKm] = useState<number>(initialDistanceKm);
  const [baselineMode, setBaselineMode] = useState<TransportMode>(initialMode);
  const [priorityFilter, setPriorityFilter] = useState<'balanced' | 'lowest_emissions' | 'lowest_cost' | 'fastest'>('balanced');
  const [showMethodology, setShowMethodology] = useState<boolean>(false);

  const impactResult = useMemo(() => {
    return calculateTripImpact(distanceKm, baselineMode, currentAQI);
  }, [distanceKm, baselineMode, currentAQI]);

  const recommendedOption = impactResult.recommendedOption;
  const baselineComparison = impactResult.comparisons.find((c) => c.isBaseline) || impactResult.comparisons[0];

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
    return list.sort((a, b) => {
      const scoreA = a.co2EmittedKg * 20 + a.travelTimeMinutes * 0.4 + a.monetaryCostINR * 0.2;
      const scoreB = b.co2EmittedKg * 20 + b.travelTimeMinutes * 0.4 + b.monetaryCostINR * 0.2;
      return scoreA - scoreB;
    });
  }, [impactResult, priorityFilter]);

  const getModeIcon = (mode: TransportMode) => {
    switch (mode) {
      case 'petrol_car':
      case 'diesel_car':
      case 'ev_car':
        return <Car className="h-4 w-4" />;
      case 'petrol_bike':
        return <Bike className="h-4 w-4" />;
      case 'ev_scooter':
        return <Zap className="h-4 w-4 text-cyan-400" />;
      case 'metro':
        return <Train className="h-4 w-4 text-emerald-400" />;
      case 'bus':
        return <Bus className="h-4 w-4 text-emerald-400" />;
      case 'walking_cycling':
        return <Footprints className="h-4 w-4 text-lime-400" />;
    }
  };

  return (
    <section aria-labelledby="impact-heading" className="space-y-6">
      {/* 1. YOUR IMPACT Highlight Hero Card */}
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

          {/* Side by Side Choice Result */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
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
                {recommendedOption.travelTimeDeltaMinutes > 0
                  ? `+${recommendedOption.travelTimeDeltaMinutes}m`
                  : `${recommendedOption.travelTimeDeltaMinutes}m`}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Vs usual car</span>
            </div>
          </div>
        </div>

        {/* Visual Bar Comparison: Usual vs Recommended */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400 font-medium">Your Usual Car Commute:</span>
              <span className="text-slate-200 font-mono">{baselineComparison.co2EmittedKg} kg CO₂</span>
            </div>
            <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-rose-500/80 rounded-full w-full" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-emerald-400 font-medium">Recommended Choice (Metro / Rail):</span>
              <span className="text-emerald-300 font-mono">{recommendedOption.co2EmittedKg} kg CO₂</span>
            </div>
            <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 rounded-full transition-all duration-700"
                style={{
                  width: `${Math.max(6, Math.min(100, (recommendedOption.co2EmittedKg / (baselineComparison.co2EmittedKg || 1)) * 100))}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Trip Comparator Controls ("HOW SHOULD YOU TRAVEL?") */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">How Should You Travel?</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulate travel alternatives for your typical urban route.
            </p>
          </div>

          {/* Quick distance stepper/slider */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">One-way distance:</span>
            <input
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

        {/* Priority Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80 text-xs">
          <span className="text-slate-400 font-medium">Prioritize:</span>
          {[
            { id: 'balanced', label: 'Balanced' },
            { id: 'lowest_emissions', label: 'Lowest Carbon' },
            { id: 'lowest_cost', label: 'Lowest Cost' },
            { id: 'fastest', label: 'Fastest' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPriorityFilter(tab.id as typeof priorityFilter)}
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

        {/* Compact Scannable Comparison Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {sortedComparisons.slice(0, 4).map((c) => {
            const isRec = c.mode === recommendedOption.mode;

            return (
              <div
                key={c.mode}
                className={`rounded-xl border p-4 flex flex-col justify-between transition-all ${
                  isRec
                    ? 'border-emerald-600/70 bg-emerald-950/20 shadow-sm'
                    : 'border-slate-800 bg-slate-900/50'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-slate-800 text-slate-300">
                        {getModeIcon(c.mode)}
                      </div>
                      <span className="text-xs font-bold text-white">{c.modeName}</span>
                    </div>
                    {isRec && (
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/60">
                        Top Pick
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1 border-t border-slate-800/60">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Cost</span>
                      <span className="font-semibold text-slate-200 font-mono">₹{c.monetaryCostINR}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Time</span>
                      <span className="font-semibold text-slate-200 font-mono">{c.travelTimeMinutes}m</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Carbon</span>
                      <span className="font-semibold text-slate-200 font-mono">{c.co2EmittedKg}kg</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] text-slate-400">
                  {c.healthExposureScore}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Methodology Drawer */}
      <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3.5">
        <button
          onClick={() => setShowMethodology(!showMethodology)}
          className="flex w-full items-center justify-between text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5 text-cyan-400" />
            How was this calculated? Transparent Methodology (ARAI & CPCB Emission Factors)
          </span>
          {showMethodology ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        {showMethodology && (
          <div className="mt-3 pt-3 border-t border-slate-800 space-y-2 text-xs text-slate-400 animate-in fade-in duration-200">
            <p>
              Calculations reference <strong>ARAI (Automotive Research Association of India)</strong> factors: Petrol ICE car @ ~142 g CO₂/km; Delhi Metro @ ~8.5 g CO₂/passenger-km; CNG bus @ ~26 g CO₂/passenger-km. All values are scientific approximations labeled as <em>Estimated</em>.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
