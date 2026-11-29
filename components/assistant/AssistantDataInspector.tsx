'use client';

import { ShieldCheck } from 'lucide-react';

interface AssistantDataInspectorProps {
  stationName: string;
  aqi: number;
  dominantPollutant: string;
}

/**
 * Displays the verified deterministic telemetry context injected into Ask VAAYU.
 */
export function AssistantDataInspector({
  stationName,
  aqi,
  dominantPollutant,
}: AssistantDataInspectorProps) {
  return (
    <div
      id="assistant-data-used"
      className="rounded-xl border border-cyan-900/60 bg-slate-900/80 p-3.5 text-xs text-slate-300 space-y-1 animate-in fade-in duration-150"
    >
      <div className="flex items-center gap-1.5 font-bold text-cyan-300">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Verified Data Ingestion Pipeline:</span>
      </div>
      <p className="text-[11px] text-slate-400 leading-relaxed">
        The AI model is fed verified telemetry ({stationName}: {aqi} AQI,{' '}
        {dominantPollutant.toUpperCase()}) and deterministic ARAI emissions factors. It is strictly forbidden from synthesizing factual numbers.
      </p>
    </div>
  );
}
