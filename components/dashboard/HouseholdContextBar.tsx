'use client';

import React from 'react';
import { UserProfile } from '@/types/userProfile';
import { Users, Shield, Briefcase, SlidersHorizontal } from 'lucide-react';

interface HouseholdContextBarProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onOpenFullProfile: () => void;
}

const QUICK_PERSONAS: ReadonlyArray<{
  id: string;
  label: string;
  match: (p: UserProfile) => boolean;
  apply: (p: UserProfile) => UserProfile;
}> = [
  {
    id: 'family',
    label: 'Family (Kids & Elderly)',
    match: (p) => p.occupation === 'homemaker' || (p.hasChildren && p.hasElderly && !p.hasAirPurifier),
    apply: (p) => ({
      ...p,
      occupation: 'homemaker',
      householdSize: 5,
      hasChildren: true,
      hasElderly: true,
      primaryTransportMode: 'bus',
      commuteDistanceKm: 6,
      outdoorExercise: 'none',
    }),
  },
  {
    id: 'student',
    label: 'Student Commuter',
    match: (p) => p.occupation === 'student',
    apply: (p) => ({
      ...p,
      occupation: 'student',
      householdSize: 2,
      hasChildren: false,
      hasElderly: false,
      primaryTransportMode: 'petrol_car',
      commuteDistanceKm: 10,
      outdoorExercise: 'early_morning',
    }),
  },
  {
    id: 'office',
    label: 'Daily Office Commuter',
    match: (p) => p.occupation === 'office_worker',
    apply: (p) => ({
      ...p,
      occupation: 'office_worker',
      householdSize: 4,
      hasChildren: true,
      hasElderly: true,
      primaryTransportMode: 'petrol_car',
      commuteDistanceKm: 12,
      outdoorExercise: 'early_morning',
    }),
  },
  {
    id: 'outdoor',
    label: 'Outdoor Worker',
    match: (p) => p.occupation === 'outdoor_worker',
    apply: (p) => ({
      ...p,
      occupation: 'outdoor_worker',
      householdSize: 3,
      hasChildren: true,
      hasElderly: false,
      primaryTransportMode: 'petrol_bike',
      commuteDistanceKm: 30,
      outdoorExercise: 'none',
    }),
  },
];

/**
 * First-class household & lifestyle tailoring bar surfaced directly on the main dashboard
 * so citizens can adjust family vulnerability, HEPA availability, and commuter role in one tap.
 */
export function HouseholdContextBar({
  profile,
  onUpdateProfile,
  onOpenFullProfile,
}: HouseholdContextBarProps) {
  return (
    <section
      aria-label="Household and Lifestyle Context"
      className="rounded-2xl border border-slate-800/90 bg-slate-900/50 px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider inline-flex items-center gap-1.5 mr-1">
          <Briefcase className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
          Tailored For:
        </span>

        {QUICK_PERSONAS.map((persona) => {
          const isActive = persona.match(profile);
          return (
            <button
              key={persona.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onUpdateProfile(persona.apply(profile))}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 font-semibold'
                  : 'bg-slate-800/60 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              {persona.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          aria-pressed={profile.hasChildren || profile.hasElderly}
          onClick={() =>
            onUpdateProfile({
              ...profile,
              hasChildren: !(profile.hasChildren || profile.hasElderly),
              hasElderly: !(profile.hasChildren || profile.hasElderly),
            })
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
            profile.hasChildren || profile.hasElderly
              ? 'bg-amber-950/40 text-amber-300 border-amber-800/60'
              : 'bg-slate-800/50 text-slate-400 border-slate-800 hover:text-slate-200'
          }`}
        >
          <Users className="h-3 w-3" aria-hidden="true" />
          <span>Kids / Elderly: {profile.hasChildren || profile.hasElderly ? 'Yes' : 'No'}</span>
        </button>

        <button
          type="button"
          aria-pressed={profile.hasAirPurifier}
          onClick={() =>
            onUpdateProfile({
              ...profile,
              hasAirPurifier: !profile.hasAirPurifier,
            })
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
            profile.hasAirPurifier
              ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
              : 'bg-slate-800/50 text-slate-400 border-slate-800 hover:text-slate-200'
          }`}
        >
          <Shield className="h-3 w-3" aria-hidden="true" />
          <span>HEPA Purifier: {profile.hasAirPurifier ? 'Yes' : 'No'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenFullProfile}
          className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-medium px-2 py-1 cursor-pointer"
        >
          <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
          <span>Edit ({profile.commuteDistanceKm} km)</span>
        </button>
      </div>
    </section>
  );
}
