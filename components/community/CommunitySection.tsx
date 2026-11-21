'use client';

import React, { useState, useEffect } from 'react';
import { CityCommunityLeaderboard, CommunityMetric, CommunityPledgeAction } from '@/types/community';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  Users,
  Leaf,
  IndianRupee,
  Train,
  CheckCircle2,
  Trophy,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { formatNumber, formatCurrencyINR } from '@/lib/utils';

export function CommunitySection() {
  const [metrics, setMetrics] = useState<CommunityMetric>({
    totalActiveCitizens: 14892,
    cleanCommutesLoggedThisWeek: 38450,
    totalCo2AvoidedKg: 52410.8,
    fuelSavedINR: 4280500,
    activeCitiesCount: 8,
    topContributingCity: 'Delhi-NCR',
  });

  const [pledges, setPledges] = useState<CommunityPledgeAction[]>([
    {
      id: 'pledge-metro',
      category: 'transit',
      title: 'Chose Delhi Metro over Personal Car/Cab',
      participantsCount: 8420,
      estimatedCo2PerActionKg: 1.4,
      description: 'Avoided solo tailpipe emissions and traffic idling.',
    },
    {
      id: 'pledge-indoor-workout',
      category: 'lifestyle',
      title: 'Shifted Morning Cardio Indoors (Smog Avoidance)',
      participantsCount: 5210,
      estimatedCo2PerActionKg: 0.0,
      description: 'Prevented acute pulmonary PM2.5 deposition during morning inversion.',
    },
    {
      id: 'pledge-no-incense',
      category: 'indoor',
      title: 'Eliminated Indoor Agarbatti & Mosquito Coils',
      participantsCount: 6890,
      estimatedCo2PerActionKg: 0.2,
      description: 'Reduced domestic indoor PM2.5 spikes by up to 80%.',
    },
    {
      id: 'pledge-engine-idle',
      category: 'transit',
      title: 'Switched Off Engine at Long Red Lights (>20s)',
      participantsCount: 11450,
      estimatedCo2PerActionKg: 0.35,
      description: 'Curtailed concentrated toxic micro-plumes at traffic junctions.',
    },
  ]);

  const [loggedActions, setLoggedActions] = useState<Record<string, boolean>>({});

  const handleTakePledge = async (pledgeId: string) => {
    if (loggedActions[pledgeId]) return;

    setLoggedActions((prev) => ({ ...prev, [pledgeId]: true }));

    // Optimistic UI update
    setPledges((prev) =>
      prev.map((p) => (p.id === pledgeId ? { ...p, participantsCount: p.participantsCount + 1 } : p))
    );

    setMetrics((prev) => ({
      ...prev,
      totalActiveCitizens: prev.totalActiveCitizens + 1,
      cleanCommutesLoggedThisWeek: prev.cleanCommutesLoggedThisWeek + 1,
      totalCo2AvoidedKg: Number((prev.totalCo2AvoidedKg + 1.2).toFixed(1)),
      fuelSavedINR: prev.fuelSavedINR + 85,
    }));

    try {
      await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pledgeId }),
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md space-y-4">
        <div>
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            Collective Clean-Air Movement
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-1">
            Community Clean-Air Impact
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Individual decisions compound into massive regional emissions reductions.
            Here is what conscious urban citizens achieved across Indian metros this week.
          </p>
        </div>

        {/* Aggregate Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
          <div className="rounded-2xl bg-slate-800/60 p-4 border border-slate-700/60">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
              <Users className="h-4 w-4 text-cyan-400" />
              Active Citizens
            </span>
            <p className="text-2xl md:text-3xl font-black text-white font-mono mt-1">
              {formatNumber(metrics.totalActiveCitizens, 0)}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-800/60 p-4 border border-slate-700/60">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
              <Train className="h-4 w-4 text-cyan-400" />
              Clean Commutes
            </span>
            <p className="text-2xl md:text-3xl font-black text-white font-mono mt-1">
              {formatNumber(metrics.cleanCommutesLoggedThisWeek, 0)}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-800/60 p-4 border border-slate-700/60">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
              <Leaf className="h-4 w-4 text-emerald-400" />
              Total CO₂ Avoided
            </span>
            <p className="text-2xl md:text-3xl font-black text-emerald-400 font-mono mt-1">
              {formatNumber(metrics.totalCo2AvoidedKg / 1000, 1)} Tons
            </p>
          </div>

          <div className="rounded-2xl bg-slate-800/60 p-4 border border-slate-700/60">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
              <IndianRupee className="h-4 w-4 text-amber-400" />
              Fuel Money Saved
            </span>
            <p className="text-2xl md:text-3xl font-black text-amber-300 font-mono mt-1">
              {formatCurrencyINR(metrics.fuelSavedINR)}
            </p>
          </div>
        </div>
      </div>

      {/* Community Action Pledges */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
          Log Your Sustainable Action Today (One-Click)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pledges.map((pledge) => {
            const hasLogged = loggedActions[pledge.id];

            return (
              <Card
                key={pledge.id}
                className="flex flex-col justify-between border-slate-800/80 bg-slate-900/60 p-5 space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h4 className="text-sm font-bold text-white">
                      {pledge.title}
                    </h4>
                    <span className="text-[11px] font-mono text-cyan-400 font-semibold">
                      {formatNumber(pledge.participantsCount, 0)} logged
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    {pledge.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[11px] text-emerald-400 font-medium">
                    Saves ~{pledge.estimatedCo2PerActionKg} kg CO₂ / action
                  </span>

                  <Button
                    variant={hasLogged ? 'secondary' : 'outline'}
                    size="sm"
                    disabled={hasLogged}
                    onClick={() => handleTakePledge(pledge.id)}
                  >
                    {hasLogged ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                        Logged!
                      </span>
                    ) : (
                      'I Did This Today'
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Privacy Notice Card */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4 text-xs text-slate-400 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-300">Privacy by Design Guarantee:</span>{' '}
          All community metrics are aggregated anonymously. VAAYU never records or displays individual trip histories, GPS tracks, or personally identifiable profiles on any public board.
        </div>
      </div>
    </div>
  );
}
