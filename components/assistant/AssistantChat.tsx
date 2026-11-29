'use client';

import { useState, useRef } from 'react';
import { AssistantMessage, AssistantStructuredResponse } from '@/types/assistant';
import { AirQualitySnapshot } from '@/types/airQuality';
import { UserProfile } from '@/types/userProfile';
import { fetchJson } from '@/lib/api/client';
import { Button } from '@/components/ui/Button';
import { AssistantMessageBubble } from './AssistantMessageBubble';
import { Send, Sparkles, Code2, ShieldCheck } from 'lucide-react';

interface AssistantChatProps {
  snapshot: AirQualitySnapshot;
  profile: UserProfile;
}

const PROMPT_SUGGESTIONS: ReadonlyArray<string> = [
  'Should I travel by car or Metro today?',
  'Can I go for an outdoor run right now?',
  'How can I improve my indoor air?',
  'What precautions should my family take?',
  'Why is today’s AQI hazardous?',
];

/**
 * Interactive grounded decision assistant ("Ask VAAYU") with prompt suggestions,
 * deterministic data-used inspector, and safe offline fallback.
 */
export function AssistantChat({ snapshot, profile }: AssistantChatProps) {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'initial',
      role: 'assistant',
      content: `Hello! I am VAAYU, your clean-air decision assistant for ${snapshot.station.city}. Tell me what you need to do today, and I'll find the safest and most sustainable choice based on verified ${snapshot.aqi} AQI data.`,
      timestamp: 'Now',
    },
  ]);

  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showInspector, setShowInspector] = useState<boolean>(false);
  const msgCounterRef = useRef<number>(0);

  const handleSend = async (queryText?: string): Promise<void> => {
    const textToSend = (queryText || input).trim();
    if (!textToSend || isLoading) return;

    msgCounterRef.current += 1;
    const userMsg: AssistantMessage = {
      id: `user-${msgCounterRef.current}`,
      role: 'user',
      content: textToSend,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const data = await fetchJson<AssistantStructuredResponse>('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: textToSend,
          context: {
            city: snapshot.station.city,
            aqi: snapshot.aqi,
            category: snapshot.category,
            dominantPollutant: snapshot.dominantPollutant,
            userProfile: {
              occupation: profile.occupation,
              primaryTransportMode: profile.primaryTransportMode,
              commuteDistanceKm: profile.commuteDistanceKm,
              hasChildren: profile.hasChildren,
              hasElderly: profile.hasElderly,
              hasAirPurifier: profile.hasAirPurifier,
              outdoorExercise: profile.outdoorExercise,
            },
          },
        }),
      });

      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${msgCounterRef.current}`,
          role: 'assistant',
          content: data.summary,
          structuredResponse: data,
          timestamp: 'Just now',
        },
      ]);
    } catch (err: unknown) {
      const errorDetail = err instanceof Error ? err.message : 'Assistant service unreachable';
      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `fallback-${msgCounterRef.current}`,
          role: 'assistant',
          content: `(${errorDetail}) Under current ${snapshot.category} conditions (${snapshot.aqi} AQI in ${snapshot.station.city}), minimize outdoor exertion and prefer enclosed rail transit (Metro) over open-air driving or two-wheelers.`,
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section aria-labelledby="assistant-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
        <div>
          <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
            DECISION ASSISTANT
          </span>
          <h2 id="assistant-heading" className="text-xl font-bold text-white tracking-tight">
            Ask VAAYU
          </h2>
          <p className="text-xs text-slate-400">
            Tell me what you need to do today. Grounded strictly in factual CPCB readings and ARAI calculations.
          </p>
        </div>

        <button
          type="button"
          aria-expanded={showInspector}
          aria-controls="assistant-data-used"
          onClick={() => setShowInspector(!showInspector)}
          className="text-xs text-slate-400 hover:text-cyan-300 inline-flex items-center gap-1 self-start sm:self-auto cursor-pointer"
        >
          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showInspector ? 'Hide Grounded Data' : 'Data Used'}</span>
        </button>
      </div>

      {showInspector && (
        <div
          id="assistant-data-used"
          className="rounded-xl border border-cyan-900/60 bg-slate-900/80 p-3.5 text-xs text-slate-300 space-y-1 animate-in fade-in duration-150"
        >
          <div className="flex items-center gap-1.5 font-bold text-cyan-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Verified Data Ingestion Pipeline:</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            The AI model is fed verified telemetry ({snapshot.station.name}: {snapshot.aqi} AQI,{' '}
            {snapshot.dominantPollutant.toUpperCase()}) and deterministic ARAI emissions factors. It is strictly forbidden from synthesizing factual numbers.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {PROMPT_SUGGESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isLoading}
            onClick={() => void handleSend(q)}
            className="rounded-lg border border-slate-800 bg-slate-900/70 hover:bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="space-y-3 pt-1">
        {messages.map((m) => (
          <AssistantMessageBubble
            key={m.id}
            message={m}
            stationName={snapshot.station.name}
            aqi={snapshot.aqi}
          />
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 text-xs text-slate-400 flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 animate-spin text-cyan-400" aria-hidden="true" />
              <span>Analyzing verified telemetry &amp; calculating actions...</span>
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        className="flex gap-2 pt-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tell me what you need to do today..."
          aria-label="Ask VAAYU"
          className="flex-1 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
        />
        <Button type="submit" variant="primary" size="md" disabled={!input.trim() || isLoading} className="text-xs">
          <Send className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
          <span>Ask</span>
        </Button>
      </form>
    </section>
  );
}
