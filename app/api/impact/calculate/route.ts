import { NextRequest, NextResponse } from 'next/server';
import { ImpactCalculateSchema } from '@/lib/validation/schemas';
import { calculateTripImpact } from '@/lib/impact/calculator';
import { enforceRouteRateLimit, parseAndValidateBody } from '@/lib/api/routeHelpers';
import { logSafeDiagnostic } from '@/lib/security/sanitizer';

/**
 * POST /api/impact/calculate — Computes deterministic CO₂, fuel cost, and
 * travel-time comparisons across Indian urban transit modes.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const rate = enforceRouteRateLimit(request, 'impact', 60, 60_000);
    if (!rate.allowed) return rate.response;

    const body = await parseAndValidateBody(request, ImpactCalculateSchema);
    if (!body.ok) return body.response;

    const { distanceKm, baselineMode, currentAQI } = body.data;
    return NextResponse.json(calculateTripImpact(distanceKm, baselineMode, currentAQI));
  } catch (err: unknown) {
    logSafeDiagnostic('api/impact/calculate', err);
    return NextResponse.json({ error: 'Failed to calculate environmental impact' }, { status: 500 });
  }
}
