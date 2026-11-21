import { NextRequest, NextResponse } from 'next/server';
import { generateDeterministicCleanAirPlan } from '@/lib/recommendations/engine';
import { AirQualitySnapshot } from '@/types/airQuality';
import { UserProfile } from '@/types/userProfile';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const snapshot: AirQualitySnapshot = body?.snapshot;
    const profile: UserProfile = body?.profile;

    if (!snapshot || !profile) {
      return NextResponse.json({ error: 'Both snapshot and profile are required.' }, { status: 400 });
    }

    const plan = generateDeterministicCleanAirPlan(snapshot, profile);
    return NextResponse.json(plan);
  } catch {
    return NextResponse.json({ error: 'Failed to generate clean air plan.' }, { status: 500 });
  }
}
