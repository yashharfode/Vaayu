export interface CommunityMetric {
  totalActiveCitizens: number;
  cleanCommutesLoggedThisWeek: number;
  totalCo2AvoidedKg: number;
  fuelSavedINR: number;
  activeCitiesCount: number;
  topContributingCity: string;
}

export interface CommunityPledgeAction {
  id: string;
  category: 'transit' | 'indoor' | 'lifestyle';
  title: string;
  participantsCount: number;
  estimatedCo2PerActionKg: number;
  description: string;
}

export interface CityCommunityLeaderboard {
  city: string;
  activeUsers: number;
  co2SavedKg: number;
  transitShiftsLogged: number;
}
