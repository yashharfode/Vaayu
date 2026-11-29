'use client';

import React from 'react';
import { AirQualitySnapshot } from '@/types/airQuality';
import { UserProfile } from '@/types/userProfile';
import { NavTabId } from '@/types/navigation';
import { CleanAirPlan } from '@/types/recommendation';
import { AQIHero } from '@/components/aqi/AQIHero';
import { HouseholdContextBar } from '@/components/dashboard/HouseholdContextBar';
import { DiurnalChartCard } from '@/components/dashboard/DiurnalChartCard';
import { WhatShouldIDoNow } from '@/components/dashboard/WhatShouldIDoNow';
import { TripImpactComparator } from '@/components/impact/TripImpactComparator';
import { DayPlannerTimeline } from '@/components/planner/DayPlannerTimeline';
import { IndoorAirSection } from '@/components/indoor/IndoorAirSection';
import { PollutantDetails } from '@/components/aqi/PollutantDetails';
import { CommunitySection } from '@/components/community/CommunitySection';
import { AssistantChat } from '@/components/assistant/AssistantChat';
import { DataTransparencyFooter } from '@/components/navigation/DataTransparencyFooter';

interface DashboardMainContentProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  snapshot: AirQualitySnapshot;
  cleanAirPlan: CleanAirPlan;
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onOpenProfile: () => void;
  commuteSummary: { co2: number; inr: number };
}

/**
 * Renders the active navigation tab view alongside the data-transparency footer.
 */
export function DashboardMainContent({
  activeTab,
  onSelectTab,
  snapshot,
  cleanAirPlan,
  profile,
  onUpdateProfile,
  onOpenProfile,
  commuteSummary,
}: DashboardMainContentProps) {
  const renderTabBody = (): React.ReactNode => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="space-y-6">
            <AQIHero
              snapshot={snapshot}
              onViewPlan={() => onSelectTab('plan')}
              onViewTrips={() => onSelectTab('trips')}
              hasAirPurifier={profile.hasAirPurifier}
              co2AvoidedKg={commuteSummary.co2}
              savingsINR={commuteSummary.inr}
            />
            <HouseholdContextBar
              profile={profile}
              onUpdateProfile={onUpdateProfile}
              onOpenFullProfile={onOpenProfile}
            />
            <DiurnalChartCard
              outdoorPm25={snapshot.pollutants.pm25?.value ?? 180}
              hasAirPurifier={profile.hasAirPurifier}
            />
            <WhatShouldIDoNow
              actions={cleanAirPlan.actions}
              aqi={snapshot.aqi}
              profile={profile}
              onNavigateTab={onSelectTab}
            />
            <PollutantDetails
              pollutants={snapshot.pollutants}
              dominantPollutant={snapshot.dominantPollutant}
            />
          </div>
        );
      case 'plan':
        return (
          <DayPlannerTimeline
            timeline={cleanAirPlan.timeline}
            severeModeActive={cleanAirPlan.severeModeActive}
          />
        );
      case 'trips':
        return (
          <TripImpactComparator
            initialDistanceKm={profile.commuteDistanceKm}
            initialMode={profile.primaryTransportMode}
            currentAQI={snapshot.aqi}
          />
        );
      case 'assistant':
        return <AssistantChat snapshot={snapshot} profile={profile} />;
      case 'indoor':
        return <IndoorAirSection outdoorAQI={snapshot.aqi} profile={profile} />;
      case 'community':
        return <CommunitySection />;
    }
  };

  return (
    <div className="space-y-6">
      {renderTabBody()}
      <DataTransparencyFooter snapshot={snapshot} />
    </div>
  );
}
