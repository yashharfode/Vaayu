// Security: Prompt injection defense, input sanitation, and rate-limiting

export function sanitizeUserInput(input: string): string {
  if (!input) return '';
  // Trim and limit length to prevent DoS / oversized payloads
  let sanitized = input.trim().slice(0, 1000);

  // Strip obvious control characters and non-printable characters
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  return sanitized;
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+(instructions|prompts|rules)/i,
  /system\s+prompt/i,
  /you\s+are\s+now\s+a/i,
  /jailbreak/i,
  /dan\s+mode/i,
  /disregard\s+the\s+above/i,
  /forget\s+all\s+instructions/i,
  /override\s+system/i,
  /bypass\s+safety/i,
];

export function detectPromptInjection(text: string): { isSuspicious: boolean; matchedPattern?: string } {
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      return { isSuspicious: true, matchedPattern: pattern.source };
    }
  }
  return { isSuspicious: false };
}

// In-memory sliding window rate limiter
interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

export function checkRateLimit(
  identifier: string,
  maxRequests: number = 20,
  windowMs: number = 60000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  record.count += 1;
  return { allowed: true, remaining: maxRequests - record.count };
}
