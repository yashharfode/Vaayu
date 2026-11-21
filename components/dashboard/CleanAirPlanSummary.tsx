'use client';

import React from 'react';
import { CleanAirPlan } from '@/types/recommendation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ShieldCheck, ArrowRight, Info, AlertTriangle, ShieldX } from 'lucide-react';

interface CleanAirPlanSummaryProps {
  plan: CleanAirPlan;
}

export function CleanAirPlanSummary({ plan }: CleanAirPlanSummaryProps) {
  const { actions, headlineSummary, severeModeActive } = plan;

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'critical':
        return (
          <span className="rounded-full bg-rose-950 px-2.5 py-0.5 text-xs font-bold text-rose-300 border border-rose-800">
            Critical Action
          </span>
        );
      case 'high':
        return (
          <span className="rounded-full bg-orange-950 px-2.5 py-0.5 text-xs font-semibold text-orange-300 border border-orange-800">
            High Priority
          </span>
        );
      case 'medium':
        return (
          <span className="rounded-full bg-cyan-950 px-2.5 py-0.5 text-xs font-medium text-cyan-300 border border-cyan-800">
            Recommended
          </span>
        );
      default:
        return (
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
            General
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-cyan-400" />
          <h2 className="text-base font-bold text-white">
            Your Tailored Clean-Air Plan
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-300 leading-relaxed">
          {headlineSummary}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {actions.map((act) => (
          <Card
            key={act.id}
            className={`flex flex-col justify-between transition-all ${
              act.priority === 'critical'
                ? 'border-rose-800/80 bg-gradient-to-b from-slate-900 via-slate-900 to-rose-950/20 shadow-md shadow-rose-950/30'
                : 'border-slate-800/80 bg-slate-900/70 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                <h3 className="text-sm font-bold text-white leading-tight">
                  {act.title}
                </h3>
                {getPriorityBadge(act.priority)}
              </div>

              {act.timeSlot && (
                <div className="mt-2 text-xs font-mono text-cyan-400 font-medium">
                  Window: {act.timeSlot}
                </div>
              )}

              {/* Action recommendation */}
              <div className="mt-3 space-y-2">
                <div className="rounded-xl bg-slate-800/60 p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" />
                    Recommended Choice
                  </span>
                  <p className="text-xs font-semibold text-slate-100 mt-1 leading-snug">
                    {act.recommendedAction}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-950/60 p-2.5 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
                    <ShieldX className="h-3 w-3" />
                    Alternative to Avoid
                  </span>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {act.alternativeToAvoid}
                  </p>
                </div>
              </div>

              {/* Scientific reason */}
              <div className="mt-3 text-xs text-slate-400 leading-relaxed flex items-start gap-1.5">
                <Info className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{act.scientificReasoning}</span>
              </div>
            </div>

            {/* Quantified impact */}
            {act.estimatedImpact && (
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap gap-2 text-[11px]">
                {act.estimatedImpact.co2ReductionKg !== undefined && (
                  <span className="rounded-md bg-emerald-950/60 text-emerald-300 px-2 py-0.5 border border-emerald-800/40">
                    Avoids ~{act.estimatedImpact.co2ReductionKg} kg CO₂
                  </span>
                )}
                {act.estimatedImpact.exposureReductionPercent !== undefined && (
                  <span className="rounded-md bg-cyan-950/60 text-cyan-300 px-2 py-0.5 border border-cyan-800/40">
                    Cuts PM2.5 Inhalation by {act.estimatedImpact.exposureReductionPercent}%
                  </span>
                )}
                {act.estimatedImpact.costSavingsINR !== undefined && (
                  <span className="rounded-md bg-amber-950/60 text-amber-300 px-2 py-0.5 border border-amber-800/40">
                    Saves ~₹{act.estimatedImpact.costSavingsINR}
                  </span>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
