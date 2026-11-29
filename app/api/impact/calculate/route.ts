import { NextRequest, NextResponse } from 'next/server';
import { ImpactCalculateSchema } from '@/lib/validation/schemas';
import { calculateTripImpact } from '@/lib/impact/calculator';
import {
  checkRateLimit,
  createRateLimitResponse,
  getClientIp,
} from '@/lib/security/sanitizer';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`impact-${ip}`, 60, 60_000);
    if (!rateCheck.allowed) {
      return createRateLimitResponse(rateCheck.retryAfterSeconds);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const validated = ImpactCalculateSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { error: 'Invalid input payload', details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const { distanceKm, baselineMode, currentAQI } = validated.data;
    const result = calculateTripImpact(distanceKm, baselineMode, currentAQI);

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Failed to calculate environmental impact' }, { status: 500 });
  }
}
