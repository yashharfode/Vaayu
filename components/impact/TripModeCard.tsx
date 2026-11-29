'use client';

import React from 'react';
import { ModeComparison } from '@/types/impact';
import { TransportMode } from '@/types/userProfile';
import { Car, Bike, Train, Bus, Zap, Footprints } from 'lucide-react';

const MODE_ICON_COMPONENTS: Record<
  TransportMode,
  { Icon: React.ComponentType<{ className?: string }>; colorClass: string }
> = {
  petrol_car: { Icon: Car, colorClass: '' },
  diesel_car: { Icon: Car, colorClass: '' },
  ev_car: { Icon: Car, colorClass: '' },
  petrol_bike: { Icon: Bike, colorClass: '' },
  ev_scooter: { Icon: Zap, colorClass: 'text-cyan-400' },
  metro: { Icon: Train, colorClass: 'text-emerald-400' },
  bus: { Icon: Bus, colorClass: 'text-emerald-400' },
  walking_cycling: { Icon: Footprints, colorClass: 'text-lime-400' },
};

interface TripModeCardProps {
  comparison: ModeComparison;
  isRecommended: boolean;
}

/**
 * Compact transport comparison card displaying estimated cost, time, carbon
 * emissions, and respiratory exposure profile for a single travel mode.
 */
export function TripModeCard({ comparison, isRecommended }: TripModeCardProps) {
  const { Icon, colorClass } = MODE_ICON_COMPONENTS[comparison.mode];

  return (
    <div
      className={`rounded-xl border p-4 flex flex-col justify-between transition-all ${
        isRecommended
          ? 'border-emerald-600/70 bg-emerald-950/20 shadow-sm'
          : 'border-slate-800 bg-slate-900/50'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-slate-800 text-slate-300">
              <Icon className={`h-4 w-4 ${colorClass}`} aria-hidden="true" />
            </div>
            <span className="text-xs font-bold text-white">{comparison.modeName}</span>
          </div>
          {isRecommended && (
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/60">
              Top Pick
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1 border-t border-slate-800/60">
          <div>
            <span className="text-[10px] text-slate-400 block">Cost</span>
            <span className="font-semibold text-slate-200 font-mono">
              ₹{comparison.monetaryCostINR}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Time</span>
            <span className="font-semibold text-slate-200 font-mono">
              {comparison.travelTimeMinutes}m
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Carbon</span>
            <span className="font-semibold text-slate-200 font-mono">
              {comparison.co2EmittedKg}kg
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] text-slate-400">
        {comparison.healthExposureScore}
      </div>
    </div>
  );
}
