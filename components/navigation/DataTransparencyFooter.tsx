'use client';

import React from 'react';
import { AirQualitySnapshot } from '@/types/airQuality';
import { ExternalLink } from 'lucide-react';

interface DataTransparencyFooterProps {
  snapshot: AirQualitySnapshot;
}

export function DataTransparencyFooter({ snapshot }: DataTransparencyFooterProps) {
  const { station, dataSource, freshnessSeconds } = snapshot;
  const minutesAgo = Math.max(1, Math.round(freshnessSeconds / 60));

  return (
    <footer className="mt-8 pt-5 border-t border-[#232724] text-xs text-[#8f9691]">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1">
          <span>
            Source: <strong className="text-[#d4dad6]">{dataSource}</strong>
          </span>
          <span aria-hidden="true">•</span>
          <span>{station.name} (~{station.distanceKm ?? 2.1} km)</span>
          <span aria-hidden="true">•</span>
          <span>Updated {minutesAgo}m ago</span>
        </div>

        <a
          href="https://app.cpcbccr.com/AQI_India/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#9be564] hover:underline"
        >
          <span>CPCB Source</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
