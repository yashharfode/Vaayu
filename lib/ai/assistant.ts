import { AssistantStructuredResponse } from '@/types/assistant';
import { calculateTripImpact } from '../impact/calculator';
import { detectPromptInjection, sanitizeUserInput, stripUnsafeMarkup } from '../security/sanitizer';
import { AssistantStructuredOutputSchema } from '../validation/schemas';
import { TransportMode } from '@/types/userProfile';
import { env } from '../env';

interface AssistantContext {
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

export async function processAssistantQuery(
  rawUserMessage: string,
  context: AssistantContext
): Promise<AssistantStructuredResponse> {
  const sanitizedMessage = sanitizeUserInput(rawUserMessage);

  // 1. Prompt Injection Check
  const injection = detectPromptInjection(sanitizedMessage);
  if (injection.isSuspicious) {
    return {
      summary: 'Security Notice: System guidelines cannot be overridden.',
      directRecommendation: 'Please ask questions regarding air quality, daily travel routines, or indoor protection.',
      whyItMatters: 'VAAYU adheres to strict environmental and algorithmic safety guidelines.',
      sustainableAlternative: 'Explore the Clean-Air Day Planner or Impact Calculator.',
      quantifiedImpactGrounded: {},
      recommendedActions: [
        {
          title: 'Ask About Today’s Commute',
          reason: 'Compare low-emission transit routes for your specific trip distance.',
          priority: 'medium',
        },
      ],
      officialGuidanceDisclaimer: 'VAAYU provides verified environmental decision support.',
    };
  }

  // 2. Compute Deterministic Ground-Truth Impact
  const tripImpact = calculateTripImpact(
    context.userProfile.commuteDistanceKm,
    context.userProfile.primaryTransportMode as TransportMode,
    context.aqi
  );

  const baselineSavings = tripImpact.recommendedOption;

  // 3. Check for OpenAI API integration via validated env
  const apiKey = env.OPENAI_API_KEY;

  if (apiKey) {
    try {
      const systemPrompt = `You are VAAYU, an AI-powered urban air quality and clean-air decision assistant for Indian cities.
CRITICAL MANDATES:
1. Ground your answers strictly on the verified deterministic context provided below.
2. DO NOT invent or alter any AQI, pollutant concentrations, CO2 emissions, cost, or travel times. Use ONLY the exact numbers provided in context.
3. You are NOT a doctor. Do not provide medical diagnoses or prescribe medications. Refer to official public health advisories (CPCB / GRAP).
4. Provide your response as a valid JSON object matching the requested schema.

GROUNDED DETERMINISTIC CONTEXT:
- Location: ${context.city}
- Current AQI: ${context.aqi} (${context.category})
- Dominant Pollutant: ${context.dominantPollutant.toUpperCase()}
- User Role: ${context.userProfile.occupation}
- Usual Commute: ${context.userProfile.commuteDistanceKm} km via ${context.userProfile.primaryTransportMode}
- Has Children: ${context.userProfile.hasChildren ? 'Yes' : 'No'}
- Has Elderly: ${context.userProfile.hasElderly ? 'Yes' : 'No'}
- Has Air Purifier: ${context.userProfile.hasAirPurifier ? 'Yes' : 'No'}
- Exercise Habit: ${context.userProfile.outdoorExercise}
- Deterministic Trip Impact Calculation:
  * Recommended Mode: ${baselineSavings.modeName}
  * Estimated CO2 Avoided: ${baselineSavings.co2AvoidedKg} kg
  * Estimated Money Saved: ₹${baselineSavings.monetarySavingsINR}
  * Travel Time Delta: ${baselineSavings.travelTimeDeltaMinutes > 0 ? `+${baselineSavings.travelTimeDeltaMinutes} mins` : `${baselineSavings.travelTimeDeltaMinutes} mins`}
  * Exposure Rating: ${baselineSavings.healthExposureScore}

RESPONSE SCHEMA:
{
  "summary": string,
  "directRecommendation": string,
  "whyItMatters": string,
  "sustainableAlternative": string,
  "quantifiedImpactGrounded": {
    "co2DifferenceKg": number,
    "costDifferenceINR": number,
    "travelTimeDifferenceMins": number,
    "exposureBenefit": string
  },
  "recommendedActions": [
    { "title": string, "reason": string, "priority": "high"|"medium"|"low" }
  ],
  "officialGuidanceDisclaimer": string
}`;

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: sanitizedMessage },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.2, // low temperature for grounded adherence
        }),
        signal: AbortSignal.timeout(6000),
      });

      if (res.ok) {
        const data = await res.json();
        const contentStr = data.choices[0]?.message?.content;
        if (contentStr) {
          const parsed = JSON.parse(contentStr);
          const validated = AssistantStructuredOutputSchema.safeParse(parsed);
          if (validated.success) {
            // Guarantee that numerical fields remain anchored to deterministic calculation
            // and all textual fields are stripped of unsafe HTML/script constructs
            const safe = validated.data;
            return {
              summary: stripUnsafeMarkup(safe.summary),
              directRecommendation: stripUnsafeMarkup(safe.directRecommendation),
              whyItMatters: stripUnsafeMarkup(safe.whyItMatters),
              sustainableAlternative: stripUnsafeMarkup(safe.sustainableAlternative),
              quantifiedImpactGrounded: {
                co2DifferenceKg: baselineSavings.co2AvoidedKg,
                costDifferenceINR: baselineSavings.monetarySavingsINR,
                travelTimeDifferenceMins: baselineSavings.travelTimeDeltaMinutes,
                exposureBenefit: safe.quantifiedImpactGrounded.exposureBenefit
                  ? stripUnsafeMarkup(safe.quantifiedImpactGrounded.exposureBenefit)
                  : undefined,
              },
              recommendedActions: safe.recommendedActions.map((act) => ({
                title: stripUnsafeMarkup(act.title),
                reason: stripUnsafeMarkup(act.reason),
                priority: act.priority,
              })),
              officialGuidanceDisclaimer: stripUnsafeMarkup(safe.officialGuidanceDisclaimer),
            };
          }
        }
      }
    } catch {
      // Fallback seamlessly to deterministic engine
    }
  }

  // 4. Deterministic Response Engine (Always reliable, mathematically exact, anti-hallucination)
  return generateDeterministicAssistantResponse(sanitizedMessage, context, baselineSavings);
}

