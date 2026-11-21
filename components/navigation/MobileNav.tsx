'use client';

import React from 'react';
import { LayoutDashboard, Calendar, Scale, Sparkles, User } from 'lucide-react';

interface MobileNavProps {
  activeTab: 'dashboard' | 'planner' | 'impact' | 'assistant' | 'indoor' | 'community';
  onSelectTab: (tab: 'dashboard' | 'planner' | 'impact' | 'assistant' | 'indoor' | 'community') => void;
  onOpenProfile: () => void;
}

export function MobileNav({ activeTab, onSelectTab, onOpenProfile }: MobileNavProps) {
  const tabs = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'planner', label: 'Plan', icon: Calendar },
    { id: 'assistant', label: 'Ask VAAYU', icon: Sparkles },
    { id: 'impact', label: 'Impact', icon: Scale },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-slate-950/95 backdrop-blur-xl px-2 py-1.5 shadow-2xl"
    >
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id as any)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
                isActive ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-cyan-400 scale-110' : 'text-slate-400'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight">{tab.label}</span>
            </button>
          );
        })}

        <button
          onClick={onOpenProfile}
          className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
        >
          <User className="h-5 w-5 text-slate-400" />
          <span className="text-[10px] mt-0.5 tracking-tight">Profile</span>
        </button>
      </div>
    </nav>
  );
}
