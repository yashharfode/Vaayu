'use client';

import React from 'react';
import { NavTabId } from '@/types/navigation';
import { LayoutDashboard, Calendar, Compass, Sparkles, User } from 'lucide-react';

interface MobileNavProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  onOpenProfile: () => void;
}

const MOBILE_TABS: ReadonlyArray<{
  id: NavTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', icon: LayoutDashboard },
  { id: 'plan', label: 'Plan', icon: Calendar },
  { id: 'trips', label: 'Trips', icon: Compass },
  { id: 'assistant', label: 'Ask', icon: Sparkles },
];

export function MobileNav({ activeTab, onSelectTab, onOpenProfile }: MobileNavProps) {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md px-2 py-1.5"
    >
      <div className="flex items-center justify-around">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors cursor-pointer ${
                isActive ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Open Profile Settings"
          className="flex flex-col items-center justify-center py-1 px-3 rounded-lg text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
        >
          <User className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] mt-0.5">Profile</span>
        </button>
      </div>
    </nav>
  );
}
