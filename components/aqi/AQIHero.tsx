'use client';

import React from 'react';
import { AirQualitySnapshot, AQICategory } from '@/types/airQuality';
import { ShieldAlert, ExternalLink, Clock, MapPin, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AQI_THRESHOLDS } from '@/constants/airQualityPhysics';

interface AQIHeroProps {
  snapshot: AirQualitySnapshot;
  onViewPlan: () => void;
}

export function AQIHero({ snapshot, onViewPlan }: AQIHeroProps) {
  const {
    aqi,
    category,
    categoryColor,
    dominantPollutant,
    station,
    dataSource,
    freshnessSeconds,
    grapStage,
  } = snapshot;

  const isSevere = aqi >= AQI_THRESHOLDS.GRAP_STAGE_4_AQI || (grapStage ?? 0) >= 4;
  const minutesAgo = Math.max(1, Math.round(freshnessSeconds / 60));

  const radius = 64;
  const strokeWidth = 9;
  const circumference = 2 * Math.PI * radius;
  const cappedAqi = Math.min(AQI_THRESHOLDS.MAX_SCALE, Math.max(0, aqi));
  const progressRatio = (cappedAqi / AQI_THRESHOLDS.MAX_SCALE) * 0.75;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const getCategoryTheme = (cat: AQICategory) => {
    switch (cat) {
      case 'Good':
        return { text: 'text-emerald-400' };
      case 'Satisfactory':
        return { text: 'text-lime-400' };
      case 'Moderate':
        return { text: 'text-amber-400' };
      case 'Poor':
        return { text: 'text-orange-400' };
      case 'Very Poor':
        return { text: 'text-red-400' };
      case 'Severe':
        return { text: 'text-rose-400' };
    }
  };

  const theme = getCategoryTheme(category);

  return (
    <section aria-labelledby="aqi-hero-heading" className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-6 md:p-8 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left Details with polite live region for city/scenario switches */}
          <div className="space-y-3 max-w-xl" aria-live="polite" aria-atomic="true">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-cyan-400 uppercase tracking-wider text-[11px]">
                YOUR AIR RIGHT NOW
              </span>
              <span aria-hidden="true">•</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
                {station.city}
              </span>
              <span aria-hidden="true">•</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                Updated {minutesAgo} min ago
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <h1 id="aqi-hero-heading" className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                {aqi}
              </h1>
              <div className="flex flex-col">
                <span className={`text-xl md:text-2xl font-bold tracking-tight uppercase ${theme.text}`}>
                  {category}
                </span>
                <span className="text-xs text-slate-400">
                  Indian NAQI Standard (0–500 scale)
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              <strong className="text-slate-100">{dominantPollutant.toUpperCase()}</strong> is the dominant pollutant at {station.name}.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-400">
              <span>Source: <strong className="text-slate-300">{dataSource}</strong></span>
              <span aria-hidden="true">•</span>
              <span>Nearest station: <strong className="text-slate-300">~{station.distanceKm ?? 2.1} km away</strong></span>
            </div>
          </div>

          {/* Right: Accessible Radial Meter */}
          <div
            role="meter"
            aria-label="Indian National Air Quality Index meter"
            aria-valuemin={0}
            aria-valuemax={AQI_THRESHOLDS.MAX_SCALE}
            aria-valuenow={cappedAqi}
            aria-valuetext={`${aqi} — ${category} air quality in ${station.city}`}
            className="relative flex items-center justify-center shrink-0 self-center md:self-auto"
          >
            <svg className="w-40 h-40 -rotate-135 transform" viewBox="0 0 160 160" aria-hidden="true">
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="#1e293b"
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
                strokeLinecap="round"
                fill="transparent"
              />
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke={categoryColor}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center" aria-hidden="true">
              <span className="text-2xl font-black text-white font-mono tracking-tight">
                {aqi}
              </span>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${theme.text}`}>
                {category}
              </span>
            </div>
          </div>
        </div>

        {/* Calm, Authoritative Emergency Mode Warning (if severe) */}
        {isSevere && (
          <div className="mt-6 pt-5 border-t border-slate-800/80" role="region" aria-label="Severe Air Quality Advisory">
            <div className="rounded-xl border border-rose-900/60 bg-rose-950/30 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-bold text-rose-200">
                      Severe Air Quality Advisory
                    </h2>
                    <p className="text-xs text-rose-300/90 mt-0.5 leading-relaxed">
                      Outdoor activity should be minimized. Follow current official guidance.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={onViewPlan}
                    className="text-xs bg-rose-500 hover:bg-rose-400 text-slate-950"
                  >
                    See Today&apos;s Safety Plan
                    <ArrowRight className="h-3.5 w-3.5 ml-1" aria-hidden="true" />
                  </Button>
                  <a
                    href="https://cpcb.nic.in/grap-action-plan/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-800 text-xs text-rose-300 hover:bg-rose-900/40 transition-colors"
                  >
                    Official Guidance
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs text-slate-300">
                <div className="flex items-center gap-2 rounded-lg bg-slate-900/60 p-2 border border-slate-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" aria-hidden="true" />
                  <span>Avoid strenuous outdoor exercise</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-slate-900/60 p-2 border border-slate-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" aria-hidden="true" />
                  <span>Prefer lower-emission transit (Metro)</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-slate-900/60 p-2 border border-slate-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" aria-hidden="true" />
                  <span>Keep indoor air clean &amp; windows sealed</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
