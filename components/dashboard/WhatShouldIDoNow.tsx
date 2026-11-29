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
  ArrowUpRight,
} from 'lucide-react';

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
        return <Train className="h-4 w-4 text-[#9be564]" aria-hidden="true" />;
      case 'outdoor_activity':
        return <Home className="h-4 w-4 text-[#9be564]" aria-hidden="true" />;
      case 'indoor_environment':
        return <Wind className="h-4 w-4 text-[#eab308]" aria-hidden="true" />;
      default:
        return <ShieldCheck className="h-4 w-4 text-[#9be564]" aria-hidden="true" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'critical':
        return (
          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7e469c]/30 text-[#e9d5ff] border border-[#7e469c]/50">
            Critical
          </span>
        );
      case 'high':
        return (
          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#eab308]/20 text-[#fde047] border border-[#eab308]/40">
            High
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#232724] text-[#d4dad6]">
            Recommended
          </span>
        );
    }
  };

  const getTargetTab = (category: string): NavTabId => {
    if (category === 'commute') return 'trips';
    if (category === 'indoor_environment') return 'indoor';
    return 'plan';
  };

  return (
    <section aria-labelledby="what-to-do-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="what-to-do-heading" className="text-sm font-semibold text-white">
          What Should I Do Now?
        </h2>
        <span className="text-xs text-[#8f9691] capitalize">
          AQI {aqi} • {profile.occupation.replace('_', ' ')}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {topActions.map((action, index) => {
          const isExpanded = expandedId === action.id;
          const panelId = `action-why-${action.id}`;

          return (
            <div
              key={action.id}
              className="rounded-2xl border border-[#262a27] bg-[#171918] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-[#636a65]">0{index + 1}</span>
                    <div className="h-7 w-7 rounded-full bg-[#232724] flex items-center justify-center">
                      {getActionIcon(action.category)}
                    </div>
                  </div>
                  {getPriorityBadge(action.priority)}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-white leading-snug">
                    {action.title}
                  </h3>
                  <p className="text-xs text-[#a4aba6] mt-1 leading-relaxed line-clamp-2">
                    {action.recommendedAction}
                  </p>
                </div>

                {action.estimatedImpact && (
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {action.estimatedImpact.co2ReductionKg !== undefined && (
                      <span className="rounded-full bg-[#9be564]/15 text-[#9be564] px-2.5 py-0.5 font-medium">
                        ↓ ~{action.estimatedImpact.co2ReductionKg} kg CO₂
                      </span>
                    )}
                    {action.estimatedImpact.costSavingsINR !== undefined && (
                      <span className="rounded-full bg-[#232724] text-[#d4dad6] px-2.5 py-0.5 font-medium">
                        ₹{action.estimatedImpact.costSavingsINR} saved
                      </span>
                    )}
                    {action.estimatedImpact.exposureReductionPercent !== undefined && (
                      <span className="rounded-full bg-[#232724] text-[#d4dad6] px-2.5 py-0.5 font-medium">
                        ↓ {action.estimatedImpact.exposureReductionPercent}% exposure
                      </span>
                    )}
                  </div>
                )}

                {isExpanded && (
                  <div
                    id={panelId}
                    className="pt-2.5 border-t border-[#262a27] space-y-1.5 text-xs text-[#a4aba6] animate-in fade-in duration-150"
                  >
                    <p>
                      <strong className="text-white">Why this matters:</strong> {action.scientificReasoning}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-2.5 border-t border-[#262a27] flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => onNavigateTab(getTargetTab(action.category))}
                  className="inline-flex items-center gap-1 text-white hover:text-[#9be564] font-medium transition-colors cursor-pointer"
                >
                  <span>Open</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => setExpandedId(isExpanded ? null : action.id)}
                  className="text-[#8f9691] hover:text-white inline-flex items-center gap-0.5 cursor-pointer"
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
