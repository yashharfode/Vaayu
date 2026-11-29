import { AssistantStructuredResponse } from '@/types/assistant';
import { ModeComparison } from '@/types/impact';
import { TransportMode } from '@/types/userProfile';
import { calculateTripImpact } from '../impact/calculator';
import {
  detectPromptInjection,
  sanitizeUserInput,
  stripUnsafeMarkup,
} from '../security/sanitizer';
import { AssistantStructuredOutputSchema } from '../validation/schemas';
import { env } from '../env';
import {
  AssistantContext,
  generateDeterministicAssistantResponse,
} from './deterministicResponder';

const SECURITY_NOTICE_RESPONSE: AssistantStructuredResponse = {
  summary: 'Security Notice: System guidelines cannot be overridden.',
  directRecommendation:
    'Please ask questions regarding air quality, daily travel routines, or indoor protection.',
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

function buildGroundedSystemPrompt(
  context: AssistantContext,
  baselineSavings: ModeComparison
): string {
  const timeDeltaLabel =
    baselineSavings.travelTimeDeltaMinutes > 0
      ? `+${baselineSavings.travelTimeDeltaMinutes} mins`
      : `${baselineSavings.travelTimeDeltaMinutes} mins`;

  return `You are VAAYU, an AI-powered urban air quality and clean-air decision assistant for Indian cities.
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
  * Travel Time Delta: ${timeDeltaLabel}
  * Exposure Rating: ${baselineSavings.healthExposureScore}`;
}

async function queryOpenAiGrounded(
  apiKey: string,
  sanitizedMessage: string,
  context: AssistantContext,
  baselineSavings: ModeComparison
): Promise<AssistantStructuredResponse | null> {
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: buildGroundedSystemPrompt(context, baselineSavings) },
          { role: 'user', content: sanitizedMessage },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const contentStr = data.choices?.[0]?.message?.content;
    if (!contentStr) return null;

    const validated = AssistantStructuredOutputSchema.safeParse(JSON.parse(contentStr));
    if (!validated.success) return null;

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
  } catch (err: unknown) {
    console.warn('[ai/assistant] Falling back to deterministic engine:', err);
    return null;
  }
}

/**
 * Processes an untrusted user query for Ask VAAYU: enforces prompt-injection defense,
 * calculates deterministic trip impacts, optionally calls OpenAI with strict Zod
 * validation, and guarantees a verified structured response.
 */
export async function processAssistantQuery(
  rawUserMessage: string,
  context: AssistantContext
): Promise<AssistantStructuredResponse> {
  const sanitizedMessage = sanitizeUserInput(rawUserMessage);

  if (detectPromptInjection(sanitizedMessage).isSuspicious) {
    return SECURITY_NOTICE_RESPONSE;
  }

  const tripImpact = calculateTripImpact(
    context.userProfile.commuteDistanceKm,
    context.userProfile.primaryTransportMode as TransportMode,
    context.aqi
  );
  const baselineSavings = tripImpact.recommendedOption;

  if (env.OPENAI_API_KEY) {
    const aiResponse = await queryOpenAiGrounded(
      env.OPENAI_API_KEY,
      sanitizedMessage,
      context,
      baselineSavings
    );
    if (aiResponse) return aiResponse;
  }

  return generateDeterministicAssistantResponse(sanitizedMessage, context, baselineSavings);
}
