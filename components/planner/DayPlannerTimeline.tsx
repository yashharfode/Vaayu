'use client';

import React from 'react';
import { DayPlanSlot } from '@/types/recommendation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  Dumbbell,
  Train,
  Wind,
  Moon,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Car,
} from 'lucide-react';

interface DayPlannerTimelineProps {
  timeline: DayPlanSlot[];
  severeModeActive: boolean;
}

export function DayPlannerTimeline({ timeline, severeModeActive }: DayPlannerTimelineProps) {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Dumbbell':
        return <Dumbbell className="h-5 w-5" />;
      case 'Train':
        return <Train className="h-5 w-5" />;
      case 'Wind':
        return <Wind className="h-5 w-5" />;
      case 'Moon':
        return <Moon className="h-5 w-5" />;
      case 'Car':
        return <Car className="h-5 w-5" />;
      default:
        return <Clock className="h-5 w-5" />;
    }
  };

  const getStatusBadge = (status: DayPlanSlot['status']) => {
    switch (status) {
      case 'recommended':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-800/60">
            <CheckCircle2 className="h-3 w-3" />
            Recommended Window
          </span>
        );
      case 'caution':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-950/80 px-2.5 py-0.5 text-xs font-semibold text-amber-300 border border-amber-800/60">
            <AlertTriangle className="h-3 w-3" />
            Proceed with Caution
          </span>
        );
      case 'avoid':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-950/90 px-2.5 py-0.5 text-xs font-bold text-rose-300 border border-rose-800/80">
            <AlertCircle className="h-3 w-3" />
            Hazard Window: Avoid
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            Diurnal Routine Optimization
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-0.5">
            Clean-Air Day Planner
          </h2>
          <p className="text-sm text-slate-400">
            Dynamically adapted to today&apos;s thermal inversion cycles and your personal daily schedule.
          </p>
        </div>

        {severeModeActive && (
          <Badge variant="severe" className="py-1 px-3 self-start md:self-auto">
            Emergency Smog Protocols Applied
          </Badge>
        )}
      </div>

      <div className="relative border-l-2 border-slate-800 pl-4 md:pl-8 space-y-6 ml-3 md:ml-4">
        {timeline.map((slot, index) => {
          const isHazard = slot.status === 'avoid';

          return (
            <div key={index} className="relative group">
              {/* Timeline Indicator Dot */}
              <div
                className={`absolute -left-[25px] md:-left-[41px] top-1.5 h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all ${
                  isHazard
                    ? 'border-rose-500 bg-rose-950 text-rose-300'
                    : slot.status === 'caution'
                    ? 'border-amber-500 bg-amber-950 text-amber-300'
                    : 'border-cyan-400 bg-slate-900 text-cyan-300'
                }`}
              >
                <div className="h-2 w-2 rounded-full bg-current" />
              </div>

              {/* Slot Card */}
              <Card
                className={`transition-all hover:border-slate-700 ${
                  isHazard
                    ? 'border-rose-900/60 bg-gradient-to-r from-slate-900 to-rose-950/20'
                    : 'bg-slate-900/70'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-slate-800 p-2 text-slate-300">
                      {getIcon(slot.iconName)}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-cyan-400 font-mono tracking-wide">
                        {slot.time}
                      </span>
                      <h3 className="text-base font-bold text-white">
                        {slot.title}
                      </h3>
                    </div>
                  </div>

                  <div>{getStatusBadge(slot.status)}</div>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-xl bg-slate-800/40 p-3 space-y-1">
                    <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                      Recommended Action
                    </span>
                    <p className="text-sm font-bold text-slate-100 leading-snug">
                      {slot.recommendedChoice}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-800/40 p-3 space-y-1">
                    <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                      Why This Timing Matters
                    </span>
                    <p className="text-slate-300 leading-relaxed">
                      {slot.whyItMatters}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/60">
                  <span>Context: {slot.aqiContext}</span>
                </div>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
}
