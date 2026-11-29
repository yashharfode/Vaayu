'use client';

import React from 'react';
import { AirQualitySnapshot, AQICategory } from '@/types/airQuality';
import { AQI_THRESHOLDS, INDOOR_INFILTRATION_CONSTANTS } from '@/constants/airQualityPhysics';
import { Wind, Leaf, ShieldAlert, ArrowUpRight } from 'lucide-react';

interface AQIHeroProps {
  snapshot: AirQualitySnapshot;
  onViewPlan: () => void;
  hasAirPurifier?: boolean;
  co2AvoidedKg?: number;
  savingsINR?: number;
  onViewTrips?: () => void;
}

export function AQIHero({
  snapshot,
  onViewPlan,
  hasAirPurifier = true,
  co2AvoidedKg = 1.6,
  savingsINR = 91,
  onViewTrips,
}: AQIHeroProps) {
  const {
    aqi,
    category,
    categoryColor,
    dominantPollutant,
    pollutants,
    station,
    freshnessSeconds,
    grapStage,
  } = snapshot;

  const isSevere = aqi >= AQI_THRESHOLDS.GRAP_STAGE_4_AQI || (grapStage ?? 0) >= 4;
  const minutesAgo = Math.max(1, Math.round(freshnessSeconds / 60));

  const outdoorPm25 = pollutants.pm25?.value ?? 0;
  const infiltrationCoeff = hasAirPurifier
    ? INDOOR_INFILTRATION_CONSTANTS.HEPA_INFILTRATION_COEFF
    : INDOOR_INFILTRATION_CONSTANTS.NATURAL_INFILTRATION_COEFF;
  const indoorPm25 = Math.max(8, Math.round(outdoorPm25 * infiltrationCoeff));

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const cappedAqi = Math.min(AQI_THRESHOLDS.MAX_SCALE, Math.max(0, aqi));
  const strokeDashoffset = circumference * (1 - cappedAqi / AQI_THRESHOLDS.MAX_SCALE);

  const getPillStyle = (cat: AQICategory) => {
    switch (cat) {
      case 'Good':
      case 'Satisfactory':
        return 'bg-[#9be564] text-[#0e100f]';
      case 'Moderate':
        return 'bg-[#eab308] text-[#0e100f]';
      case 'Poor':
        return 'bg-[#f97316] text-[#0e100f]';
      case 'Very Poor':
      case 'Severe':
        return 'bg-[#7e469c] text-white';
    }
  };

  return (
    <section aria-labelledby="aqi-hero-heading" className="space-y-3">
      {/* Top Heading Row */}
      <div className="flex items-center justify-between">
        <h1 id="aqi-hero-heading" className="text-xl font-semibold text-white tracking-tight">
          {station.city} Overview
        </h1>
        <span className="text-xs text-[#8f9691]">
          {station.name} • {minutesAgo}m ago
        </span>
      </div>

      {/* 3-Card Bento Row (Inspired by Reference Layout) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5" aria-live="polite" aria-atomic="true">
        {/* Card 1: Current AQI Level */}
        <div className="rounded-2xl border border-[#262a27] bg-[#171918] p-4 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-[#232724] flex items-center justify-center">
                <Wind className="h-4 w-4 text-[#9be564]" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <span className="text-xs font-medium text-[#d4dad6] block">Current Air</span>
                <span className="text-[11px] text-[#8f9691] uppercase">{dominantPollutant} dominant</span>
              </div>
            </div>

            {/* Accessible Circular Meter */}
            <div
              role="meter"
              aria-label="Indian National Air Quality Index meter"
              aria-valuemin={0}
              aria-valuemax={AQI_THRESHOLDS.MAX_SCALE}
              aria-valuenow={cappedAqi}
              aria-valuetext={`${aqi} — ${category} air quality in ${station.city}`}
              className="relative h-14 w-14 flex items-center justify-center shrink-0"
            >
              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  stroke="#262a27"
                  strokeWidth="5"
                  fill="transparent"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  stroke={categoryColor}
                  strokeWidth="5"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <span className="absolute text-xs font-bold text-white font-mono" aria-hidden="true">
                {aqi}
              </span>
            </div>
          </div>

          <div className={`rounded-full px-4 py-2 flex items-center justify-between ${getPillStyle(category)}`}>
            <span className="text-2xl font-bold font-mono tracking-tight">{aqi}</span>
            <span className="text-xs font-bold uppercase tracking-wider">{category}</span>
          </div>
        </div>

        {/* Card 2: Indoor vs Outdoor PM2.5 Dual Capsule */}
        <div className="rounded-2xl border border-[#262a27] bg-[#171918] p-4 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="leading-tight">
              <span className="text-xs font-medium text-[#d4dad6] block">PM2.5 Exposure</span>
              <span className="text-[11px] text-[#8f9691]">
                {hasAirPurifier ? 'HEPA Filtered Indoors' : 'Natural Infiltration'}
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#8f9691] uppercase">µg/m³</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-full bg-[#9be564] text-[#0e100f] px-3.5 py-2 flex items-center justify-between">
              <span className="text-xl font-bold font-mono">{indoorPm25}</span>
              <span className="text-[10px] font-semibold leading-tight text-right">
                Indoor
                <span className="block opacity-75">est.</span>
              </span>
            </div>
            <div className="rounded-full bg-[#7e469c] text-white px-3.5 py-2 flex items-center justify-between">
              <span className="text-xl font-bold font-mono">{Math.round(outdoorPm25)}</span>
              <span className="text-[10px] font-semibold leading-tight text-right">
                Outdoor
                <span className="block opacity-75">live</span>
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Today's Estimated Commute Impact */}
        <div className="rounded-2xl border border-[#262a27] bg-[#171918] p-4 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-[#9be564] flex items-center justify-center">
                <Leaf className="h-4 w-4 text-[#0e100f]" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <span className="text-xs font-medium text-[#d4dad6] block">Metro Switch</span>
                <span className="text-[11px] text-[#8f9691]">Est. daily impact</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onViewTrips ?? onViewPlan}
              className="inline-flex items-center gap-1 rounded-full border border-[#2f3531] px-3 py-1 text-[11px] font-medium text-[#d4dad6] hover:border-[#9be564] hover:text-white transition-colors cursor-pointer"
            >
              Details
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <div>
              <span className="text-2xl font-bold text-white font-mono">~{co2AvoidedKg}</span>
              <span className="text-xs text-[#8f9691] ml-1">kg CO₂ avoided</span>
            </div>
            <span className="text-sm font-semibold text-[#9be564] font-mono">₹{savingsINR} saved</span>
          </div>
        </div>
      </div>

      {/* Minimal Severe Strip (Only when AQI >= 400) */}
      {isSevere && (
        <div
          role="region"
          aria-label="Severe Air Quality Advisory"
          className="rounded-2xl border border-[#7e469c]/60 bg-[#7e469c]/15 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2 text-white">
            <ShieldAlert className="h-4 w-4 text-[#d8b4fe] shrink-0" aria-hidden="true" />
            <span className="font-medium">Severe smog active — minimize outdoor activity.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onViewPlan}
              className="rounded-full bg-[#9be564] text-[#0e100f] px-3 py-1 text-[11px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Safety Plan
            </button>
            <a
              href="https://cpcb.nic.in/grap-action-plan/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#3a3f3b] px-3 py-1 text-[11px] text-[#d4dad6] hover:text-white transition-colors"
            >
              CPCB Advisory
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
