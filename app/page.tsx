'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { AirQualitySnapshot } from '@/types/airQuality';
import { DEFAULT_USER_PROFILE, UserProfile } from '@/types/userProfile';
import { CleanAirPlan } from '@/types/recommendation';
import { Navbar } from '@/components/navigation/Navbar';
import { MobileNav } from '@/components/navigation/MobileNav';
import { AQIHero } from '@/components/aqi/AQIHero';
import { WhatShouldIDoNow } from '@/components/dashboard/WhatShouldIDoNow';
import { TripImpactComparator } from '@/components/impact/TripImpactComparator';
import { DayPlannerTimeline } from '@/components/planner/DayPlannerTimeline';
import { IndoorAirSection } from '@/components/indoor/IndoorAirSection';
import { PollutantDetails } from '@/components/aqi/PollutantDetails';
import { CommunitySection } from '@/components/community/CommunitySection';
import { AssistantChat } from '@/components/assistant/AssistantChat';
import { DataTransparencyFooter } from '@/components/navigation/DataTransparencyFooter';
import { ProfileModal } from '@/components/profile/ProfileModal';
import { DemoScenarioModal } from '@/components/demo/DemoScenarioModal';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';
import { generateDeterministicCleanAirPlan } from '@/lib/recommendations/engine';
import { AlertTriangle, RotateCw, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  const [city, setCity] = useState<string>('Delhi');
  const [activeScenarioId, setActiveScenarioId] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<'home' | 'plan' | 'trips' | 'assistant' | 'indoor' | 'community'>('home');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState<boolean>(false);

  const [snapshot, setSnapshot] = useState<AirQualitySnapshot | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Fetch telemetry
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setApiError(null);

    const fetchData = async () => {
      try {
        const queryUrl = activeScenarioId
          ? `/api/air-quality?scenarioId=${encodeURIComponent(activeScenarioId)}`
          : `/api/air-quality?city=${encodeURIComponent(city)}`;

        const res = await fetch(queryUrl);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to retrieve air quality data');
        }

        const data: AirQualitySnapshot = await res.json();
        if (isMounted) {
          setSnapshot(data);
          if (activeScenarioId) {
            const sc = DEMO_SCENARIOS.find((s) => s.id === activeScenarioId);
            if (sc?.profileOverride) {
              setProfile((prev) => ({ ...prev, ...sc.profileOverride }));
            }
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setApiError(err.message || 'We could not retrieve the latest air-quality reading.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [city, activeScenarioId]);

  // Compute Clean-Air Plan deterministically
  const cleanAirPlan: CleanAirPlan | null = useMemo(() => {
    if (!snapshot) return null;
    return generateDeterministicCleanAirPlan(snapshot, profile);
  }, [snapshot, profile]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans vaayu-bg pb-20 md:pb-6">
      {/* Simplified, Calm Header */}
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

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Discreet Active Demo Mode Bar (if testing) */}
        {activeScenarioId && (
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-cyan-950/40 border border-cyan-800/50 text-xs text-cyan-300">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              Demo Testing Scenario Active: <strong>{DEMO_SCENARIOS.find((s) => s.id === activeScenarioId)?.name}</strong>
            </span>
            <button
              onClick={() => setActiveScenarioId(undefined)}
              className="underline text-cyan-400 hover:text-cyan-200 cursor-pointer font-medium"
            >
              Reset to Live Telemetry
            </button>
          </div>
        )}

        {/* API Error / Resilience State */}
        {apiError && (
          <div className="rounded-2xl border border-amber-800/80 bg-amber-950/40 p-5 text-center space-y-3">
            <AlertTriangle className="h-8 w-8 text-amber-400 mx-auto" />
            <h2 className="text-base font-bold text-white">Air Quality Feed Unavailable</h2>
            <p className="text-xs text-slate-300 max-w-md mx-auto">{apiError}</p>
            <div className="flex justify-center gap-2 pt-1">
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setActiveScenarioId('scenario-severe');
                  setApiError(null);
                }}
              >
                Try Demo Scenario
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveScenarioId(undefined);
                  setCity('Delhi');
                }}
              >
                <RotateCw className="h-3 w-3 mr-1" />
                Retry Live Stream
              </Button>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && !snapshot && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center space-y-3">
            <div className="h-10 w-10 border-2 border-slate-700 border-t-cyan-400 rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400">Connecting to CPCB air monitoring station...</p>
          </div>
        )}

        {/* Loaded View based on Selected Tab */}
        {snapshot && cleanAirPlan && (
          <>
            {/* TAB: HOME (The Primary Experience: AQI -> What Should I Do Now -> Your Impact) */}
            {activeTab === 'home' && (
              <div className="space-y-8">
                {/* 1. HOW BAD IS THE AIR? */}
                <AQIHero
                  snapshot={snapshot}
                  onViewPlan={() => setActiveTab('plan')}
                />

                {/* 2. WHAT SHOULD I DO NOW? (Primary Action Component) */}
                <WhatShouldIDoNow
                  actions={cleanAirPlan.actions}
                  aqi={snapshot.aqi}
                  profile={profile}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                />

                {/* 3. YOUR IMPACT & TRAVEL COMPARISON */}
                <TripImpactComparator
                  initialDistanceKm={profile.commuteDistanceKm}
                  initialMode={profile.primaryTransportMode}
                  currentAQI={snapshot.aqi}
                />

                {/* 4. TODAY'S SCHEDULE TIMELINE (Compact summary) */}
                <DayPlannerTimeline
                  timeline={cleanAirPlan.timeline}
                  severeModeActive={cleanAirPlan.severeModeActive}
                />

                {/* 5. AIR QUALITY DETAILS (Pollutants moved lower as requested) */}
                <PollutantDetails
                  pollutants={snapshot.pollutants}
                  dominantPollutant={snapshot.dominantPollutant}
                />

                {/* 6. DATA TRANSPARENCY FOOTER */}
                <DataTransparencyFooter snapshot={snapshot} />
              </div>
            )}

            {/* TAB: PLAN */}
            {activeTab === 'plan' && (
              <div className="space-y-6">
                <DayPlannerTimeline
                  timeline={cleanAirPlan.timeline}
                  severeModeActive={cleanAirPlan.severeModeActive}
                />
                <DataTransparencyFooter snapshot={snapshot} />
              </div>
            )}

            {/* TAB: TRIPS */}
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

            {/* TAB: ASK VAAYU (AI Decision Assistant) */}
            {activeTab === 'assistant' && (
              <div className="space-y-6">
                <AssistantChat snapshot={snapshot} profile={profile} />
                <DataTransparencyFooter snapshot={snapshot} />
              </div>
            )}

            {/* TAB: INDOOR */}
            {activeTab === 'indoor' && (
              <div className="space-y-6">
                <IndoorAirSection outdoorAQI={snapshot.aqi} profile={profile} />
                <DataTransparencyFooter snapshot={snapshot} />
              </div>
            )}

            {/* TAB: COMMUNITY */}
            {activeTab === 'community' && (
              <div className="space-y-6">
                <CommunitySection />
                <DataTransparencyFooter snapshot={snapshot} />
              </div>
            )}
          </>
        )}
      </main>

      {/* Profile Personalization Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        profile={profile}
        onUpdateProfile={(updated) => setProfile(updated)}
      />

      {/* Discreet Demo Scenario Testing Modal */}
      <DemoScenarioModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        activeScenarioId={activeScenarioId}
        onSelectScenario={(scId) => setActiveScenarioId(scId)}
      />

      {/* Mobile Bottom Navigation */}
      <MobileNav
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        onOpenProfile={() => setIsProfileOpen(true)}
      />
    </div>
  );
}
