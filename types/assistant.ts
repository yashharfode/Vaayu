import { CleanAirAction } from './recommendation';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  structuredResponse?: AssistantStructuredResponse;
  groundedFactsUsed?: {
    location: string;
    aqi: number;
    category: string;
    dominantPollutant: string;
    commuteMode: string;
    calculatedSavings?: {
      co2Kg: number;
      costINR: number;
    };
  };
}

export interface AssistantStructuredResponse {
  summary: string;
  directRecommendation: string;
  whyItMatters: string;
  sustainableAlternative: string;
  quantifiedImpactGrounded: {
    co2DifferenceKg?: number;
    costDifferenceINR?: number;
    travelTimeDifferenceMins?: number;
    exposureBenefit?: string;
  };
  recommendedActions: {
    title: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }[];
  officialGuidanceDisclaimer: string;
}

export interface AssistantQueryRequest {
  userMessage: string;
  conversationHistory?: { role: 'user' | 'assistant'; content: string }[];
  context: {
    city: string;
    aqi: number;
    category: string;
    dominantPollutant: string;
    userProfile: {
      occupation: string;
      primaryTransportMode: string;
      commuteDistanceKm: number;
      hasChildren: boolean;
      hasElderly: boolean;
      hasAirPurifier: boolean;
      outdoorExercise: string;
    };
  };
}
