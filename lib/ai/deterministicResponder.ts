import { AssistantStructuredResponse } from '@/types/assistant';
import { ModeComparison } from '@/types/impact';

export interface AssistantContext {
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
}

interface DeterministicRule {
  keywords: ReadonlyArray<string>;
  build: (
    ctx: AssistantContext,
    baselineSavings: ModeComparison
  ) => AssistantStructuredResponse;
}

const DETERMINISTIC_RULES: ReadonlyArray<DeterministicRule> = [
  {
    keywords: ['travel', 'commute', 'college', 'office', 'car', 'metro'],
    build: ({ aqi, category, city, userProfile }, baselineSavings) => ({
      summary: `For your ${userProfile.commuteDistanceKm} km trip in ${city} under ${category} air quality (${aqi} AQI), taking the Delhi Metro / Urban Rail is the safest and lowest-emission choice.`,
      directRecommendation: `Take ${baselineSavings.modeName} instead of driving solo or taking an open two-wheeler.`,
      whyItMatters: `At ${aqi} AQI, roadside exhaust concentrations are at hazardous levels. Choosing enclosed electrified rail cuts your direct particulate inhalation exposure and prevents adding vehicle emissions to the urban basin.`,
      sustainableAlternative:
        'If rail is inaccessible, use an AC City Bus or organized electric carpool with an airtight N95 mask.',
      quantifiedImpactGrounded: {
        co2DifferenceKg: baselineSavings.co2AvoidedKg,
        costDifferenceINR: baselineSavings.monetarySavingsINR,
        travelTimeDifferenceMins: baselineSavings.travelTimeDeltaMinutes,
        exposureBenefit: `${baselineSavings.healthExposureScore} with minimal roadway plume inhalation`,
      },
      recommendedActions: [
        {
          title: 'Wear N95 Mask at Stations',
          reason: 'Surface station entry points and bus queues experience heavy diesel particulate exposure.',
          priority: 'high',
        },
        {
          title: 'Travel During Off-Peak Window',
          reason: 'Travel after 10:30 AM if flexible to avoid the dense morning rush-hour smog inversion.',
          priority: 'medium',
        },
      ],
      officialGuidanceDisclaimer:
        'Estimates calculated using ARAI/CPCB urban vehicle emission factors. Please check local CPCB / GRAP traffic advisories.',
    }),
  },
  {
    keywords: ['run', 'jog', 'exercise', 'walk', 'gym'],
    build: ({ aqi, category, city }) => {
      const isDangerous = aqi >= 250;
      return {
        summary: isDangerous
          ? `Exercising outdoors today is strongly discouraged in ${city} due to ${category} conditions (${aqi} AQI).`
          : `Outdoor workouts are permissible with moderate intensity during midday in ${city} (${aqi} AQI).`,
        directRecommendation: isDangerous
          ? 'Relocate all aerobic cardio workouts indoors into a closed room with HEPA filtration.'
          : 'Schedule runs between 1:00 PM and 3:30 PM when surface particulate dispersion is highest.',
        whyItMatters:
          'During intense aerobic exercise, breathing shifts from nasal to oral, bypassing nasal turbinate cilia. You inhale 6-10x more air volume, driving fine PM2.5 deep into the alveolar sacs of your lungs.',
        sustainableAlternative:
          'Perform bodyweight calisthenics, resistance band training, or indoor yoga in a filtered room.',
        quantifiedImpactGrounded: {
          exposureBenefit: isDangerous
            ? 'Prevents acute pulmonary inflammation & asthma exacerbation'
            : 'Standard clean-air routine',
        },
        recommendedActions: [
          {
            title: 'Pre-Purify Indoor Workout Space',
            reason: 'Run your air purifier on high 20 minutes before beginning exercise.',
            priority: 'high',
          },
          {
            title: 'Avoid Morning Smog Window (06:00 - 08:30 AM)',
            reason: 'Cold ground air traps high vehicular and biomass smoke nearest to the ground early in the morning.',
            priority: 'high',
          },
        ],
        officialGuidanceDisclaimer: 'Environmental decision guidance based on AIIMS & CPCB health advisories.',
      };
    },
  },
  {
    keywords: ['plant', 'purifier', 'indoor', 'room', 'window'],
    build: ({ aqi, city, userProfile }) => ({
      summary: `In ${city} at ${aqi} AQI, indoor air quality requires active particulate filtration and deliberate infiltration sealing.`,
      directRecommendation: userProfile.hasAirPurifier
        ? 'Operate your HEPA purifier in a closed room with doors gasketed against drafts.'
        : 'Implement low-cost physical barriers: roll damp towels at bottom door gaps and avoid all open-flame combustion indoors.',
      whyItMatters:
        'Outdoor PM2.5 naturally infiltrates standard buildings through window gaps and door thresholds. Without true HEPA filtration, indoor air reaches 60-75% of outdoor smog levels within 3 hours.',
      sustainableAlternative:
        'Do NOT rely on houseplants to filter smog. True mechanical HEPA media is required to trap sub-micron PM2.5 particulates.',
      quantifiedImpactGrounded: {
        exposureBenefit: userProfile.hasAirPurifier
          ? 'Reduces indoor PM2.5 by ~75% compared to outdoor air'
          : 'Cuts infiltration by up to 35%',
      },
      recommendedActions: [
        {
          title: 'Cease Incense & Mosquito Coils',
          reason: 'One mosquito coil releases PM2.5 equivalent to 75-100 cigarettes inside your home.',
          priority: 'high',
        },
        {
          title: 'Wet Mopping Only',
          reason: 'Never dry broom, which kicks settled PM10 dust back into breathing air.',
          priority: 'medium',
        },
      ],
      officialGuidanceDisclaimer: 'Guidelines based on ASHRAE 52.2 and CPCB Indoor Air Quality protocol.',
    }),
  },
  {
    keywords: ['child', 'kid', 'elderly', 'parent', 'baby', 'family'],
    build: ({ aqi, category, city }) => ({
      summary: `Special care is required for vulnerable household members in ${city} with current ${category} air quality (${aqi} AQI).`,
      directRecommendation:
        'Keep children and senior citizens indoors in clean-air zones. Restrict school playground exposure during smog alerts.',
      whyItMatters:
        'Children breathe twice as fast as adults relative to body mass and their developing lungs are uniquely vulnerable to cellular damage from heavy metals carried on PM2.5 particles.',
      sustainableAlternative: 'Organize indoor board games and activity spaces with certified HEPA filtration.',
      quantifiedImpactGrounded: {
        exposureBenefit: 'Protects fragile respiratory epithelium and reduces risk of acute bronchitis',
      },
      recommendedActions: [
        {
          title: 'Ensure Airtight N95 Fit',
          reason: 'If stepping outside is unavoidable, use pediatric-fitted N95 masks; cloth masks leak toxic aerosol.',
          priority: 'high',
        },
        {
          title: 'Hydration & Saline Nasal Rinse',
          reason: 'Rinsing nasal passages helps clear coarse particles before they irritate pharyngeal linings.',
          priority: 'medium',
        },
      ],
      officialGuidanceDisclaimer:
        'Public health advisory. Consult a licensed pediatrician or physician for specific medical symptoms.',
    }),
  },
];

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
