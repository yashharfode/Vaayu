'use client';

import React, { useState } from 'react';
import { CommunityMetric, CommunityPledgeAction } from '@/types/community';
import { Users, Leaf, Train, CheckCircle2, ShieldCheck, Heart } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatNumber } from '@/lib/utils';

export function CommunitySection() {
  const [metrics, setMetrics] = useState<CommunityMetric>({
    totalActiveCitizens: 1248,
    cleanCommutesLoggedThisWeek: 312,
    totalCo2AvoidedKg: 428.5,
    fuelSavedINR: 34800,
    activeCitiesCount: 8,
    topContributingCity: 'Delhi',
  });

  const [loggedActions, setLoggedActions] = useState<Record<string, boolean>>({});

  const pledges: CommunityPledgeAction[] = [
    {
      id: 'pledge-metro',
      category: 'transit',
      title: 'Chose Metro instead of driving alone',
      participantsCount: 428,
      estimatedCo2PerActionKg: 1.4,
      description: 'Saved personal vehicle emissions during rush-hour traffic.',
    },
    {
      id: 'pledge-indoor-workout',
      category: 'lifestyle',
      title: 'Moved morning fitness workout indoors',
      participantsCount: 265,
      estimatedCo2PerActionKg: 0.0,
      description: 'Avoided acute particle inhalation during cold smog inversion.',
    },
    {
      id: 'pledge-engine-idle',
      category: 'transit',
      title: 'Switched off engine at traffic signals (>20s)',
      participantsCount: 555,
      estimatedCo2PerActionKg: 0.35,
      description: 'Reduced toxic idle smoke at busy city intersections.',
    },
  ];

  const handlePledge = (id: string, co2Kg: number) => {
    if (loggedActions[id]) return;
    setLoggedActions((prev) => ({ ...prev, [id]: true }));
    setMetrics((prev) => ({
      ...prev,
      totalActiveCitizens: prev.totalActiveCitizens + 1,
      cleanCommutesLoggedThisWeek: prev.cleanCommutesLoggedThisWeek + 1,
      totalCo2AvoidedKg: Number((prev.totalCo2AvoidedKg + co2Kg).toFixed(1)),
    }));
  };

  return (
    <section aria-labelledby="community-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1">
        <div>
          <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
            COLLECTIVE ACTION
          </span>
          <h2 id="community-heading" className="text-xl font-bold text-white tracking-tight">
            Community Impact • Delhi
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Small individual choices add up to cleaner urban air
        </p>
      </div>

      {/* Warm, Human Community Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-slate-800/40 p-3.5 border border-slate-700/50">
            <span className="text-xs text-slate-400 font-medium">People Participating</span>
            <div className="text-2xl font-bold text-white mt-1">
              {formatNumber(metrics.totalActiveCitizens, 0)}
            </div>
            <span className="text-[11px] text-slate-400">Citizens in your city</span>
          </div>

          <div className="rounded-xl bg-slate-800/40 p-3.5 border border-slate-700/50">
            <span className="text-xs text-slate-400 font-medium">Cleaner Commutes</span>
            <div className="text-2xl font-bold text-cyan-400 mt-1">
              {formatNumber(metrics.cleanCommutesLoggedThisWeek, 0)}
            </div>
            <span className="text-[11px] text-slate-400">Transit shifts this week</span>
          </div>

          <div className="rounded-xl bg-slate-800/40 p-3.5 border border-slate-700/50">
            <span className="text-xs text-slate-400 font-medium">Estimated CO₂ Avoided</span>
            <div className="text-2xl font-bold text-emerald-400 mt-1">
              ~{formatNumber(metrics.totalCo2AvoidedKg, 1)} kg
            </div>
            <span className="text-[11px] text-slate-400">Direct urban reduction</span>
          </div>
        </div>

        {/* Action Pledges */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <span className="text-xs font-semibold text-slate-300 block">
            Add your action today:
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {pledges.map((p) => {
              const hasPledged = loggedActions[p.id];

              return (
                <div
                  key={p.id}
                  className="rounded-xl bg-slate-800/40 p-3 flex flex-col justify-between border border-slate-700/40"
                >
                  <div>
                    <h4 className="text-xs font-bold text-white">{p.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">{p.description}</p>
                  </div>

                  <div className="pt-3 mt-2 border-t border-slate-700/50 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">{p.participantsCount} logged</span>
                    <Button
                      size="sm"
                      variant={hasPledged ? 'secondary' : 'outline'}
                      disabled={hasPledged}
                      onClick={() => handlePledge(p.id, p.estimatedCo2PerActionKg)}
                      className="text-xs py-1 px-2.5 h-auto"
                    >
                      {hasPledged ? 'Logged!' : 'I Did This'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-1 text-[11px] text-slate-400 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span>Privacy note: Metrics are anonymized aggregates. No individual travel history is stored.</span>
        </div>
      </div>
    </section>
  );
}
