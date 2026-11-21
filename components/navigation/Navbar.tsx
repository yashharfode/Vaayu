'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import {
  Wind,
  MapPin,
  Sparkles,
  SlidersHorizontal,
  Calendar,
  Compass,
  Home,
  Users,
  LayoutDashboard,
  Cpu,
} from 'lucide-react';

interface NavbarProps {
  currentCity: string;
  onSelectCity: (city: string) => void;
  currentAQI?: number;
  activeScenarioId?: string;
  onOpenDemoModal: () => void;
  activeTab: 'home' | 'plan' | 'trips' | 'assistant' | 'indoor' | 'community';
  onSelectTab: (tab: 'home' | 'plan' | 'trips' | 'assistant' | 'indoor' | 'community') => void;
  onOpenProfile: () => void;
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
  currentAQI = 415,
  activeScenarioId,
  onOpenDemoModal,
  activeTab,
  onSelectTab,
  onOpenProfile,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => onSelectTab('home')}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
              aria-label="VAAYU Home"
            >
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 p-0.5 shadow-sm group-hover:scale-105 transition-transform">
                <div className="h-full w-full rounded-[10px] bg-slate-950 flex items-center justify-center">
                  <Wind className="h-4 w-4 text-cyan-400" />
                </div>
              </div>

              <div>
                <span className="text-lg font-black tracking-tight text-white font-sans">
                  VAAYU
                </span>
                <span className="text-xs ml-1 text-slate-400">🇮🇳</span>
              </div>
            </button>

            {/* Location & Quick AQI Pill */}
            <div className="relative flex items-center">
              <MapPin className="absolute left-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
              <select
                value={currentCity}
                aria-label="Change city"
                onChange={(e) => onSelectCity(e.target.value)}
                className="rounded-lg border border-slate-800 bg-slate-900/90 pl-8 pr-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {INDIAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c} {currentCity === c && currentAQI ? `• AQI ${currentAQI}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-xs">
            {[
              { id: 'home', label: 'Home', icon: LayoutDashboard },
              { id: 'plan', label: 'Plan', icon: Calendar },
              { id: 'trips', label: 'Trips', icon: Compass },
              { id: 'assistant', label: 'Ask VAAYU', icon: Sparkles },
              { id: 'indoor', label: 'Indoor', icon: Home },
              { id: 'community', label: 'Community', icon: Users },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => onSelectTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-slate-800 text-cyan-300 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action: Demo Mode & Profile */}
          <div className="flex items-center gap-2">
            {/* Discreet Demo Mode Button */}
            <button
              onClick={onOpenDemoModal}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeScenarioId
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-700/80'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800'
              }`}
              title="Test Scenarios for Hackathon Evaluation"
            >
              <Cpu className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden sm:inline">
                {activeScenarioId ? 'Demo Mode' : 'Demo'}
              </span>
            </button>

            {/* Personalize Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenProfile}
              className="text-xs gap-1.5 border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Personalize</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
