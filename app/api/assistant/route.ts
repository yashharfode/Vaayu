import { NextRequest, NextResponse } from 'next/server';
import { AssistantQuerySchema } from '@/lib/validation/schemas';
import { processAssistantQuery } from '@/lib/ai/assistant';
import { enforceRouteRateLimit, parseAndValidateBody } from '@/lib/api/routeHelpers';
import { logSafeDiagnostic } from '@/lib/security/sanitizer';

/**
 * POST /api/assistant — Answers user clean-air questions grounded strictly
 * in verified CPCB telemetry and deterministic ARAI impact calculations.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const rate = enforceRouteRateLimit(request, 'assistant', 10, 60_000);
    if (!rate.allowed) return rate.response;

    const body = await parseAndValidateBody(
      request,
      AssistantQuerySchema,
      'Malformed assistant request'
    );
    if (!body.ok) return body.response;

    const response = await processAssistantQuery(body.data.userMessage, body.data.context);
    return NextResponse.json(response, {
      headers: { 'X-RateLimit-Remaining': String(rate.remaining) },
    });
  } catch (err: unknown) {
    logSafeDiagnostic('api/assistant', err);
    return NextResponse.json(
      { error: 'Error generating grounded assistant response.' },
      { status: 500 }
    );
  }
}
