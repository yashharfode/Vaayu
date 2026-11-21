export type RecommendationCategory = 
  | 'commute'
  | 'outdoor_activity'
  | 'indoor_environment'
  | 'personal_protection'
  | 'children_and_elderly'
  | 'community_action';

export type ActionPriority = 'critical' | 'high' | 'medium' | 'low';

export interface CleanAirAction {
  id: string;
  category: RecommendationCategory;
  title: string;
  priority: ActionPriority;
  timeSlot?: string; // e.g. "07:30 - 09:30"
  recommendedAction: string;
  alternativeToAvoid: string;
  scientificReasoning: string;
  estimatedImpact?: {
    co2ReductionKg?: number;
    exposureReductionPercent?: number;
    costSavingsINR?: number;
  };
  applicabilityNote?: string;
  officialGuidanceLink?: string;
}

export interface DayPlanSlot {
  time: string;
  title: string;
  activityType: 'commute' | 'workout' | 'indoor' | 'ventilation' | 'evening';
  recommendedChoice: string;
  whyItMatters: string;
  aqiContext: string;
  status: 'recommended' | 'caution' | 'avoid';
  iconName: string;
}

export interface CleanAirPlan {
  generatedAt: string;
  aqiAtGeneration: number;
  aqiCategory: string;
  headlineSummary: string;
  actions: CleanAirAction[];
  timeline: DayPlanSlot[];
  severeModeActive: boolean;
}
