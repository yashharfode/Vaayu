'use client';

import React from 'react';
import { LayoutDashboard, Calendar, Compass, Sparkles, User } from 'lucide-react';

interface MobileNavProps {
  activeTab: 'home' | 'plan' | 'trips' | 'assistant' | 'indoor' | 'community';
  onSelectTab: (tab: 'home' | 'plan' | 'trips' | 'assistant' | 'indoor' | 'community') => void;
  onOpenProfile: () => void;
}

export function MobileNav({ activeTab, onSelectTab, onOpenProfile }: MobileNavProps) {
  const tabs = [
    { id: 'home', label: 'Home', icon: LayoutDashboard },
    { id: 'plan', label: 'Plan', icon: Calendar },
    { id: 'trips', label: 'Trips', icon: Compass },
    { id: 'assistant', label: 'Ask', icon: Sparkles },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md px-2 py-1.5"
    >
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id as any)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors cursor-pointer ${
                isActive ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}

        <button
          onClick={onOpenProfile}
          className="flex flex-col items-center justify-center py-1 px-3 rounded-lg text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
        >
          <User className="h-5 w-5" />
          <span className="text-[10px] mt-0.5">Profile</span>
        </button>
      </div>
    </nav>
  );
}
