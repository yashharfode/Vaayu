'use client';

import React, { useState, useMemo } from 'react';
import { assessIndoorAir } from '@/lib/indoor/advisor';
import { UserProfile } from '@/types/userProfile';
import {
  Home,
  Bed,
  Utensils,
  Baby,
  CheckCircle2,
  Info,
} from 'lucide-react';

interface IndoorAirSectionProps {
  outdoorAQI: number;
  profile: UserProfile;
}

export function IndoorAirSection({ outdoorAQI, profile }: IndoorAirSectionProps) {
  const [selectedRoom, setSelectedRoom] = useState<'bedroom' | 'living_room' | 'kitchen' | 'study_kids_room'>('bedroom');

  const assessment = useMemo(
    () => assessIndoorAir(outdoorAQI, profile),
    [outdoorAQI, profile]
  );
  const currentRoom =
    assessment.roomGuidelines.find((r) => r.room === selectedRoom) ??
    assessment.roomGuidelines[0]!;

  const getRoomIcon = (room: string) => {
    switch (room) {
      case 'bedroom':
        return <Bed className="h-4 w-4" />;
      case 'living_room':
        return <Home className="h-4 w-4" />;
      case 'kitchen':
        return <Utensils className="h-4 w-4" />;
      case 'study_kids_room':
        return <Baby className="h-4 w-4" />;
      default:
        return <Home className="h-4 w-4" />;
    }
  };

  return (
    <section aria-labelledby="indoor-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1">
        <div>
          <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
            HOME AIR ENVIRONMENT
          </span>
          <h2 id="indoor-heading" className="text-xl font-bold text-white tracking-tight">
            Indoor Air & Source Control
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Infiltration physics & safe ventilation protocols
        </p>
      </div>

      {/* Overview & Home Status Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl bg-slate-800/50 p-3">
            <span className="text-[10px] text-slate-400 block font-medium">Outdoor AQI</span>
            <span className="text-lg font-bold text-rose-400 font-mono">{outdoorAQI}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Unfiltered Smog</span>
          </div>

          <div className="rounded-xl bg-slate-800/50 p-3">
            <span className="text-[10px] text-slate-400 block font-medium">Estimated Indoor AQI</span>
            <span className="text-lg font-bold text-emerald-400 font-mono">
              ~{assessment.estimatedIndoorAQI}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {profile.hasAirPurifier ? 'With HEPA Purifier' : 'Natural Infiltration'}
            </span>
          </div>

          <div className="rounded-xl bg-slate-800/50 p-3">
            <span className="text-[10px] text-slate-400 block font-medium">Air Purifier</span>
            <span className="text-sm font-bold text-slate-200">
              {profile.hasAirPurifier ? 'Available' : 'Not Connected'}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Primary filter</span>
          </div>

          <div className="rounded-xl bg-slate-800/50 p-3">
            <span className="text-[10px] text-slate-400 block font-medium">Ventilation Window</span>
            <span className="text-sm font-bold text-slate-200">
              {assessment.ventilationSafeWindow.recommendedTimeSlot}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Solar thermal lift</span>
          </div>
        </div>

        {/* 3 Recommended Core Steps */}
        <div className="pt-2 border-t border-slate-800/80 space-y-2 text-xs">
          <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wide block">
            Recommended Right Now:
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div className="rounded-lg bg-slate-800/40 p-2.5 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Keep unnecessary outdoor air infiltration low during severe smog.</span>
            </div>
            <div className="rounded-lg bg-slate-800/40 p-2.5 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Operate true mechanical HEPA filtration in bedrooms while sleeping.</span>
            </div>
            <div className="rounded-lg bg-slate-800/40 p-2.5 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Ventilate only during early afternoon thermal dispersion windows.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Room Selector & Room Advice */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white">Room Guidelines</h3>
          <div className="flex flex-wrap gap-1.5">
            {assessment.roomGuidelines.map((r) => (
              <button
                key={r.room}
                onClick={() => setSelectedRoom(r.room)}
                className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedRoom === r.room
                    ? 'bg-slate-800 text-cyan-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {getRoomIcon(r.room)}
                <span>{r.title}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-slate-800/40 p-3 space-y-1">
            <span className="text-[10px] text-cyan-400 font-semibold block uppercase">
              Filtration Advice
            </span>
            <p className="text-slate-300 leading-relaxed">{currentRoom.purifierRecommendation}</p>
          </div>

          <div className="rounded-xl bg-slate-800/40 p-3 space-y-1">
            <span className="text-[10px] text-emerald-400 font-semibold block uppercase">
              Floor & Dust Control
            </span>
            <p className="text-slate-300 leading-relaxed">{currentRoom.moppingAdvice}</p>
          </div>

          <div className="rounded-xl bg-slate-800/40 p-3 space-y-1">
            <span className="text-[10px] text-rose-400 font-semibold block uppercase">
              Source Warning
            </span>
            <p className="text-slate-300 leading-relaxed">{currentRoom.sourceControlWarning}</p>
          </div>
        </div>
      </div>

      {/* Honest Scientific Mythbusters (Calm, non-combative) */}
      <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4 space-y-2 text-xs text-slate-400">
        <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
          <Info className="h-4 w-4 text-cyan-400" />
          <span>Scientific Fact: Can houseplants replace an air purifier?</span>
        </div>
        <p className="leading-relaxed">
          While potted plants clean trace volatile organic gases in small sealed laboratory containers, peer-reviewed research (Nature / Cummings &amp; Waring) confirms they <strong>do not filter aerosol particulate matter (PM2.5)</strong> at domestic ventilation exchange rates. True mechanical HEPA media is required to trap fine particles.
        </p>
      </div>
    </section>
  );
}
