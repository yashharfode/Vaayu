import { NextRequest, NextResponse } from 'next/server';
import { generateDeterministicCleanAirPlan } from '@/lib/recommendations/engine';
import { RecommendationRequestSchema } from '@/lib/validation/schemas';
import { AirQualitySnapshot } from '@/types/airQuality';
import { enforceRouteRateLimit, parseAndValidateBody } from '@/lib/api/routeHelpers';

/**
 * POST /api/recommendations — Generates a personalized deterministic clean-air
 * action plan and 24-hour diurnal timeline from AQI snapshot and user profile.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const rate = enforceRouteRateLimit(request, 'recommendations', 60, 60_000);
    if (!rate.allowed) return rate.response;

    const body = await parseAndValidateBody(
      request,
      RecommendationRequestSchema,
      'Invalid snapshot or profile payload.'
    );
    if (!body.ok) return body.response;

    const plan = generateDeterministicCleanAirPlan(
      body.data.snapshot as unknown as AirQualitySnapshot,
      body.data.profile
    );
    return NextResponse.json(plan);
  } catch (err: unknown) {
    console.error('[api/recommendations] Generation error:', err);
    return NextResponse.json({ error: 'Failed to generate clean air plan.' }, { status: 500 });
  }
}
