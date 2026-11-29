'use client';

import React, { useState } from 'react';
import { PollutantMeasurement, PollutantType } from '@/types/airQuality';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

interface PollutantDetailsProps {
  pollutants: Record<PollutantType, PollutantMeasurement>;
  dominantPollutant: PollutantType;
}

const POLLUTANT_DESCRIPTIONS: Record<PollutantType, string> = {
  pm25: 'Fine particulate matter small enough to penetrate deep into lungs and capillaries.',
  pm10: 'Coarse dust particles originating from roads, construction, and soil resuspension.',
  no2: 'Nitrogen dioxide emitted primarily by vehicle combustion and thermal power generation.',
  so2: 'Sulphur dioxide produced by industrial fossil fuel combustion and refineries.',
  co: 'Carbon monoxide from incomplete vehicular and biomass combustion.',
  o3: 'Ground-level ozone formed by photochemical reactions in warm atmospheric conditions.',
};

export function PollutantDetails({ pollutants, dominantPollutant }: PollutantDetailsProps) {
  const [showBenchmarks, setShowBenchmarks] = useState<boolean>(false);
  const list = Object.values(pollutants);

  return (
    <section aria-labelledby="pollutants-heading" className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1">
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            ATMOSPHERIC TELEMETRY
          </span>
          <h2 id="pollutants-heading" className="text-lg font-bold text-white tracking-tight">
            Air Quality Details
          </h2>
        </div>

        <button
          type="button"
          aria-expanded={showBenchmarks}
          aria-controls="pollutant-benchmarks-grid"
          onClick={() => setShowBenchmarks(!showBenchmarks)}
          className="text-xs text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 self-start sm:self-auto cursor-pointer"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showBenchmarks ? 'Hide National Benchmarks' : 'Why does this matter?'}</span>
          {showBenchmarks ? (
            <ChevronUp className="h-3 w-3" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
      </div>

      <div id="pollutant-benchmarks-grid" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {list.map((p) => {
          const isDominant = p.code === dominantPollutant;

          return (
            <div
              key={p.code}
              className={`rounded-xl border p-3 flex flex-col justify-between transition-all ${
                isDominant
                  ? 'border-cyan-700/80 bg-slate-900/90'
                  : 'border-slate-800 bg-slate-900/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 uppercase">
                  {p.code.toUpperCase()}
                </span>
                {isDominant && (
                  <span className="text-[9px] font-bold uppercase text-cyan-300 bg-cyan-950 px-1.5 py-0.2 rounded border border-cyan-800/60">
                    Dominant
                  </span>
                )}
              </div>

              <div className="my-2">
                <span className="text-xl font-bold text-white font-mono">{p.value}</span>
                <span className="text-[11px] text-slate-400 ml-1 font-mono">{p.unit}</span>
              </div>

              <p className="text-[10px] text-slate-400 line-clamp-2 leading-tight">
                {POLLUTANT_DESCRIPTIONS[p.code]}
              </p>

              {showBenchmarks && (
                <div className="mt-2 pt-2 border-t border-slate-800 text-[10px] space-y-0.5 text-slate-400">
                  <div className="flex justify-between">
                    <span>CPCB Limit:</span>
                    <span className="text-slate-300">{p.indianStandardLimit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>WHO:</span>
                    <span className="text-slate-300">{p.whoGuidelineLimit}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
