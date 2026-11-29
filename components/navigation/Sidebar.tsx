'use client';

import React from 'react';
import { NavTabId } from '@/types/navigation';
import {
  Wind,
  LayoutGrid,
  Calendar,
  Compass,
  Sparkles,
  Home,
  Users,
  MapPin,
} from 'lucide-react';

interface SidebarProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  city: string;
  aqi?: number;
  category?: string;
  onOpenProfile: () => void;
}

const DECISION_ITEMS: ReadonlyArray<{
  id: NavTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Dashboard', icon: LayoutGrid },
  { id: 'plan', label: 'Day Plan', icon: Calendar },
  { id: 'trips', label: 'Trip Impact', icon: Compass },
  { id: 'assistant', label: 'Ask VAAYU', icon: Sparkles },
];

const ENVIRONMENT_ITEMS: ReadonlyArray<{
  id: NavTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'indoor', label: 'Indoor Air', icon: Home },
  { id: 'community', label: 'Community', icon: Users },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  city,
  aqi = 415,
  category = 'Severe',
  onOpenProfile,
}: SidebarProps) {
  return (
    <aside
      aria-label="Sidebar Navigation"
      className="hidden md:flex flex-col justify-between w-60 shrink-0 border-r border-[#232724] bg-[#0e100f] px-4 py-6 min-h-screen sticky top-0 h-screen"
    >
      <div className="space-y-8">
        {/* Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 px-2 text-left cursor-pointer group"
        >
          <div className="h-8 w-8 rounded-full border border-[#9be564]/40 bg-[#171918] flex items-center justify-center group-hover:border-[#9be564] transition-colors">
            <Wind className="h-4 w-4 text-[#9be564]" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">vaayu</span>
        </button>

        {/* Primary Decisions Group */}
        <div className="space-y-1.5">
          {DECISION_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#9be564] text-[#0e100f] font-semibold shadow-sm'
                    : 'text-[#8f9691] hover:text-white hover:bg-[#171918]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Environment & Community Group */}
        <div className="space-y-2">
          <span className="px-4 text-[10px] font-semibold uppercase tracking-widest text-[#636a65] block">
            Environment
          </span>
          <div className="space-y-1">
            {ENVIRONMENT_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#9be564] text-[#0e100f] font-semibold shadow-sm'
                      : 'text-[#8f9691] hover:text-white hover:bg-[#171918]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Live Station Mini Card (Inspired by reference bottom-left card) */}
      <div className="rounded-2xl border border-[#262a27] bg-[#171918] p-3.5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-[#7e469c] flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-white font-mono">{aqi}</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-xs font-semibold text-white truncate">
              <MapPin className="h-3 w-3 text-[#9be564] shrink-0" aria-hidden="true" />
              <span>{city}</span>
            </div>
            <span className="text-[11px] text-[#8f9691] block truncate">{category} Air</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          className="w-full py-1.5 px-3 rounded-full bg-[#0e100f] border border-[#262a27] hover:border-[#9be564]/60 text-[11px] font-medium text-[#d4dad6] hover:text-white transition-colors cursor-pointer"
        >
          Personalize Routine
        </button>
      </div>
    </aside>
  );
}
