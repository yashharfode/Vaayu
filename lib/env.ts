import { z } from 'zod';

/**
 * Centralized, Zod-validated environment configuration.
 * Optional API keys are parsed safely without throwing on startup;
 * when absent, VAAYU gracefully operates in deterministic grounded mode.
 */
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  OPENAI_API_KEY: z.string().trim().min(1).optional(),
  GEMINI_API_KEY: z.string().trim().min(1).optional(),
  OPENAQ_API_KEY: z.string().trim().min(1).optional(),
});

export type AppEnv = z.infer<typeof EnvSchema>;

function parseEnv(): AppEnv {
  const raw = {
    NODE_ENV: process.env.NODE_ENV,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || undefined,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || undefined,
    OPENAQ_API_KEY: process.env.OPENAQ_API_KEY || undefined,
  };

  const parsed = EnvSchema.safeParse(raw);
  if (!parsed.success) {
    // Fail-safe fallback so missing/malformed optional env vars never crash the app
    return {
      NODE_ENV: 'development',
      OPENAI_API_KEY: undefined,
      GEMINI_API_KEY: undefined,
      OPENAQ_API_KEY: undefined,
    };
  }

  return parsed.data;
}

export const env: AppEnv = parseEnv();

/** Returns true if an external LLM provider key is configured server-side. */
export function hasExternalAiProvider(): boolean {
  return Boolean(env.OPENAI_API_KEY || env.GEMINI_API_KEY);
}
