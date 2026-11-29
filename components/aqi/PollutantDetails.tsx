'use client';

import React, { useState } from 'react';
import { PollutantMeasurement, PollutantType } from '@/types/airQuality';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

interface PollutantDetailsProps {
  pollutants: Record<PollutantType, PollutantMeasurement>;
  dominantPollutant: PollutantType;
}

const POLLUTANT_LABELS: Record<PollutantType, string> = {
  pm25: 'Fine Particles',
  pm10: 'Coarse Dust',
  no2: 'Vehicle NO₂',
  so2: 'Sulphur SO₂',
  co: 'Carbon Monoxide',
  o3: 'Surface Ozone',
};

export function PollutantDetails({ pollutants, dominantPollutant }: PollutantDetailsProps) {
  const [showBenchmarks, setShowBenchmarks] = useState<boolean>(false);
  const list = Object.values(pollutants);

  const radius = 20;
  const circumference = 2 * Math.PI * radius;

  return (
    <section aria-labelledby="pollutants-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="pollutants-heading" className="text-sm font-semibold text-white">
          Pollutant Breakdown
        </h2>

        <button
          type="button"
          aria-expanded={showBenchmarks}
          aria-controls="pollutant-benchmarks-grid"
          onClick={() => setShowBenchmarks(!showBenchmarks)}
          className="text-xs text-[#9be564] hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showBenchmarks ? 'Hide limits' : 'Why does this matter?'}</span>
          {showBenchmarks ? (
            <ChevronUp className="h-3 w-3" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* 2-Column Compact Ring Cards (Inspired by Reference Room Grid) */}
      <div id="pollutant-benchmarks-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map((p) => {
          const isDominant = p.code === dominantPollutant;
          const isHigh = p.value > p.indianStandardLimit;
          const ratio = Math.min(1, p.value / Math.max(1, p.indianStandardLimit * 2));
          const strokeDashoffset = circumference * (1 - ratio);
          const ringColor = isDominant ? '#7e469c' : isHigh ? '#eab308' : '#9be564';

          return (
            <div
              key={p.code}
              className="rounded-2xl border border-[#262a27] bg-[#171918] px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Compact Circular Ring */}
                <div className="relative h-12 w-12 flex items-center justify-center shrink-0">
                  <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                    <circle
                      cx="24"
                      cy="24"
                      r={radius}
                      stroke="#262a27"
                      strokeWidth="4"
                      fill="transparent"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r={radius}
                      stroke={ringColor}
                      strokeWidth="4"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <span className="absolute text-[11px] font-bold text-white font-mono">
                    {Math.round(p.value)}
                  </span>
                </div>

                <div className="min-w-0">
                  <span className="text-xs font-semibold text-white uppercase block">
                    {p.code.toUpperCase()}
                  </span>
                  <span className="text-[11px] text-[#8f9691] block truncate">
                    {POLLUTANT_LABELS[p.code]}
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`text-xs font-medium block ${
                    isDominant ? 'text-[#d8b4fe]' : isHigh ? 'text-[#eab308]' : 'text-[#9be564]'
                  }`}
                >
                  {isDominant ? 'Dominant' : isHigh ? 'Elevated' : 'Normal'}
                </span>
                <span className="text-[10px] text-[#8f9691] font-mono">
                  {showBenchmarks ? `CPCB ${p.indianStandardLimit}` : p.unit}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
