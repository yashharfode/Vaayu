'use client';

import React, { useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { DEFAULT_USER_PROFILE, UserProfile } from '@/types/userProfile';
import { NavTabId } from '@/types/navigation';
import { CleanAirPlan } from '@/types/recommendation';
import { Sidebar } from '@/components/navigation/Sidebar';
import { Navbar } from '@/components/navigation/Navbar';
import { MobileNav } from '@/components/navigation/MobileNav';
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
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';
import { generateDeterministicCleanAirPlan } from '@/lib/recommendations/engine';
import { calculateTripImpact } from '@/lib/impact/calculator';
import { useAirQuality } from '@/hooks/useAirQuality';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const ProfileModal = dynamic(
  () => import('@/components/profile/ProfileModal').then((m) => m.ProfileModal),
  { ssr: false, loading: () => null }
);

const DemoScenarioModal = dynamic(
  () => import('@/components/demo/DemoScenarioModal').then((m) => m.DemoScenarioModal),
  { ssr: false, loading: () => null }
);

export default function HomePage() {
  const [city, setCity] = useState<string>('Delhi');
  const [activeScenarioId, setActiveScenarioId] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState<boolean>(false);

  const handleApplyProfileOverride = useCallback((override: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...override }));
  }, []);

  const { snapshot, isLoading, apiError, retry, clearError } = useAirQuality(
    city,
    activeScenarioId,
    handleApplyProfileOverride
  );

  const cleanAirPlan: CleanAirPlan | null = useMemo(() => {
    if (!snapshot) return null;
    return generateDeterministicCleanAirPlan(snapshot, profile);
  }, [snapshot, profile]);

  const commuteSummary = useMemo(() => {
    if (!snapshot) return { co2: 1.6, inr: 91 };
    const res = calculateTripImpact(
      profile.commuteDistanceKm,
      profile.primaryTransportMode,
      snapshot.aqi
    );
    return {
      co2: res.recommendedOption.co2AvoidedKg,
      inr: res.recommendedOption.monetarySavingsINR,
    };
  }, [snapshot, profile.commuteDistanceKm, profile.primaryTransportMode]);

  const activeScenarioName = useMemo(
    () =>
      activeScenarioId
        ? DEMO_SCENARIOS.find((s) => s.id === activeScenarioId)?.name
        : undefined,
    [activeScenarioId]
  );

  return (
    <div className="min-h-screen bg-[#0e100f] text-[#f3f5f4] flex font-sans vaayu-bg pb-20 md:pb-0">
      {/* Desktop Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        city={snapshot?.station.city ?? city}
        aqi={snapshot?.aqi}
        category={snapshot?.category}
        onOpenProfile={() => setIsProfileOpen(true)}
      />

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          currentCity={city}
          onSelectCity={(newCity) => {
            setCity(newCity);
            setActiveScenarioId(undefined);
          }}
          currentAQI={snapshot?.aqi}
          activeScenarioId={activeScenarioId}
          onOpenDemoModal={() => setIsDemoModalOpen(true)}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenProfile={() => setIsProfileOpen(true)}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Discreet Active Demo Mode Bar */}
          {activeScenarioId && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between px-4 py-2 rounded-full bg-[#171918] border border-[#9be564]/40 text-xs text-[#9be564]"
            >
              <span className="font-medium truncate">
                Demo: <strong>{activeScenarioName}</strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveScenarioId(undefined)}
                className="underline hover:text-white cursor-pointer font-medium shrink-0 ml-3"
              >
                Live Mode
              </button>
            </div>
          )}

          {/* API Error / Resilience State */}
          {apiError && (
            <div
              role="alert"
              className="rounded-2xl border border-[#eab308]/50 bg-[#171918] p-5 text-center space-y-3"
            >
              <AlertTriangle className="h-7 w-7 text-[#eab308] mx-auto" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-white">Air Quality Feed Unavailable</h2>
              <p className="text-xs text-[#8f9691] max-w-md mx-auto">{apiError}</p>
              <div className="flex justify-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setActiveScenarioId('scenario-severe');
                    clearError();
                  }}
                >
                  Try Demo Scenario
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActiveScenarioId(undefined);
                    setCity('Delhi');
                    retry();
                  }}
                >
                  <RotateCw className="h-3 w-3 mr-1" aria-hidden="true" />
                  Retry
                </Button>
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {isLoading && !snapshot && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border border-[#262a27] bg-[#171918] p-8 text-center space-y-3"
            >
              <div
                className="h-8 w-8 border-2 border-[#262a27] border-t-[#9be564] rounded-full animate-spin mx-auto"
                aria-hidden="true"
              />
              <p className="text-xs text-[#8f9691]">Syncing CPCB station...</p>
            </div>
          )}

          {snapshot && cleanAirPlan && (
            <>
              {activeTab === 'home' && (
                <div className="space-y-6">
                  <AQIHero
                    snapshot={snapshot}
                    onViewPlan={() => setActiveTab('plan')}
                    onViewTrips={() => setActiveTab('trips')}
                    hasAirPurifier={profile.hasAirPurifier}
                    co2AvoidedKg={commuteSummary.co2}
                    savingsINR={commuteSummary.inr}
                  />

                  <HouseholdContextBar
                    profile={profile}
                    onUpdateProfile={setProfile}
                    onOpenFullProfile={() => setIsProfileOpen(true)}
                  />

                  <DiurnalChartCard
                    outdoorPm25={snapshot.pollutants.pm25?.value ?? 180}
                    hasAirPurifier={profile.hasAirPurifier}
                  />

                  <WhatShouldIDoNow
                    actions={cleanAirPlan.actions}
                    aqi={snapshot.aqi}
                    profile={profile}
                    onNavigateTab={setActiveTab}
                  />

                  <PollutantDetails
                    pollutants={snapshot.pollutants}
                    dominantPollutant={snapshot.dominantPollutant}
                  />

                  <DataTransparencyFooter snapshot={snapshot} />
                </div>
              )}

              {activeTab === 'plan' && (
                <div className="space-y-6">
                  <DayPlannerTimeline
                    timeline={cleanAirPlan.timeline}
                    severeModeActive={cleanAirPlan.severeModeActive}
                  />
                  <DataTransparencyFooter snapshot={snapshot} />
                </div>
              )}

              {activeTab === 'trips' && (
                <div className="space-y-6">
                  <TripImpactComparator
                    initialDistanceKm={profile.commuteDistanceKm}
                    initialMode={profile.primaryTransportMode}
                    currentAQI={snapshot.aqi}
                  />
                  <DataTransparencyFooter snapshot={snapshot} />
                </div>
              )}

              {activeTab === 'assistant' && (
                <div className="space-y-6">
                  <AssistantChat snapshot={snapshot} profile={profile} />
                  <DataTransparencyFooter snapshot={snapshot} />
                </div>
              )}

              {activeTab === 'indoor' && (
                <div className="space-y-6">
                  <IndoorAirSection outdoorAQI={snapshot.aqi} profile={profile} />
                  <DataTransparencyFooter snapshot={snapshot} />
                </div>
              )}

              {activeTab === 'community' && (
                <div className="space-y-6">
                  <CommunitySection />
                  <DataTransparencyFooter snapshot={snapshot} />
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {isProfileOpen && (
        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          profile={profile}
          onUpdateProfile={setProfile}
        />
      )}

      {isDemoModalOpen && (
        <DemoScenarioModal
          isOpen={isDemoModalOpen}
          onClose={() => setIsDemoModalOpen(false)}
          activeScenarioId={activeScenarioId}
          onSelectScenario={setActiveScenarioId}
        />
      )}

      <MobileNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenProfile={() => setIsProfileOpen(true)}
      />
    </div>
  );
}
