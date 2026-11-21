'use client';

import React from 'react';
import { AirQualitySnapshot } from '@/types/airQuality';
import { ExternalLink, ShieldCheck } from 'lucide-react';

interface DataTransparencyFooterProps {
  snapshot: AirQualitySnapshot;
}

export function DataTransparencyFooter({ snapshot }: DataTransparencyFooterProps) {
  const { station, dataSource, freshnessSeconds } = snapshot;
  const minutesAgo = Math.max(1, Math.round(freshnessSeconds / 60));

  return (
    <footer className="mt-12 pt-6 border-t border-slate-800/80 text-xs text-slate-400">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
          <span>
            Data Source: <strong className="text-slate-300">{dataSource}</strong>
          </span>
          <span>•</span>
          <span>
            Station: <strong className="text-slate-300">{station.name}</strong>
          </span>
          <span>•</span>
          <span>
            Distance: <strong className="text-slate-300">~{station.distanceKm ?? 2.1} km</strong>
          </span>
          <span>•</span>
          <span>
            Updated: <strong className="text-slate-300">{minutesAgo} minutes ago</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://app.cpcbccr.com/AQI_India/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <span>View CPCB Source</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
      <div className="text-center text-[11px] text-slate-400 mt-3">
        VAAYU is an environmental decision-support system, not a medical diagnosis device. For severe symptoms, consult official public health advisories.
      </div>
    </footer>
  );
}
