import { NextRequest, NextResponse } from 'next/server';
import { AirQualityQuerySchema } from '@/lib/validation/schemas';
import { AirQualityProviderFactory, ProviderType } from '@/lib/air-quality/providers/providerFactory';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';
import {
  checkRateLimit,
  createRateLimitResponse,
  getClientIp,
} from '@/lib/security/sanitizer';

export async function GET(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`aqi-${ip}`, 60, 60_000);
    if (!rateCheck.allowed) {
      return createRateLimitResponse(rateCheck.retryAfterSeconds);
    }

    const { searchParams } = new URL(request.url);
    const rawParams = {
      city: searchParams.get('city') || undefined,
      lat: searchParams.get('lat') || undefined,
      lon: searchParams.get('lon') || undefined,
      provider: searchParams.get('provider') || undefined,
      scenarioId: searchParams.get('scenarioId') || undefined,
    };

    const parsed = AirQualityQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { city = 'Delhi', lat, lon, provider = 'cpcb', scenarioId } = parsed.data;

    if (scenarioId) {
      const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
      if (scenario) {
        if (scenario.isApiErrorSimulation) {
          return NextResponse.json(
            {
              error: 'Simulated Upstream CPCB/OpenAQ API connection timeout (Demo Scenario 6).',
              isSimulation: true,
              recoveryHint: 'Switch to live provider or another demo scenario.',
            },
            { status: 503 }
          );
        }
        return NextResponse.json(scenario.airQualitySnapshot, {
          headers: {
            'Cache-Control': 'no-store',
            'X-VAAYU-Scenario': scenario.id,
          },
        });
      }
    }

    const aqiProvider = AirQualityProviderFactory.getProvider(provider as ProviderType);

    const snapshot =
      lat !== undefined && lon !== undefined
        ? await aqiProvider.getLiveAirQuality(lat, lon)
        : await aqiProvider.getCityAirQuality(city);

    return NextResponse.json(snapshot, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to retrieve air quality snapshot. Please retry or select Demo Mode.' },
      { status: 500 }
    );
  }
}
