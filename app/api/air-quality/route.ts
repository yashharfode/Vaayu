import { NextRequest, NextResponse } from 'next/server';
import { AirQualityQuerySchema } from '@/lib/validation/schemas';
import { AirQualityProviderFactory } from '@/lib/air-quality/providers/providerFactory';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';
import { enforceRouteRateLimit } from '@/lib/api/routeHelpers';
import { logSafeDiagnostic } from '@/lib/security/sanitizer';

/**
 * GET /api/air-quality — Retrieves normalized Indian NAQI snapshot by city,
 * coordinates, or demo scenario identifier.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const rate = enforceRouteRateLimit(request, 'aqi', 60, 60_000);
    if (!rate.allowed) return rate.response;

    const { searchParams } = new URL(request.url);
    const parsed = AirQualityQuerySchema.safeParse({
      city: searchParams.get('city') || undefined,
      lat: searchParams.get('lat') || undefined,
      lon: searchParams.get('lon') || undefined,
      provider: searchParams.get('provider') || undefined,
      scenarioId: searchParams.get('scenarioId') || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { city = 'Delhi', lat, lon, provider = 'cpcb', scenarioId } = parsed.data;

    if (scenarioId) {
      const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
      if (scenario?.isApiErrorSimulation) {
        return NextResponse.json(
          {
            error: 'Simulated Upstream CPCB/OpenAQ API connection timeout (Demo Scenario 6).',
            isSimulation: true,
            recoveryHint: 'Switch to live provider or another demo scenario.',
          },
          { status: 503 }
        );
      }
      if (scenario) {
        return NextResponse.json(scenario.airQualitySnapshot, {
          headers: { 'Cache-Control': 'no-store', 'X-VAAYU-Scenario': scenario.id },
        });
      }
    }

    const aqiProvider = AirQualityProviderFactory.getProvider(provider);
    const snapshot =
      lat !== undefined && lon !== undefined
        ? await aqiProvider.getLiveAirQuality(lat, lon)
        : await aqiProvider.getCityAirQuality(city);

    return NextResponse.json(snapshot, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60' },
    });
  } catch (err: unknown) {
    if (typeof err === 'object' && err !== null && 'digest' in err) throw err;
    logSafeDiagnostic('api/air-quality', err);
    return NextResponse.json(
      { error: 'Unable to retrieve air quality snapshot. Please retry or select Demo Mode.' },
      { status: 500 }
    );
  }
}
