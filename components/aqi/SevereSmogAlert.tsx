'use client';

import React from 'react';
import { AlertOctagon, ExternalLink, ShieldCheck } from 'lucide-react';

interface SevereSmogAlertProps {
  aqi: number;
  category: string;
  grapStage?: number;
}

export function SevereSmogAlert({ aqi, category, grapStage = 4 }: SevereSmogAlertProps) {
  if (aqi < 400 && (!grapStage || grapStage < 4)) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="relative overflow-hidden rounded-2xl border-2 border-red-600 bg-red-950/80 p-5 md:p-6 text-white shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-300"
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-red-600 p-3 text-white shadow-lg shrink-0">
            <AlertOctagon className="h-7 w-7 animate-pulse" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-red-700 px-2 py-0.5 text-xs font-black uppercase tracking-wider text-red-100">
                CRITICAL HEALTH WARNING
              </span>
              <span className="text-sm font-bold text-red-200">
                AQI {aqi} — {category.toUpperCase()} EMERGENCY
              </span>
            </div>

            <h2 className="mt-1 text-lg font-bold text-white leading-tight">
              Severe Winter Smog Inversion Active — Emergency Protocols Enforced
            </h2>

            <p className="mt-1 text-sm text-red-200/90 leading-relaxed max-w-3xl">
              Toxicity levels pose serious health risks to the entire population. All outdoor cardio exercises must be suspended immediately. 
              Vulnerable groups (children, elderly, asthma patients) must remain strictly indoors with HEPA air filtration. 
              Certified N95/FFP2 respirators are mandatory if stepping outdoors.
            </p>

            <div className="mt-3 flex flex-wrap gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-900/60 px-2.5 py-1 text-red-200 border border-red-700/50">
                <ShieldCheck className="h-3.5 w-3.5 text-red-300" />
                GRAP Stage IV Measures Active
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-900/60 px-2.5 py-1 text-red-200 border border-red-700/50">
                Enclosed Metro Transit Priority
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-900/60 px-2.5 py-1 text-red-200 border border-red-700/50">
                Keep Windows Sealed Shut
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 w-full md:w-auto">
          <a
            href="https://cpcb.nic.in/grap-action-plan/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-red-950 hover:bg-red-50 transition-colors shadow-md"
          >
            Official CPCB GRAP Advisory
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-900/80 hover:bg-red-900 px-4 py-2 text-xs font-semibold text-red-200 border border-red-700/60 transition-colors"
          >
            WHO Health Guidelines
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
