'use client';

import { AssistantMessage } from '@/types/assistant';
import { formatTimeDelta } from '@/lib/utils/formatters';
import { Leaf, IndianRupee, Clock } from 'lucide-react';

interface AssistantMessageBubbleProps {
  message: AssistantMessage;
  stationName: string;
  aqi: number;
}

/**
 * Renders a single user or grounded assistant message bubble inside Ask VAAYU.
 */
export function AssistantMessageBubble({
  message,
  stationName,
  aqi,
}: AssistantMessageBubbleProps) {
  const isUser = message.role === 'user';
  const structured = message.structuredResponse;

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-2xl rounded-2xl p-4 text-xs sm:text-sm ${
          isUser
            ? 'bg-cyan-600 text-white rounded-br-none'
            : 'bg-slate-900/80 border border-slate-800 text-slate-100 rounded-bl-none'
        }`}
      >
        {isUser ? (
          <p className="font-medium">{message.content}</p>
        ) : structured ? (
          <div className="space-y-3">
            <div>
              <span className="text-[10px] font-bold uppercase text-cyan-400 block tracking-wider">
                Recommendation
              </span>
              <p className="text-sm font-bold text-white mt-0.5 leading-snug">
                {structured.directRecommendation}
              </p>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
                Why
              </span>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                {structured.whyItMatters}
              </p>
            </div>

            {structured.quantifiedImpactGrounded && (
              <div className="rounded-xl bg-slate-800/60 p-2.5 flex flex-wrap gap-3 text-xs">
                {structured.quantifiedImpactGrounded.co2DifferenceKg !== undefined && (
                  <span className="text-emerald-300 font-medium flex items-center gap-1">
                    <Leaf className="h-3 w-3" aria-hidden="true" />
                    ↓ ~{structured.quantifiedImpactGrounded.co2DifferenceKg} kg CO₂
                  </span>
                )}
                {structured.quantifiedImpactGrounded.costDifferenceINR !== undefined && (
                  <span className="text-amber-300 font-medium flex items-center gap-1">
                    <IndianRupee className="h-3 w-3" aria-hidden="true" />
                    ~₹{structured.quantifiedImpactGrounded.costDifferenceINR} saved
                  </span>
                )}
                {structured.quantifiedImpactGrounded.travelTimeDifferenceMins !== undefined && (
                  <span className="text-slate-300 flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatTimeDelta(structured.quantifiedImpactGrounded.travelTimeDifferenceMins)}
                  </span>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 italic">
              Data used: CPCB {stationName} ({aqi} AQI) &bull; ARAI emissions methodology
            </div>
          </div>
        ) : (
          <p className="leading-relaxed">{message.content}</p>
        )}
      </div>
    </div>
  );
}
