'use client';

import React, { useState } from 'react';
import { DayPlanSlot } from '@/types/recommendation';
import {
  Dumbbell,
  Train,
  Wind,
  Moon,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface DayPlannerTimelineProps {
  timeline: DayPlanSlot[];
  severeModeActive: boolean;
}

export function DayPlannerTimeline({ timeline }: DayPlannerTimelineProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const getSlotIcon = (activityType: string) => {
    switch (activityType) {
      case 'workout':
        return <Dumbbell className="h-4 w-4 text-cyan-400" aria-hidden="true" />;
      case 'commute':
        return <Train className="h-4 w-4 text-emerald-400" aria-hidden="true" />;
      case 'ventilation':
        return <Wind className="h-4 w-4 text-amber-400" aria-hidden="true" />;
      case 'indoor':
        return <Moon className="h-4 w-4 text-indigo-400" aria-hidden="true" />;
      default:
        return <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />;
    }
  };

  return (
    <section aria-labelledby="planner-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1">
        <div>
          <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
            YOUR DAY SCHEDULE
          </span>
          <h2 id="planner-heading" className="text-xl font-bold text-white tracking-tight">
            Daily Clean-Air Plan
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Adapted dynamically to today&apos;s diurnal atmospheric inversion curves
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:p-5 divide-y divide-slate-800/80">
        {timeline.map((slot, idx) => {
          const isExpanded = expandedIndex === idx;
          const slotPanelId = `planner-slot-${idx}`;

          return (
            <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-cyan-400 w-16 shrink-0">
                    {slot.time}
                  </span>
                  <div className="p-1 rounded-md bg-slate-800 text-slate-300">
                    {getSlotIcon(slot.activityType)}
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-white">
                      {slot.title}
                    </span>
                    <span className="text-xs text-slate-400 ml-2 hidden sm:inline">
                      → {slot.recommendedChoice}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      slot.status === 'avoid'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800/80'
                        : slot.status === 'caution'
                        ? 'bg-amber-950 text-amber-300 border border-amber-800/80'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800/80'
                    }`}
                  >
                    {slot.status === 'avoid' ? 'Hazard Window' : slot.status === 'caution' ? 'Caution' : 'Safe Window'}
                  </span>

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={slotPanelId}
                    onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                    className="p-1 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                    aria-label={isExpanded ? `Collapse ${slot.title} details` : `Expand ${slot.title} details`}
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-300 pl-19 sm:hidden">
                → {slot.recommendedChoice}
              </div>

              {isExpanded && (
                <div
                  id={slotPanelId}
                  className="pl-19 text-xs text-slate-400 space-y-1.5 pt-1 animate-in fade-in duration-150"
                >
                  <p className="text-slate-300">
                    <strong className="text-slate-200">Why it matters:</strong> {slot.whyItMatters}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Context: {slot.aqiContext}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
