import { NextRequest, NextResponse } from 'next/server';
import { AssistantQuerySchema } from '@/lib/validation/schemas';
import { processAssistantQuery } from '@/lib/ai/assistant';
import { checkRateLimit } from '@/lib/security/sanitizer';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'local';
    const rateCheck = checkRateLimit(`assistant-${ip}`, 25, 60000);
    if (!rateCheck.allowed) {
      return NextResponse.json({ error: 'Too many queries. Please wait 60 seconds before asking again.' }, { status: 429 });
    }

    const body = await request.json();
    const validated = AssistantQuerySchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json({ error: 'Malformed assistant request', details: validated.error.format() }, { status: 400 });
    }

    const { userMessage, context } = validated.data;
    const response = await processAssistantQuery(userMessage, context);

    return NextResponse.json(response);
  } catch {
    return NextResponse.json({ error: 'Error generating grounded assistant response.' }, { status: 500 });
  }
}
