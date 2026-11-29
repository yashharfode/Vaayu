'use client';

import { useMemo } from 'react';
import { INDOOR_INFILTRATION_CONSTANTS } from '@/constants/airQualityPhysics';

interface DiurnalChartCardProps {
  outdoorPm25: number;
  hasAirPurifier: boolean;
}

const DIURNAL_FACTORS: ReadonlyArray<{ hour: string; factor: number }> = [
  { hour: '00', factor: 1.05 },
  { hour: '03', factor: 1.12 },
  { hour: '06', factor: 1.18 },
  { hour: '09', factor: 1.02 },
  { hour: '12', factor: 0.72 },
  { hour: '15', factor: 0.58 },
  { hour: '18', factor: 0.88 },
  { hour: '21', factor: 1.1 },
];

/**
 * Signature sage-contrast diurnal chart card comparing outdoor winter smog
 * against estimated indoor PM2.5 across the 24-hour thermal inversion cycle.
 */
export function DiurnalChartCard({ outdoorPm25, hasAirPurifier }: DiurnalChartCardProps) {
  const coeff = hasAirPurifier
    ? INDOOR_INFILTRATION_CONSTANTS.HEPA_INFILTRATION_COEFF
    : INDOOR_INFILTRATION_CONSTANTS.NATURAL_INFILTRATION_COEFF;

  const series = useMemo(() => {
    const base = Math.max(20, outdoorPm25);
    return DIURNAL_FACTORS.map((d) => {
      const outdoor = Math.round(base * d.factor);
      const indoor = Math.max(8, Math.round(outdoor * coeff));
      return { hour: d.hour, outdoor, indoor };
    });
  }, [outdoorPm25, coeff]);

  const maxVal = Math.max(100, ...series.map((s) => s.outdoor));
  const width = 640;
  const height = 140;
  const padX = 20;
  const padY = 18;

  const toPoints = (key: 'outdoor' | 'indoor') =>
    series
      .map((pt, i) => {
        const x = padX + (i / (series.length - 1)) * (width - padX * 2);
        const y = height - padY - (pt[key] / maxVal) * (height - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const middayPoint = series[5] ?? series[0] ?? { hour: '15', outdoor: 100, indoor: 25 };

  return (
    <section
      aria-label="24-Hour Outdoor vs Indoor PM2.5 Curve"
      className="rounded-2xl bg-[#c5ccc7] text-[#121413] p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs">
          <h2 className="text-sm font-semibold text-[#121413]">Outdoor vs Indoor PM2.5</h2>
          <div className="flex items-center gap-3 text-[11px] text-[#3a403c]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#121413]" aria-hidden="true" />
              Indoor est.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#6d7570]" aria-hidden="true" />
              Outdoor
            </span>
          </div>
        </div>

        <span className="rounded-full bg-[#121413] text-white px-3 py-1 text-[11px] font-medium">
          24h Cycle • Best window 15:00 ({middayPoint.indoor} µg/m³ indoor)
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-36"
          role="img"
          aria-label={`24-hour PM2.5 curve peaking at 6 AM and dipping at 3 PM to ${middayPoint.outdoor} outdoor and ${middayPoint.indoor} indoor micrograms per cubic meter`}
        >
          {/* Subtle vertical bars */}
          {series.map((pt, i) => {
            const x = padX + (i / (series.length - 1)) * (width - padX * 2);
            const barH = (pt.outdoor / maxVal) * (height - padY * 2);
            return (
              <rect
                key={pt.hour}
                x={x - 10}
                y={height - padY - barH}
                width="20"
                height={barH}
                rx="4"
                fill="rgba(18, 20, 19, 0.08)"
              />
            );
          })}

          {/* Outdoor curve */}
          <polyline
            fill="none"
            stroke="#6d7570"
            strokeWidth="2"
            strokeLinejoin="round"
            points={toPoints('outdoor')}
          />

          {/* Indoor curve */}
          <polyline
            fill="none"
            stroke="#121413"
            strokeWidth="2.5"
            strokeLinejoin="round"
            points={toPoints('indoor')}
          />

          {/* Hour labels */}
          {series.map((pt, i) => {
            const x = padX + (i / (series.length - 1)) * (width - padX * 2);
            return (
              <text
                key={pt.hour}
                x={x}
                y={height - 3}
                textAnchor="middle"
                fontSize="10"
                fill="#4a514c"
              >
                {pt.hour}:00
              </text>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
