import { NextRequest, NextResponse } from 'next/server';
import { LocationSearchQuerySchema } from '@/lib/validation/schemas';
import { DemoAirQualityProvider } from '@/lib/air-quality/providers/demoProvider';
import { enforceRouteRateLimit } from '@/lib/api/routeHelpers';
import { logSafeDiagnostic } from '@/lib/security/sanitizer';

/**
 * GET /api/location/search — Searches Indian CAAQMS monitoring cities and stations.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const rate = enforceRouteRateLimit(request, 'location', 60, 60_000);
    if (!rate.allowed) return rate.response;

    const { searchParams } = new URL(request.url);
    const validated = LocationSearchQuerySchema.safeParse({
      q: searchParams.get('q') || '',
    });

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Query parameter q is required (1–100 chars).' },
        { status: 400 }
      );
    }

    const provider = new DemoAirQualityProvider();
    const results = await provider.searchLocations(validated.data.q);
    return NextResponse.json({ results });
  } catch (err: unknown) {
    if (typeof err === 'object' && err !== null && 'digest' in err) throw err;
    logSafeDiagnostic('api/location/search', err);
    return NextResponse.json({ error: 'Error searching locations' }, { status: 500 });
  }
}
