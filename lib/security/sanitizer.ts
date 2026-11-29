import { NextResponse } from 'next/server';

/**
 * Sanitizes untrusted user input: trims whitespace, caps length,
 * and strips control characters and dangerous HTML/script tags.
 */
export function sanitizeUserInput(input: string, maxLength: number = 500): string {
  if (!input) return '';
  let sanitized = input.trim().slice(0, maxLength);
  // Strip control characters and non-printable bytes
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  // Strip raw HTML script/iframe tags from user input
  sanitized = stripUnsafeMarkup(sanitized);
  return sanitized;
}

/**
 * Strips potentially dangerous HTML/script constructs from text before rendering or returning.
 */
export function stripUnsafeMarkup(text: string): string {
  if (!text) return '';
  return text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<\/?(script|iframe|object|embed|svg|style)\b[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, '')
    .replace(/javascript\s*:/gi, '');
}

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /system\s+prompt/i,
  /you\s+are\s+now\s+a/i,
  /jailbreak/i,
  /dan\s+mode/i,
  /disregard\s+(the\s+)?(above|previous|all)/i,
  /forget\s+(all\s+)?(previous\s+)?instructions/i,
  /override\s+(system|safety|rules)/i,
  /bypass\s+(safety|security|filters)/i,
  /reveal\s+(your\s+)?(system|secret|api\s*key|prompt)/i,
  /<\s*script/i,
];

/**
 * Detects common prompt-injection and XSS-style attack patterns in user queries.
 */
export function detectPromptInjection(text: string): { isSuspicious: boolean; matchedPattern?: string } {
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      return { isSuspicious: true, matchedPattern: pattern.source };
    }
  }
  return { isSuspicious: false };
}

/**
 * Sliding-window per-identifier rate limiter.
 */
const slidingWindowMap = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  identifier: string,
  maxRequests: number = 10,
  windowMs: number = 60_000
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = slidingWindowMap.get(identifier) ?? [];

  // Prune expired timestamps outside the current sliding window
  const recent = timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= maxRequests) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterMs = Math.max(1000, oldestInWindow + windowMs - now);
    const retryAfterSeconds = Math.ceil(retryAfterMs / 1000);
    slidingWindowMap.set(identifier, recent);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  slidingWindowMap.set(identifier, recent);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Safely extracts client IP from request headers without throwing if headers are absent.
 */
export function getClientIp(request: Request): string {
  try {
    const forwarded = request.headers.get('x-forwarded-for');
    if (forwarded) {
      const firstIp = forwarded.split(',')[0]?.trim();
      if (firstIp) return firstIp;
    }
    const realIp = request.headers.get('x-real-ip')?.trim();
    if (realIp) return realIp;
  } catch {
    // Fail-safe when headers are unavailable in test/edge contexts
  }
  return 'anonymous';
}

/**
 * Builds a standardized 429 Too Many Requests JSON response with Retry-After header.
 */
export function createRateLimitResponse(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    {
      error: `Too many requests. Please wait ${retryAfterSeconds} seconds before trying again.`,
      retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
      },
    }
  );
}
