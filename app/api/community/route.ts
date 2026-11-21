import { NextRequest, NextResponse } from 'next/server';
import { getCommunityMetrics, logCommunityAction } from '@/lib/community/service';

export async function GET() {
  const data = getCommunityMetrics();
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const pledgeId = body?.pledgeId;

    if (!pledgeId || typeof pledgeId !== 'string') {
      return NextResponse.json({ error: 'Valid pledgeId is required.' }, { status: 400 });
    }

    const result = logCommunityAction(pledgeId);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Failed to record community action.' }, { status: 500 });
  }
}
