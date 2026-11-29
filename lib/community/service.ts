import { CityCommunityLeaderboard, CommunityMetric, CommunityPledgeAction } from '@/types/community';

// Anonymized in-memory aggregate state with realistic baseline figures
const communityMetrics: CommunityMetric = {
  totalActiveCitizens: 14892,
  cleanCommutesLoggedThisWeek: 38450,
  totalCo2AvoidedKg: 52410.8,
  fuelSavedINR: 4280500,
  activeCitiesCount: 8,
  topContributingCity: 'Delhi-NCR',
};

const communityPledges: CommunityPledgeAction[] = [
  {
    id: 'pledge-metro',
    category: 'transit',
    title: 'Chose Delhi Metro over Personal Car/Cab',
    participantsCount: 8420,
    estimatedCo2PerActionKg: 1.4,
    description: 'Avoided solo tailpipe emissions and congestion idling in urban traffic.',
  },
  {
    id: 'pledge-indoor-workout',
    category: 'lifestyle',
    title: 'Shifted Morning Cardio Indoors (Smog Avoidance)',
    participantsCount: 5210,
    estimatedCo2PerActionKg: 0.0,
    description: 'Prevented acute PM2.5 lung alveolar deposition during early morning temperature inversion.',
  },
  {
    id: 'pledge-no-incense',
    category: 'indoor',
    title: 'Eliminated Indoor Agarbatti & Mosquito Coils',
    participantsCount: 6890,
    estimatedCo2PerActionKg: 0.2,
    description: 'Reduced domestic indoor PM2.5 spikes by up to 80% in living spaces.',
  },
  {
    id: 'pledge-engine-idle',
    category: 'transit',
    title: 'Switched Off Engine at Long Red Lights (>20s)',
    participantsCount: 11450,
    estimatedCo2PerActionKg: 0.35,
    description: 'Directly curtailed hyper-concentrated micro-plumes at major urban traffic junctions.',
  },
];

const cityLeaderboard: CityCommunityLeaderboard[] = [
  { city: 'Delhi-NCR', activeUsers: 6420, co2SavedKg: 28400, transitShiftsLogged: 21300 },
  { city: 'Mumbai', activeUsers: 3100, co2SavedKg: 11200, transitShiftsLogged: 8100 },
  { city: 'Bengaluru', activeUsers: 2450, co2SavedKg: 6900, transitShiftsLogged: 4900 },
  { city: 'Kolkata', activeUsers: 1420, co2SavedKg: 3500, transitShiftsLogged: 2400 },
  { city: 'Lucknow', activeUsers: 1502, co2SavedKg: 2410, transitShiftsLogged: 1750 },
];

/**
 * Returns anonymized community clean-air participation metrics, pledges, and city leaderboard.
 */
export function getCommunityMetrics(): {
  metrics: CommunityMetric;
  pledges: CommunityPledgeAction[];
  leaderboard: CityCommunityLeaderboard[];
} {
  return {
    metrics: { ...communityMetrics },
    pledges: [...communityPledges],
    leaderboard: [...cityLeaderboard],
  };
}

/**
 * Increments anonymized community impact totals for a verified pledge identifier.
 */
export function logCommunityAction(pledgeId: string): { success: boolean; updatedMetrics: CommunityMetric } {
  const pledge = communityPledges.find((p) => p.id === pledgeId);
  if (pledge) {
    pledge.participantsCount += 1;
    communityMetrics.cleanCommutesLoggedThisWeek += 1;
    communityMetrics.totalCo2AvoidedKg = Number((communityMetrics.totalCo2AvoidedKg + pledge.estimatedCo2PerActionKg).toFixed(1));
    communityMetrics.fuelSavedINR += 85;
    communityMetrics.totalActiveCitizens += 1;
  }
  return {
    success: true,
    updatedMetrics: { ...communityMetrics },
  };
}
