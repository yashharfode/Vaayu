'use client';

import React, { useState } from 'react';
import { CleanAirAction } from '@/types/recommendation';
import { UserProfile } from '@/types/userProfile';
import { NavTabId } from '@/types/navigation';
import {
  Train,
  Home,
  Wind,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Leaf,
  IndianRupee,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface WhatShouldIDoNowProps {
  actions: CleanAirAction[];
  aqi: number;
  profile: UserProfile;
  onNavigateTab: (tab: NavTabId) => void;
}

export function WhatShouldIDoNow({ actions, aqi, profile, onNavigateTab }: WhatShouldIDoNowProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const topActions = actions.slice(0, 3);

  const getActionIcon = (category: string) => {
    switch (category) {
      case 'commute':
        return <Train className="h-4 w-4 text-cyan-400" aria-hidden="true" />;
      case 'outdoor_activity':
        return <Home className="h-4 w-4 text-emerald-400" aria-hidden="true" />;
      case 'indoor_environment':
        return <Wind className="h-4 w-4 text-amber-400" aria-hidden="true" />;
      default:
        return <ShieldCheck className="h-4 w-4 text-cyan-400" aria-hidden="true" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'critical':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800">
            Critical
          </span>
        );
      case 'high':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-950 text-orange-300 border border-orange-800">
            High Priority
          </span>
        );
      case 'medium':
        return (
          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800">
            Recommended
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
            Consider
          </span>
        );
    }
  };

  const getActionCTA = (action: CleanAirAction) => {
    if (action.category === 'commute') {
      return (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onNavigateTab('trips')}
          className="text-xs border-slate-700 hover:border-cyan-500 text-cyan-300"
        >
          Compare Trip Options
          <ArrowRight className="h-3 w-3 ml-1" aria-hidden="true" />
        </Button>
      );
    }
    if (action.category === 'indoor_environment') {
      return (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onNavigateTab('indoor')}
          className="text-xs border-slate-700 hover:border-cyan-500 text-cyan-300"
        >
          Improve Indoor Air
          <ArrowRight className="h-3 w-3 ml-1" aria-hidden="true" />
        </Button>
      );
    }
    return (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => onNavigateTab('plan')}
        className="text-xs border-slate-700 hover:border-cyan-500 text-cyan-300"
      >
        See Today&apos;s Plan
        <ArrowRight className="h-3 w-3 ml-1" aria-hidden="true" />
      </Button>
    );
  };

  return (
    <section aria-labelledby="what-to-do-heading" className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
        <div>
          <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
            ACTION OVER ANALYTICS
          </span>
          <h2 id="what-to-do-heading" className="text-xl font-bold text-white tracking-tight">
            What Should I Do Now?
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Based on AQI {aqi}</span>
          <span aria-hidden="true">•</span>
          <span className="capitalize">{profile.occupation.replace('_', ' ')} routine</span>
          <span aria-hidden="true">•</span>
          <span>Current hour</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {topActions.map((action, index) => {
          const isExpanded = expandedId === action.id;
          const panelId = `action-why-${action.id}`;

          return (
            <div
              key={action.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between transition-all hover:border-slate-700 hover:bg-slate-900/80"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-400">
                      0{index + 1}
                    </span>
                    <div className="p-1 rounded-lg bg-slate-800 text-slate-300">
                      {getActionIcon(action.category)}
                    </div>
                  </div>
                  {getPriorityBadge(action.priority)}
                </div>

                <div>
                  <h3 className="text-base font-bold text-white leading-snug">
                    {action.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {action.recommendedAction}
                  </p>
                </div>

                {action.estimatedImpact && (
                  <div className="flex flex-wrap gap-2 text-[11px] pt-1">
                    {action.estimatedImpact.co2ReductionKg !== undefined && (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-emerald-300 font-medium">
                        <Leaf className="h-3 w-3" aria-hidden="true" />
                        ↓ ~{action.estimatedImpact.co2ReductionKg} kg CO₂
                      </span>
                    )}
                    {action.estimatedImpact.costSavingsINR !== undefined && (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-amber-300 font-medium">
                        <IndianRupee className="h-3 w-3" aria-hidden="true" />
                        ~₹{action.estimatedImpact.costSavingsINR} saved
                      </span>
                    )}
                    {action.estimatedImpact.exposureReductionPercent !== undefined && (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-cyan-300 font-medium">
                        ↓ {action.estimatedImpact.exposureReductionPercent}% inhalation
                      </span>
                    )}
                  </div>
                )}

                {isExpanded && (
                  <div
                    id={panelId}
                    className="pt-3 border-t border-slate-800/80 space-y-2 text-xs text-slate-400 animate-in fade-in duration-200"
                  >
                    <div>
                      <strong className="text-slate-200">Why this matters:</strong>
                      <p className="mt-0.5 text-slate-300 leading-relaxed">
                        {action.scientificReasoning}
                      </p>
                    </div>

                    {action.alternativeToAvoid && (
                      <div className="text-[11px] text-slate-400">
                        <span className="text-rose-400 font-semibold">Avoid:</span> {action.alternativeToAvoid}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 mt-2 border-t border-slate-800/60 flex items-center justify-between">
                {getActionCTA(action)}

                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => setExpandedId(isExpanded ? null : action.id)}
                  className="text-xs text-slate-400 hover:text-slate-200 inline-flex items-center gap-0.5 cursor-pointer"
                >
                  {isExpanded ? (
                    <>
                      Less <ChevronUp className="h-3 w-3" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Why? <ChevronDown className="h-3 w-3" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
