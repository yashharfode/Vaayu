'use client';

import React, { useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { DEFAULT_USER_PROFILE, UserProfile } from '@/types/userProfile';
import { NavTabId } from '@/types/navigation';
import { CleanAirPlan } from '@/types/recommendation';
import { Navbar } from '@/components/navigation/Navbar';
import { MobileNav } from '@/components/navigation/MobileNav';
import { AQIHero } from '@/components/aqi/AQIHero';
import { HouseholdContextBar } from '@/components/dashboard/HouseholdContextBar';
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
import { useAirQuality } from '@/hooks/useAirQuality';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

// Lazy-load secondary modals to keep the initial client bundle lean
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

  // Compute Clean-Air Plan deterministically whenever snapshot or profile changes
  const cleanAirPlan: CleanAirPlan | null = useMemo(() => {
    if (!snapshot) return null;
    return generateDeterministicCleanAirPlan(snapshot, profile);
  }, [snapshot, profile]);

  const activeScenarioName = useMemo(
    () =>
      activeScenarioId
        ? DEMO_SCENARIOS.find((s) => s.id === activeScenarioId)?.name
        : undefined,
    [activeScenarioId]
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans vaayu-bg pb-20 md:pb-6">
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
        onSelectTab={(tab) => setActiveTab(tab)}
        onOpenProfile={() => setIsProfileOpen(true)}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Discreet Active Demo Mode Bar */}
        {activeScenarioId && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-cyan-950/40 border border-cyan-800/50 text-xs text-cyan-300"
          >
            <span className="flex items-center gap-1.5 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
              Demo Testing Scenario Active: <strong>{activeScenarioName}</strong>
            </span>
            <button
              type="button"
              onClick={() => setActiveScenarioId(undefined)}
              className="underline text-cyan-400 hover:text-cyan-200 cursor-pointer font-medium"
            >
              Reset to Live Telemetry
            </button>
          </div>
        )}

        {/* API Error / Resilience State */}
        {apiError && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-800/80 bg-amber-950/40 p-5 text-center space-y-3"
          >
            <AlertTriangle className="h-8 w-8 text-amber-400 mx-auto" aria-hidden="true" />
            <h2 className="text-base font-bold text-white">Air Quality Feed Unavailable</h2>
            <p className="text-xs text-slate-300 max-w-md mx-auto">{apiError}</p>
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
                Retry Live Stream
              </Button>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && !snapshot && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center space-y-3"
          >
            <div
              className="h-10 w-10 border-2 border-slate-700 border-t-cyan-400 rounded-full animate-spin mx-auto"
              aria-hidden="true"
            />
            <p className="text-xs text-slate-400">Connecting to CPCB air monitoring station...</p>
          </div>
        )}

        {/* Loaded View based on Selected Tab */}
        {snapshot && cleanAirPlan && (
          <>
            {activeTab === 'home' && (
              <div className="space-y-8">
                {/* 1. HOW BAD IS THE AIR? */}
                <AQIHero
                  snapshot={snapshot}
                  onViewPlan={() => setActiveTab('plan')}
                />

                {/* 2. FIRST-CLASS HOUSEHOLD & LIFESTYLE TAILORING */}
                <HouseholdContextBar
                  profile={profile}
                  onUpdateProfile={setProfile}
                  onOpenFullProfile={() => setIsProfileOpen(true)}
                />

                {/* 3. WHAT SHOULD I DO NOW? */}
                <WhatShouldIDoNow
                  actions={cleanAirPlan.actions}
                  aqi={snapshot.aqi}
                  profile={profile}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                />

                {/* 4. YOUR IMPACT & TRAVEL COMPARISON */}
                <TripImpactComparator
                  initialDistanceKm={profile.commuteDistanceKm}
                  initialMode={profile.primaryTransportMode}
                  currentAQI={snapshot.aqi}
                />

                {/* 5. TODAY'S SCHEDULE TIMELINE */}
                <DayPlannerTimeline
                  timeline={cleanAirPlan.timeline}
                  severeModeActive={cleanAirPlan.severeModeActive}
                />

                {/* 6. AIR QUALITY DETAILS */}
                <PollutantDetails
                  pollutants={snapshot.pollutants}
                  dominantPollutant={snapshot.dominantPollutant}
                />

                {/* 7. DATA TRANSPARENCY FOOTER */}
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
        onSelectTab={(tab) => setActiveTab(tab)}
        onOpenProfile={() => setIsProfileOpen(true)}
      />
    </div>
  );
}
