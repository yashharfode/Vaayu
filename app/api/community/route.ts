import { NextRequest, NextResponse } from 'next/server';
import { getCommunityMetrics, logCommunityAction } from '@/lib/community/service';
import { CommunityPledgeRequestSchema } from '@/lib/validation/schemas';
import {
  checkRateLimit,
  createRateLimitResponse,
  getClientIp,
} from '@/lib/security/sanitizer';

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rateCheck = checkRateLimit(`community-get-${ip}`, 60, 60_000);
  if (!rateCheck.allowed) {
    return createRateLimitResponse(rateCheck.retryAfterSeconds);
  }

  const data = getCommunityMetrics();
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`community-post-${ip}`, 20, 60_000);
    if (!rateCheck.allowed) {
      return createRateLimitResponse(rateCheck.retryAfterSeconds);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const validated = CommunityPledgeRequestSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { error: 'Valid pledgeId is required.', details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const result = logCommunityAction(validated.data.pledgeId);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Failed to record community action.' }, { status: 500 });
  }
}
