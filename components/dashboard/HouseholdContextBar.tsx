'use client';

import React from 'react';
import { UserProfile } from '@/types/userProfile';
import { Users, Shield, SlidersHorizontal } from 'lucide-react';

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
    label: 'Family',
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
    label: 'Office',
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

export function HouseholdContextBar({
  profile,
  onUpdateProfile,
  onOpenFullProfile,
}: HouseholdContextBarProps) {
  return (
    <section
      aria-label="Household and Lifestyle Context"
      className="rounded-2xl border border-[#262a27] bg-[#171918] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {QUICK_PERSONAS.map((persona) => {
          const isActive = persona.match(profile);
          return (
            <button
              key={persona.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onUpdateProfile(persona.apply(profile))}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#9be564] text-[#0e100f] font-semibold'
                  : 'bg-[#0e100f] text-[#8f9691] border border-[#262a27] hover:text-white'
              }`}
            >
              {persona.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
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
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border transition-colors cursor-pointer ${
            profile.hasChildren || profile.hasElderly
              ? 'bg-[#7e469c]/25 text-[#e9d5ff] border-[#7e469c]/60'
              : 'bg-[#0e100f] text-[#8f9691] border-[#262a27] hover:text-white'
          }`}
        >
          <Users className="h-3 w-3" aria-hidden="true" />
          <span>Kids/Elderly: {profile.hasChildren || profile.hasElderly ? 'Yes' : 'No'}</span>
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
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border transition-colors cursor-pointer ${
            profile.hasAirPurifier
              ? 'bg-[#9be564]/15 text-[#9be564] border-[#9be564]/40'
              : 'bg-[#0e100f] text-[#8f9691] border-[#262a27] hover:text-white'
          }`}
        >
          <Shield className="h-3 w-3" aria-hidden="true" />
          <span>HEPA: {profile.hasAirPurifier ? 'On' : 'Off'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenFullProfile}
          className="inline-flex items-center gap-1 text-[#8f9691] hover:text-white px-2.5 py-1 rounded-full border border-[#262a27] bg-[#0e100f] cursor-pointer"
        >
          <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
          <span>{profile.commuteDistanceKm} km</span>
        </button>
      </div>
    </section>
  );
}
