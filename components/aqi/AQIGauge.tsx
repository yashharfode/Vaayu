'use client';

import React from 'react';
import { AirQualitySnapshot, AQICategory } from '@/types/airQuality';
import { Badge } from '@/components/ui/Badge';
import { Clock, MapPin, Radio, ShieldAlert } from 'lucide-react';

interface AQIGaugeProps {
  snapshot: AirQualitySnapshot;
}

export function AQIGauge({ snapshot }: AQIGaugeProps) {
  const {
    aqi,
    category,
    categoryColor,
    categoryDescription,
    healthImplications,
    cautionaryStatement,
    dominantPollutant,
    station,
    dataSource,
    freshnessSeconds,
    grapStage,
  } = snapshot;

  const getBadgeVariant = (cat: AQICategory) => {
    switch (cat) {
      case 'Good':
        return 'good';
      case 'Satisfactory':
        return 'satisfactory';
      case 'Moderate':
        return 'moderate';
      case 'Poor':
        return 'poor';
      case 'Very Poor':
        return 'very_poor';
      case 'Severe':
        return 'severe';
      default:
        return 'info';
    }
  };

  // SVG Gauge calculations
  const radius = 88;
  const circumference = 2 * Math.PI * radius;
  const cappedAqi = Math.min(500, Math.max(0, aqi));
  const progressPercent = (cappedAqi / 500) * 0.75; // 270 degree arc
  const strokeDashoffset = circumference * (1 - progressPercent);

  const minutesAgo = Math.max(1, Math.round(freshnessSeconds / 60));

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 p-6 md:p-8 shadow-2xl backdrop-blur-xl">
      {/* Background ambient glow matching category color */}
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-20 blur-3xl transition-all duration-700"
        style={{ backgroundColor: categoryColor }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
        {/* Left: Station & Freshness Metadata */}
        <div className="flex-1 space-y-4 text-left w-full">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-950/60 px-3 py-1 text-xs font-medium text-cyan-300 border border-cyan-800/40">
              <Radio className="h-3.5 w-3.5 animate-pulse text-cyan-400" />
              Live CAAQMS Feed
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800/80 px-3 py-1 text-xs text-slate-300 border border-slate-700/60">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              Updated {minutesAgo} mins ago
            </span>
            {grapStage && grapStage > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-950 px-2.5 py-0.5 text-xs font-semibold text-rose-300 border border-rose-800">
                <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                GRAP Stage {grapStage} Active
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <MapPin className="h-4 w-4 text-cyan-400 shrink-0" />
              <span>
                Nearest Monitoring Station: <strong className="text-slate-200">{station.name}</strong> ({station.city}, {station.state})
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Source: <span className="font-semibold text-slate-300">{dataSource}</span> • Distance: ~{station.distanceKm ?? 2.1} km from your area
            </p>
          </div>

          <div className="pt-2">
            <div className="flex items-center gap-3">
              <Badge variant={getBadgeVariant(category)} className="text-sm px-3 py-1">
                {category.toUpperCase()} AIR QUALITY
              </Badge>
              <span className="text-xs text-slate-400">
                Primary Culprit: <strong className="text-slate-200 uppercase">{dominantPollutant}</strong>
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed font-medium">
              {categoryDescription}
            </p>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              {cautionaryStatement}
            </p>
          </div>
        </div>

        {/* Right: Circular Gauge */}
        <div className="relative flex flex-col items-center justify-center shrink-0">
          <svg className="w-52 h-52 -rotate-135 transform" viewBox="0 0 200 200">
            {/* Background Track */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="rgba(51, 65, 85, 0.4)"
              strokeWidth="14"
              strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
              strokeLinecap="round"
              fill="transparent"
            />
            {/* Animated Value Arc */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke={categoryColor}
              strokeWidth="14"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          {/* Center Info Text (Accessible: Includes Number + Category Name) */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Indian NAQI
            </span>
            <span
              className="text-5xl font-black tracking-tight drop-shadow-lg"
              style={{ color: categoryColor }}
            >
              {aqi}
            </span>
            <span className="text-sm font-bold text-slate-200 mt-0.5">
              {category}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 max-w-[120px] truncate">
              Scale: 0 – 500+
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
