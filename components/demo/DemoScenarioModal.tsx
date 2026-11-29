'use client';

import React, { useEffect, useRef } from 'react';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';
import { Button } from '@/components/ui/Button';
import { X, CheckCircle2, Cpu } from 'lucide-react';

interface DemoScenarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeScenarioId?: string;
  onSelectScenario: (id: string | undefined) => void;
}

export function DemoScenarioModal({
  isOpen,
  onClose,
  activeScenarioId,
  onSelectScenario,
}: DemoScenarioModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl text-slate-100 max-h-[85vh] overflow-y-auto space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800/50">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <h2 id="demo-modal-title" className="text-base font-bold text-white">
                Developer & Judge Testing Scenarios
              </h2>
              <p className="text-xs text-slate-400">
                Pre-configured environmental test cases to evaluate system behaviors and edge cases.
              </p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close demo scenario dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Live Provider Option */}
        <div className="p-3 rounded-xl border border-slate-700/60 bg-slate-800/40 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-white">Live Telemetry Mode</span>
            <p className="text-[11px] text-slate-400">Fetches live CPCB CAAQMS readings for the selected city</p>
          </div>
          <Button
            size="sm"
            variant={!activeScenarioId ? 'secondary' : 'outline'}
            onClick={() => {
              onSelectScenario(undefined);
              onClose();
            }}
          >
            {!activeScenarioId ? 'Active' : 'Switch to Live'}
          </Button>
        </div>

        {/* 10 Test Cases Grid */}
        <div className="space-y-4">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              AQI Spectrum Scenarios
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_SCENARIOS.filter((s) => s.category === 'aqi_levels').map((scenario) => {
                const isActive = activeScenarioId === scenario.id;
                return (
                  <button
                    key={scenario.id}
                    onClick={() => {
                      onSelectScenario(scenario.id);
                      onClose();
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200'
                        : 'border-slate-800 bg-slate-800/40 hover:bg-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{scenario.name}</span>
                      {isActive && <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{scenario.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Edge Cases & Resilience
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_SCENARIOS.filter((s) => s.category === 'edge_cases').map((scenario) => {
                const isActive = activeScenarioId === scenario.id;
                return (
                  <button
                    key={scenario.id}
                    onClick={() => {
                      onSelectScenario(scenario.id);
                      onClose();
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200'
                        : 'border-slate-800 bg-slate-800/40 hover:bg-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{scenario.name}</span>
                      {isActive && <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{scenario.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              User Personas
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DEMO_SCENARIOS.filter((s) => s.category === 'user_personas').map((scenario) => {
                const isActive = activeScenarioId === scenario.id;
                return (
                  <button
                    key={scenario.id}
                    onClick={() => {
                      onSelectScenario(scenario.id);
                      onClose();
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200'
                        : 'border-slate-800 bg-slate-800/40 hover:bg-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{scenario.name}</span>
                      {isActive && <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{scenario.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
