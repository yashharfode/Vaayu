'use client';

import React from 'react';
import { NavTabId } from '@/types/navigation';
import { Wind, MapPin, SlidersHorizontal, Cpu, ChevronRight } from 'lucide-react';

interface NavbarProps {
  currentCity: string;
  onSelectCity: (city: string) => void;
  currentAQI?: number;
  activeScenarioId?: string;
  onOpenDemoModal: () => void;
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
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
] as const;

const TAB_TITLES: Record<NavTabId, string> = {
  home: 'Air Overview',
  plan: 'Day Plan',
  trips: 'Trip Impact',
  assistant: 'Ask VAAYU',
  indoor: 'Indoor Air',
  community: 'Community',
};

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
    <header className="sticky top-0 z-40 w-full border-b border-[#232724] bg-[#0e100f]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Mobile Logo or Desktop Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="md:hidden flex items-center gap-2 cursor-pointer"
            aria-label="VAAYU Home"
          >
            <div className="h-8 w-8 rounded-full border border-[#9be564]/50 bg-[#171918] flex items-center justify-center">
              <Wind className="h-4 w-4 text-[#9be564]" aria-hidden="true" />
            </div>
            <span className="text-base font-bold text-white">vaayu</span>
          </button>

          <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-xs text-[#8f9691]">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Overview
            </button>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{currentCity}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-white font-medium">{TAB_TITLES[activeTab]}</span>
          </nav>
        </div>

        {/* Right: Minimal Controls */}
        <div className="flex items-center gap-2">
          <div className="relative flex items-center">
            <MapPin className="absolute left-3 h-3.5 w-3.5 text-[#9be564] pointer-events-none" aria-hidden="true" />
            <select
              value={currentCity}
              aria-label="Change city"
              onChange={(e) => onSelectCity(e.target.value)}
              className="rounded-full border border-[#262a27] bg-[#171918] pl-8 pr-3.5 py-1.5 text-xs font-medium text-white hover:border-[#383e3a] focus:outline-none focus:border-[#9be564] cursor-pointer"
            >
              {INDIAN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c} {currentCity === c && currentAQI ? `• ${currentAQI}` : ''}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenDemoModal}
            aria-label="Open Demo Mode Scenarios"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              activeScenarioId
                ? 'bg-[#9be564]/15 text-[#9be564] border border-[#9be564]/40'
                : 'bg-[#171918] text-[#8f9691] border border-[#262a27] hover:text-white'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{activeScenarioId ? 'Demo On' : 'Demo'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Personalize household and commute profile"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#171918] border border-[#262a27] hover:border-[#383e3a] text-xs font-medium text-white transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#8f9691]" aria-hidden="true" />
            <span className="hidden sm:inline">Profile</span>
          </button>
        </div>
      </div>
    </header>
  );
}
