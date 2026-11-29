import { NextRequest, NextResponse } from 'next/server';
import { AssistantQuerySchema } from '@/lib/validation/schemas';
import { processAssistantQuery } from '@/lib/ai/assistant';
import {
  checkRateLimit,
  createRateLimitResponse,
  getClientIp,
} from '@/lib/security/sanitizer';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`assistant-${ip}`, 10, 60_000);
    if (!rateCheck.allowed) {
      return createRateLimitResponse(rateCheck.retryAfterSeconds);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const validated = AssistantQuerySchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { error: 'Malformed assistant request', details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const { userMessage, context } = validated.data;
    const response = await processAssistantQuery(userMessage, context);

    return NextResponse.json(response, {
      headers: {
        'X-RateLimit-Remaining': String(rateCheck.remaining),
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Error generating grounded assistant response.' },
      { status: 500 }
    );
  }
}
