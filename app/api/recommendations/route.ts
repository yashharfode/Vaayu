import { NextRequest, NextResponse } from 'next/server';
import { generateDeterministicCleanAirPlan } from '@/lib/recommendations/engine';
import { RecommendationRequestSchema } from '@/lib/validation/schemas';
import { AirQualitySnapshot } from '@/types/airQuality';
import {
  checkRateLimit,
  createRateLimitResponse,
  getClientIp,
} from '@/lib/security/sanitizer';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`recommendations-${ip}`, 60, 60_000);
    if (!rateCheck.allowed) {
      return createRateLimitResponse(rateCheck.retryAfterSeconds);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const validated = RecommendationRequestSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { error: 'Invalid snapshot or profile payload.', details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const plan = generateDeterministicCleanAirPlan(
      validated.data.snapshot as unknown as AirQualitySnapshot,
      validated.data.profile
    );
    return NextResponse.json(plan);
  } catch {
    return NextResponse.json({ error: 'Failed to generate clean air plan.' }, { status: 500 });
  }
}
