import { NextRequest, NextResponse } from 'next/server';
import { getCommunityMetrics, logCommunityAction } from '@/lib/community/service';
import { CommunityPledgeRequestSchema } from '@/lib/validation/schemas';
import { enforceRouteRateLimit, parseAndValidateBody } from '@/lib/api/routeHelpers';
import { logSafeDiagnostic } from '@/lib/security/sanitizer';

/**
 * GET /api/community — Returns anonymized community clean-air metrics and pledges.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const rate = enforceRouteRateLimit(request, 'community-get', 60, 60_000);
  if (!rate.allowed) return rate.response;

  return NextResponse.json(getCommunityMetrics());
}

/**
 * POST /api/community — Records an anonymous community clean-air pledge action.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const rate = enforceRouteRateLimit(request, 'community-post', 20, 60_000);
    if (!rate.allowed) return rate.response;

    const body = await parseAndValidateBody(
      request,
      CommunityPledgeRequestSchema,
      'Valid pledgeId is required.'
    );
    if (!body.ok) return body.response;

    return NextResponse.json(logCommunityAction(body.data.pledgeId));
  } catch (err: unknown) {
    logSafeDiagnostic('api/community', err);
    return NextResponse.json({ error: 'Failed to record community action.' }, { status: 500 });
  }
}
