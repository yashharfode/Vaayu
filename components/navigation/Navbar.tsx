'use client';

import React from 'react';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';
import { Button } from '@/components/ui/Button';
import {
  Wind,
  MapPin,
  Sparkles,
  SlidersHorizontal,
  Calendar,
  Scale,
  Home,
  Users,
  LayoutDashboard,
  ShieldAlert,
} from 'lucide-react';

interface NavbarProps {
  currentCity: string;
  onSelectCity: (city: string) => void;
  activeScenarioId?: string;
  onSelectScenario: (scenarioId: string | undefined) => void;
  activeTab: 'dashboard' | 'planner' | 'impact' | 'assistant' | 'indoor' | 'community';
  onSelectTab: (tab: 'dashboard' | 'planner' | 'impact' | 'assistant' | 'indoor' | 'community') => void;
  onOpenProfile: () => void;
  isSevereActive: boolean;
}

const INDIAN_CITIES = [
  'Delhi',
  'Mumbai',
  'Bengaluru',
  'Kolkata',
  'Lucknow',
  'Pune',
  'Chennai',
  'Hyderabad',
];

export function Navbar({
  currentCity,
  onSelectCity,
  activeScenarioId,
  onSelectScenario,
  activeTab,
  onSelectTab,
  onOpenProfile,
  isSevereActive,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20 gap-2 md:gap-4">
          {/* Brand Logo & Tagline */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onSelectTab('dashboard')}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
                <div className="h-full w-full rounded-[14px] bg-slate-950 flex items-center justify-center">
                  <Wind className="h-5 w-5 text-cyan-400 group-hover:rotate-12 transition-transform" />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-black tracking-tight text-white font-sans">
                    VAAYU
                  </span>
                  <span className="text-xs">🇮🇳</span>
                </div>
                <p className="text-[10px] text-slate-400 hidden sm:block tracking-tight font-medium">
                  Know the Air. Change the Plan. Breathe Smarter.
                </p>
              </div>
            </button>
          </div>

          {/* Center: City Selector & Judge Demo Scenario Dropdown */}
          <div className="flex items-center gap-2">
            {/* City Switcher */}
            <div className="relative flex items-center">
              <MapPin className="absolute left-2.5 h-3.5 w-3.5 text-cyan-400 pointer-events-none" />
              <select
                value={currentCity}
                aria-label="Select City"
                onChange={(e) => {
                  onSelectScenario(undefined); // Clear manual demo scenario override on city change
                  onSelectCity(e.target.value);
                }}
                className="rounded-xl border border-slate-800 bg-slate-900/90 pl-8 pr-3 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {INDIAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Hackathon Judge Demo Scenarios Dropdown */}
            <div className="relative hidden md:flex items-center">
              <select
                value={activeScenarioId || ''}
                aria-label="Hackathon Judge Demo Scenarios"
                onChange={(e) => onSelectScenario(e.target.value || undefined)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  activeScenarioId
                    ? 'border-cyan-500 bg-cyan-950/80 text-cyan-300 shadow-sm'
                    : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <option value="">⚡ Test Scenarios for Judges (10 Cases)</option>
                <optgroup label="AQI Spectrum (Good to Severe)">
                  {DEMO_SCENARIOS.filter((s) => s.category === 'aqi_levels').map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Edge Cases & Resilience">
                  {DEMO_SCENARIOS.filter((s) => s.category === 'edge_cases').map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="User Personas (Student, Family, Outdoor)">
                  {DEMO_SCENARIOS.filter((s) => s.category === 'user_personas').map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          {/* Right Action: Profile Settings Modal Trigger */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenProfile}
              className="text-xs gap-1.5 border-slate-700 bg-slate-900/60"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Personalize</span>
            </Button>
          </div>
        </div>

        {/* Tab Navigation Row */}
        <div className="flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-800/60 scrollbar-none text-xs">
          {[
            { id: 'dashboard', label: 'Air Dashboard', icon: LayoutDashboard },
            { id: 'planner', label: 'Clean-Air Day Plan', icon: Calendar },
            { id: 'impact', label: 'Trip Impact Engine', icon: Scale },
            { id: 'assistant', label: 'Ask VAAYU (AI)', icon: Sparkles },
            { id: 'indoor', label: 'Indoor Advisor', icon: Home },
            { id: 'community', label: 'Community Impact', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
