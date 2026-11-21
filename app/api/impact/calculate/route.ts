import { NextRequest, NextResponse } from 'next/server';
import { ImpactCalculateSchema } from '@/lib/validation/schemas';
import { calculateTripImpact } from '@/lib/impact/calculator';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = ImpactCalculateSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json({ error: 'Invalid input payload', details: validated.error.format() }, { status: 400 });
    }

    const { distanceKm, baselineMode, currentAQI } = validated.data;
    const result = calculateTripImpact(distanceKm, baselineMode, currentAQI);

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Failed to calculate environmental impact' }, { status: 500 });
  }
}
