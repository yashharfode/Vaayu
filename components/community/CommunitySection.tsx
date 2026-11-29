'use client';

import { useState } from 'react';
import { CommunityMetric, CommunityPledgeAction } from '@/types/community';
import { getCommunityMetrics } from '@/lib/community/service';
import { fetchJson } from '@/lib/api/client';
import { formatNumber } from '@/lib/utils/formatters';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';

/**
 * Human-centered anonymized community impact summary with one-click pledge actions.
 */
export function CommunitySection() {
  const initialData = getCommunityMetrics();
  const [metrics, setMetrics] = useState<CommunityMetric>(initialData.metrics);
  const [pledges, setPledges] = useState<CommunityPledgeAction[]>(initialData.pledges);
  const [loggedActions, setLoggedActions] = useState<Record<string, boolean>>({});

  const handlePledge = async (id: string, co2Kg: number): Promise<void> => {
    if (loggedActions[id]) return;

    setLoggedActions((prev) => ({ ...prev, [id]: true }));
    setPledges((prev) =>
      prev.map((p) => (p.id === id ? { ...p, participantsCount: p.participantsCount + 1 } : p))
    );
    setMetrics((prev) => ({
      ...prev,
      totalActiveCitizens: prev.totalActiveCitizens + 1,
      cleanCommutesLoggedThisWeek: prev.cleanCommutesLoggedThisWeek + 1,
      totalCo2AvoidedKg: Number((prev.totalCo2AvoidedKg + co2Kg).toFixed(1)),
    }));

    try {
      await fetchJson('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pledgeId: id }),
      });
    } catch {
      // Optimistic local state remains valid even if offline
    }
  };

  return (
    <section aria-labelledby="community-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1">
        <div>
          <span className="text-[11px] font-bold text-[#9be564] uppercase tracking-wider">
            COLLECTIVE ACTION
          </span>
          <h2 id="community-heading" className="text-xl font-bold text-white tracking-tight">
            Community Impact • {metrics.topContributingCity}
          </h2>
        </div>
        <p className="text-xs text-[#8f9691]">
          Small individual choices add up to cleaner urban air
        </p>
      </div>

      <div className="rounded-2xl border border-[#262a27] bg-[#171918] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-[#0e100f] p-3.5 border border-[#262a27]">
            <span className="text-xs text-[#8f9691] font-medium">People Participating</span>
            <div className="text-2xl font-bold text-white mt-1">
              {formatNumber(metrics.totalActiveCitizens, 0)}
            </div>
            <span className="text-[11px] text-[#8f9691]">Citizens participating</span>
          </div>

          <div className="rounded-xl bg-[#0e100f] p-3.5 border border-[#262a27]">
            <span className="text-xs text-[#8f9691] font-medium">Cleaner Commutes</span>
            <div className="text-2xl font-bold text-white mt-1">
              {formatNumber(metrics.cleanCommutesLoggedThisWeek, 0)}
            </div>
            <span className="text-[11px] text-[#8f9691]">Transit shifts this week</span>
          </div>

          <div className="rounded-xl bg-[#0e100f] p-3.5 border border-[#262a27]">
            <span className="text-xs text-[#8f9691] font-medium">Estimated CO₂ Avoided</span>
            <div className="text-2xl font-bold text-[#9be564] mt-1">
              ~{formatNumber(metrics.totalCo2AvoidedKg, 1)} kg
            </div>
            <span className="text-[11px] text-[#8f9691]">Direct urban reduction</span>
          </div>
        </div>

        <div className="pt-2 border-t border-[#262a27] space-y-2">
          <span className="text-xs font-semibold text-[#d4dad6] block">Add your action today:</span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {pledges.map((p) => {
              const hasPledged = Boolean(loggedActions[p.id]);

              return (
                <div
                  key={p.id}
                  className="rounded-xl bg-[#0e100f] p-3.5 flex flex-col justify-between border border-[#262a27]"
                >
                  <div>
                    <h4 className="text-xs font-bold text-white">{p.title}</h4>
                    <p className="text-[11px] text-[#8f9691] mt-1 leading-snug">{p.description}</p>
                  </div>

                  <div className="pt-3 mt-2 border-t border-[#262a27] flex items-center justify-between">
                    <span className="text-[10px] text-[#8f9691]">
                      {formatNumber(p.participantsCount, 0)} logged
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant={hasPledged ? 'secondary' : 'outline'}
                      disabled={hasPledged}
                      onClick={() => void handlePledge(p.id, p.estimatedCo2PerActionKg)}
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

        <div className="pt-1 text-[11px] text-[#8f9691] flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#9be564] shrink-0" aria-hidden="true" />
          <span>
            Privacy note: Metrics are anonymized aggregates. No individual travel history is stored.
          </span>
        </div>
      </div>
    </section>
  );
}
