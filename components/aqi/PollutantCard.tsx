'use client';

import React from 'react';
import { PollutantMeasurement, PollutantType } from '@/types/airQuality';
import { Card } from '@/components/ui/Card';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface PollutantGridProps {
  pollutants: Record<PollutantType, PollutantMeasurement>;
  dominantPollutant: PollutantType;
}

export function PollutantGrid({ pollutants, dominantPollutant }: PollutantGridProps) {
  const pollutantList = Object.values(pollutants);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
          Pollutant Breakdown & National Thresholds
        </h3>
        <span className="text-xs text-slate-400">
          Benchmarks: CPCB 24h Standard vs. WHO Guidelines
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {pollutantList.map((p) => {
          const isDominant = p.code === dominantPollutant;
          const isExceedingNational = p.value > p.indianStandardLimit;
          const multipleOfWho = (p.value / p.whoGuidelineLimit).toFixed(1);

          return (
            <Card
              key={p.code}
              className={`p-3.5 transition-all ${
                isDominant
                  ? 'border-cyan-500/70 bg-gradient-to-b from-slate-900 to-cyan-950/20 shadow-md shadow-cyan-950/30'
                  : 'border-slate-800/80 bg-slate-900/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">
                  {p.code.toUpperCase()}
                </span>
                {isDominant && (
                  <span className="text-[10px] font-semibold text-cyan-400 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-800/60">
                    Dominant
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-black tracking-tight text-white">
                  {p.value}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {p.unit}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-[11px] border-t border-slate-800/80 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">CPCB Limit:</span>
                  <span className="font-semibold text-slate-300">
                    {p.indianStandardLimit} {p.unit}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">WHO Limit:</span>
                  <span className="font-semibold text-slate-300">
                    {p.whoGuidelineLimit} {p.unit}
                  </span>
                </div>

                <div className="flex items-center gap-1 pt-1">
                  {isExceedingNational ? (
                    <span className="text-amber-400 flex items-center gap-1 font-medium text-[10px]">
                      <AlertTriangle className="h-3 w-3 shrink-0" />
                      {multipleOfWho}x WHO Limit
                    </span>
                  ) : (
                    <span className="text-emerald-400 flex items-center gap-1 font-medium text-[10px]">
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                      Within Safe Range
                    </span>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
