import { NextResponse } from 'next/server';

const MAX_RATE_LIMIT_BUCKETS = 5000;
const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const IPV6_REGEX = /^[0-9a-fA-F:]{2,45}$/;

/**
 * Sanitizes untrusted user input: trims whitespace, caps length,
 * and strips control characters and dangerous HTML/script tags.
 */
export function sanitizeUserInput(input: string, maxLength: number = 500): string {
  if (!input) return '';
  const trimmed = input.trim().slice(0, maxLength);
  const withoutControlChars = trimmed.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  return stripUnsafeMarkup(withoutControlChars);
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

const INJECTION_PATTERNS: ReadonlyArray<RegExp> = [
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
export function detectPromptInjection(
  text: string
): { isSuspicious: boolean; matchedPattern?: string } {
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      return { isSuspicious: true, matchedPattern: pattern.source };
    }
  }
  return { isSuspicious: false };
}

const slidingWindowMap = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function pruneExpiredBuckets(now: number, windowMs: number): void {
  if (slidingWindowMap.size < MAX_RATE_LIMIT_BUCKETS) return;
  const cutoff = now - windowMs;
  for (const [key, timestamps] of slidingWindowMap.entries()) {
    if (timestamps.every((ts) => ts <= cutoff)) {
      slidingWindowMap.delete(key);
    }
  }
  if (slidingWindowMap.size >= MAX_RATE_LIMIT_BUCKETS) {
    const oldestKey = slidingWindowMap.keys().next().value;
    if (oldestKey) slidingWindowMap.delete(oldestKey);
  }
}

/**
 * Bounded sliding-window per-identifier rate limiter preventing memory exhaustion DoS.
 */
export function checkRateLimit(
  identifier: string,
  maxRequests: number = 10,
  windowMs: number = 60_000
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = slidingWindowMap.get(identifier) ?? [];
  const recent = timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= maxRequests) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSeconds = Math.ceil(Math.max(1000, oldestInWindow + windowMs - now) / 1000);
    slidingWindowMap.set(identifier, recent);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  pruneExpiredBuckets(now, windowMs);
  recent.push(now);
  slidingWindowMap.set(identifier, recent);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}

function isValidIpFormat(candidate: string): boolean {
  return IPV4_REGEX.test(candidate) || IPV6_REGEX.test(candidate);
}

/**
 * Safely extracts and validates client IP from request headers without throwing
 * or permitting arbitrary string key injection when headers are missing or spoofed.
 */
export function getClientIp(request: Request): string {
  try {
    const forwarded = request.headers.get('x-forwarded-for');
    if (forwarded) {
      const firstIp = forwarded.split(',')[0]?.trim();
      if (firstIp && isValidIpFormat(firstIp)) return firstIp;
    }
    const realIp = request.headers.get('x-real-ip')?.trim();
    if (realIp && isValidIpFormat(realIp)) return realIp;
  } catch {
    return 'anonymous';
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
    { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
  );
}

/**
 * Logs only safe error names without leaking raw error objects, stacks, or secrets.
 */
export function logSafeDiagnostic(scope: string, err: unknown): void {
  if (process.env.NODE_ENV === 'test') return;
  const errorName = err instanceof Error ? err.name : 'UnknownError';
  console.warn(`[${scope}] Handled exception (${errorName})`);
}
