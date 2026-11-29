'use client';

import React, { useState } from 'react';
import { DayPlanSlot } from '@/types/recommendation';
import { PLANNER_STATUS_BADGE_STYLES } from '@/lib/utils/formatters';
import { Dumbbell, Train, Wind, Moon, Clock, ChevronDown, ChevronUp } from 'lucide-react';

interface DayPlannerTimelineProps {
  timeline: DayPlanSlot[];
  severeModeActive: boolean;
}

const SLOT_ICON_MAP: Record<
  DayPlanSlot['activityType'],
  { Icon: React.ComponentType<{ className?: string }>; colorClass: string }
> = {
  workout: { Icon: Dumbbell, colorClass: 'text-cyan-400' },
  commute: { Icon: Train, colorClass: 'text-emerald-400' },
  ventilation: { Icon: Wind, colorClass: 'text-amber-400' },
  indoor: { Icon: Moon, colorClass: 'text-indigo-400' },
  evening: { Icon: Clock, colorClass: 'text-slate-400' },
};

/**
 * Compact 24-hour diurnal clean-air schedule with expandable rationale per time slot.
 */
export function DayPlannerTimeline({ timeline }: DayPlannerTimelineProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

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
          const { Icon, colorClass } = SLOT_ICON_MAP[slot.activityType];
          const statusBadge = PLANNER_STATUS_BADGE_STYLES[slot.status];

          return (
            <div key={slot.time} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-cyan-400 w-16 shrink-0">
                    {slot.time}
                  </span>
                  <div className="p-1 rounded-md bg-slate-800 text-slate-300">
                    <Icon className={`h-4 w-4 ${colorClass}`} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-white">{slot.title}</span>
                    <span className="text-xs text-slate-400 ml-2 hidden sm:inline">
                      → {slot.recommendedChoice}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusBadge.className}`}>
                    {statusBadge.label}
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

              <div className="text-xs text-slate-300 pl-19 sm:hidden">→ {slot.recommendedChoice}</div>

              {isExpanded && (
                <div
                  id={slotPanelId}
                  className="pl-19 text-xs text-slate-400 space-y-1.5 pt-1 animate-in fade-in duration-150"
                >
                  <p className="text-slate-300">
                    <strong className="text-slate-200">Why it matters:</strong> {slot.whyItMatters}
                  </p>
                  <p className="text-[11px] text-slate-400">Context: {slot.aqiContext}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
