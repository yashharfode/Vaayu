import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  createRateLimitResponse,
  getClientIp,
} from '@/lib/security/sanitizer';

const MAX_JSON_BODY_BYTES = 16_384; // 16 KB upper bound per API request

export type RateLimitCheckOutcome =
  | { allowed: true; remaining: number }
  | { allowed: false; response: NextResponse };

/**
 * Enforces sliding-window per-IP rate limiting for an API route handler.
 */
export function enforceRouteRateLimit(
  request: NextRequest,
  keyPrefix: string,
  maxRequests: number,
  windowMs: number = 60_000
): RateLimitCheckOutcome {
  const ip = getClientIp(request);
  const check = checkRateLimit(`${keyPrefix}-${ip}`, maxRequests, windowMs);
  if (!check.allowed) {
    return { allowed: false, response: createRateLimitResponse(check.retryAfterSeconds) };
  }
  return { allowed: true, remaining: check.remaining };
}

export type BodyValidationOutcome<T> =
  | { ok: true; data: T }
  | { ok: false; response: NextResponse };

/**
 * Safely reads, size-checks, parses, and Zod-validates a JSON request body.
 */
export async function parseAndValidateBody<TSchema extends z.ZodTypeAny>(
  request: NextRequest,
  schema: TSchema,
  invalidMessage: string = 'Invalid input payload'
): Promise<BodyValidationOutcome<z.infer<TSchema>>> {
  const declaredLen = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(declaredLen) && declaredLen > MAX_JSON_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Request payload too large.' }, { status: 413 }),
    };
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unable to read request body.' }, { status: 400 }),
    };
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_JSON_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Request payload too large.' }, { status: 413 }),
    };
  }

  let rawBody: unknown;
  try {
    rawBody = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 }),
    };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: invalidMessage, details: parsed.error.flatten() },
        { status: 400 }
      ),
    };
  }

  return { ok: true, data: parsed.data };
}
