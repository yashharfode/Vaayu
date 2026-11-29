import { AssistantStructuredResponse } from '@/types/assistant';
import { ModeComparison } from '@/types/impact';
import {
  AssistantContext,
  DETERMINISTIC_RULES,
} from './responderRules';

export type { AssistantContext };

/**
 * Produces a deterministic, non-hallucinating clean-air decision response
 * grounded strictly in verified CPCB telemetry and ARAI calculations.
 */
export function generateDeterministicAssistantResponse(
  query: string,
  context: AssistantContext,
  baselineSavings: ModeComparison
): AssistantStructuredResponse {
  const lowerQuery = query.toLowerCase();
  const matched = DETERMINISTIC_RULES.find((rule) =>
    rule.keywords.some((kw) => lowerQuery.includes(kw))
  );

  if (matched) {
    return matched.build(context, baselineSavings);
  }

  const { aqi, category, city, dominantPollutant, userProfile } = context;
  return {
    summary: `VAAYU analysis for ${city}: Ambient air quality is ${category} with an AQI of ${aqi}. Dominant pollutant is ${dominantPollutant.toUpperCase()}.`,
    directRecommendation:
      aqi > 300
        ? 'Restrict outdoor exposure, wear an N95 mask outside, and transition travel to enclosed public transit.'
        : 'Maintain low-emission routines and track diurnal air quality shifts before planning outdoor tasks.',
    whyItMatters:
      'Fine particulate matter (PM2.5) bypasses the upper respiratory tract and enters bloodstream capillaries, driving cardiovascular and pulmonary stress.',
    sustainableAlternative: `Shift your ${userProfile.commuteDistanceKm} km trip to ${baselineSavings.modeName} to save an estimated ${baselineSavings.co2AvoidedKg} kg CO₂ and ₹${baselineSavings.monetarySavingsINR}.`,
    quantifiedImpactGrounded: {
      co2DifferenceKg: baselineSavings.co2AvoidedKg,
      costDifferenceINR: baselineSavings.monetarySavingsINR,
      travelTimeDifferenceMins: baselineSavings.travelTimeDeltaMinutes,
      exposureBenefit: baselineSavings.healthExposureScore,
    },
    recommendedActions: [
      {
        title: 'Review Clean-Air Day Planner',
        reason: 'Align errands with afternoon ventilation and thermal dispersion hours.',
        priority: 'high',
      },
      {
        title: 'Verify Purifier Seal',
        reason: 'Ensure bedroom windows are locked to prevent ambient smog infiltration.',
        priority: 'medium',
      },
    ],
    officialGuidanceDisclaimer: 'Grounded in deterministic CPCB standards and ARAI emissions data.',
  };
}
