'use client';

import React from 'react';
import { AirQualitySnapshot, AQICategory } from '@/types/airQuality';
import { ShieldAlert, ExternalLink, Clock, MapPin, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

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

  const isSevere = aqi >= 400 || (grapStage ?? 0) >= 4;
  const minutesAgo = Math.max(1, Math.round(freshnessSeconds / 60));

  // Circular gauge parameters
  const radius = 64;
  const strokeWidth = 9;
  const circumference = 2 * Math.PI * radius;
  const cappedAqi = Math.min(500, Math.max(0, aqi));
  const progressRatio = (cappedAqi / 500) * 0.75; // 270 degree arc
  const strokeDashoffset = circumference * (1 - progressRatio);

  const getCategoryTheme = (cat: AQICategory) => {
    switch (cat) {
      case 'Good':
        return { text: 'text-emerald-400', badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/50' };
      case 'Satisfactory':
        return { text: 'text-lime-400', badge: 'bg-lime-950/80 text-lime-300 border-lime-700/50' };
      case 'Moderate':
        return { text: 'text-amber-400', badge: 'bg-amber-950/80 text-amber-300 border-amber-700/50' };
      case 'Poor':
        return { text: 'text-orange-400', badge: 'bg-orange-950/80 text-orange-300 border-orange-700/50' };
      case 'Very Poor':
        return { text: 'text-red-400', badge: 'bg-red-950/80 text-red-300 border-red-700/50' };
      case 'Severe':
        return { text: 'text-rose-400', badge: 'bg-rose-950/80 text-rose-300 border-rose-700/60' };
    }
  };

  const theme = getCategoryTheme(category);

  return (
    <section aria-labelledby="aqi-hero-heading" className="space-y-4">
      {/* Unified Primary Hero Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-6 md:p-8 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left Details */}
          <div className="space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-cyan-400 uppercase tracking-wider text-[11px]">
                YOUR AIR RIGHT NOW
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3 text-slate-400" />
                {station.city}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-slate-400" />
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
              <span>•</span>
              <span>Nearest station: <strong className="text-slate-300">~{station.distanceKm ?? 2.1} km away</strong></span>
            </div>
          </div>

          {/* Right: Clean Radial Visualization */}
          <div className="relative flex items-center justify-center shrink-0 self-center md:self-auto">
            <svg className="w-40 h-40 -rotate-135 transform" viewBox="0 0 160 160">
              {/* Background Track */}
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
              {/* Dynamic Value Arc */}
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

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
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
          <div className="mt-6 pt-5 border-t border-slate-800/80">
            <div className="rounded-xl border border-rose-900/60 bg-rose-950/30 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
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
                    size="sm"
                    variant="primary"
                    onClick={onViewPlan}
                    className="text-xs bg-rose-500 hover:bg-rose-400 text-slate-950"
                  >
                    See Today&apos;s Safety Plan
                    <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                  <a
                    href="https://cpcb.nic.in/grap-action-plan/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-800 text-xs text-rose-300 hover:bg-rose-900/40 transition-colors"
                  >
                    Official Guidance
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {/* 3 Useful Immediate Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs text-slate-300">
                <div className="flex items-center gap-2 rounded-lg bg-slate-900/60 p-2 border border-slate-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                  <span>Avoid strenuous outdoor exercise</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-slate-900/60 p-2 border border-slate-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                  <span>Prefer lower-emission transit (Metro)</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-slate-900/60 p-2 border border-slate-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                  <span>Keep indoor air clean & windows sealed</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
