'use client';

import { UserProfile } from '@/types/userProfile';
import { PERSONA_PRESETS } from '@/lib/profile/presets';
import { Users, Shield, SlidersHorizontal } from 'lucide-react';

interface HouseholdContextBarProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onOpenFullProfile: () => void;
}

/**
 * First-class household and commuter context quick-bar directly on the dashboard.
 */
export function HouseholdContextBar({
  profile,
  onUpdateProfile,
  onOpenFullProfile,
}: HouseholdContextBarProps) {
  const hasVulnerableMembers = profile.hasChildren || profile.hasElderly;

  return (
    <section
      aria-label="Household and Lifestyle Context"
      className="rounded-2xl border border-[#262a27] bg-[#171918] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {PERSONA_PRESETS.map((persona) => {
          const isActive = persona.matches(profile);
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
              {persona.shortLabel}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <button
          type="button"
          aria-pressed={hasVulnerableMembers}
          onClick={() =>
            onUpdateProfile({
              ...profile,
              hasChildren: !hasVulnerableMembers,
              hasElderly: !hasVulnerableMembers,
            })
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border transition-colors cursor-pointer ${
            hasVulnerableMembers
              ? 'bg-[#7e469c]/25 text-[#e9d5ff] border-[#7e469c]/60'
              : 'bg-[#0e100f] text-[#8f9691] border-[#262a27] hover:text-white'
          }`}
        >
          <Users className="h-3 w-3" aria-hidden="true" />
          <span>Kids/Elderly: {hasVulnerableMembers ? 'Yes' : 'No'}</span>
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
