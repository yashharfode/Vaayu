import { NextRequest, NextResponse } from 'next/server';
import { LocationSearchQuerySchema } from '@/lib/validation/schemas';
import { DemoAirQualityProvider } from '@/lib/air-quality/providers/demoProvider';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || '';

    const validated = LocationSearchQuerySchema.safeParse({ q });
    if (!validated.success) {
      return NextResponse.json({ error: 'Query parameter q is required (min 1 char).' }, { status: 400 });
    }

    const provider = new DemoAirQualityProvider();
    const results = await provider.searchLocations(validated.data.q);

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: 'Error searching locations' }, { status: 500 });
  }
}