function generateDeterministicAssistantResponse(
  query: string,
  context: AssistantContext,
  baselineSavings: ReturnType<typeof calculateTripImpact>['recommendedOption']
): AssistantStructuredResponse {
  const lowerQuery = query.toLowerCase();
  const { aqi, category, city, userProfile } = context;

  // Question Category 1: Commute & Travel
  if (lowerQuery.includes('travel') || lowerQuery.includes('commute') || lowerQuery.includes('college') || lowerQuery.includes('office') || lowerQuery.includes('car') || lowerQuery.includes('metro')) {
    return {
      summary: `For your ${userProfile.commuteDistanceKm} km trip in ${city} under ${category} air quality (${aqi} AQI), taking the Delhi Metro / Urban Rail is the safest and lowest-emission choice.`,
      directRecommendation: `Take ${baselineSavings.modeName} instead of driving solo or taking an open two-wheeler.`,
      whyItMatters: `At ${aqi} AQI, roadside exhaust concentrations are at hazardous levels. Choosing enclosed electrified rail cuts your direct particulate inhalation exposure and prevents adding vehicle emissions to the urban basin.`,
      sustainableAlternative: `If rail is inaccessible, use an AC City Bus or organized electric carpool with an airtight N95 mask.`,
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
      officialGuidanceDisclaimer: 'Estimates calculated using ARAI/CPCB urban vehicle emission factors. Please check local CPCB / GRAP traffic advisories.',
    };
  }

  // Question Category 2: Exercise & Running Outdoors
  if (lowerQuery.includes('run') || lowerQuery.includes('jog') || lowerQuery.includes('exercise') || lowerQuery.includes('walk') || lowerQuery.includes('gym')) {
    const isDangerous = aqi >= 250;
    return {
      summary: isDangerous
        ? `Exercising outdoors today is strongly discouraged in ${city} due to ${category} conditions (${aqi} AQI).`
        : `Outdoor workouts are permissible with moderate intensity during midday in ${city} (${aqi} AQI).`,
      directRecommendation: isDangerous
        ? 'Relocate all aerobic cardio workouts indoors into a closed room with HEPA filtration.'
        : 'Schedule runs between 1:00 PM and 3:30 PM when surface particulate dispersion is highest.',
      whyItMatters: 'During intense aerobic exercise, breathing shifts from nasal to oral, bypassing nasal turbinate cilia. You inhale 6-10x more air volume, driving fine PM2.5 deep into the alveolar sacs of your lungs.',
      sustainableAlternative: 'Perform bodyweight calisthenics, resistance band training, or indoor yoga in a filtered room.',
      quantifiedImpactGrounded: {
        exposureBenefit: isDangerous ? 'Prevents acute pulmonary inflammation & asthma exacerbation' : 'Standard clean-air routine',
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
  }

  // Question Category 3: Indoor Air & Houseplants / Purifiers
  if (lowerQuery.includes('plant') || lowerQuery.includes('purifier') || lowerQuery.includes('indoor') || lowerQuery.includes('room') || lowerQuery.includes('window')) {
    return {
      summary: `In ${city} at ${aqi} AQI, indoor air quality requires active particulate filtration and deliberate infiltration sealing.`,
      directRecommendation: userProfile.hasAirPurifier
        ? 'Operate your HEPA purifier in a closed room with doors gasketed against drafts.'
        : 'Implement low-cost physical barriers: roll damp towels at bottom door gaps and avoid all open-flame combustion indoors.',
      whyItMatters: 'Outdoor PM2.5 naturally infiltrates standard buildings through window gaps and door thresholds. Without true HEPA filtration, indoor air reaches 60-75% of outdoor smog levels within 3 hours.',
      sustainableAlternative: 'Do NOT rely on houseplants to filter smog. True mechanical HEPA media is required to trap sub-micron PM2.5 particulates.',
      quantifiedImpactGrounded: {
        exposureBenefit: userProfile.hasAirPurifier ? 'Reduces indoor PM2.5 by ~75% compared to outdoor air' : 'Cuts infiltration by up to 35%',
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
    };
  }

  // Question Category 4: Children & Family Protection
  if (lowerQuery.includes('child') || lowerQuery.includes('kid') || lowerQuery.includes('elderly') || lowerQuery.includes('parent') || lowerQuery.includes('baby') || lowerQuery.includes('family')) {
    return {
      summary: `Special care is required for vulnerable household members in ${city} with current ${category} air quality (${aqi} AQI).`,
      directRecommendation: 'Keep children and senior citizens indoors in clean-air zones. Restrict school playground exposure during smog alerts.',
      whyItMatters: 'Children breathe faster per kg of body weight and their developing lungs are uniquely vulnerable to cellular damage from heavy metals carried on PM2.5 particles.',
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
      officialGuidanceDisclaimer: 'Public health advisory. Consult a licensed pediatrician or physician for specific medical symptoms.',
    };
  }

  // Default: General Clean-Air Decision Support
  return {
    summary: `VAAYU analysis for ${city}: Ambient air quality is ${category} with an AQI of ${aqi}. Dominant pollutant is ${context.dominantPollutant.toUpperCase()}.`,
    directRecommendation: aqi > 300
      ? 'Restrict outdoor exposure, wear an N95 mask outside, and transition travel to enclosed public transit.'
      : 'Maintain low-emission routines and track diurnal air quality shifts before planning outdoor tasks.',
    whyItMatters: 'Fine particulate matter (PM2.5) bypasses the upper respiratory tract and enters bloodstream capillaries, driving cardiovascular and pulmonary stress.',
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
