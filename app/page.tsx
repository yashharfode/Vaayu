'use client';

import { useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { DEFAULT_USER_PROFILE, UserProfile } from '@/types/userProfile';
import { NavTabId } from '@/types/navigation';
import { CleanAirPlan } from '@/types/recommendation';
import { Sidebar } from '@/components/navigation/Sidebar';
import { Navbar } from '@/components/navigation/Navbar';
import { MobileNav } from '@/components/navigation/MobileNav';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import { DashboardMainContent } from '@/components/dashboard/DashboardMainContent';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';
import { generateDeterministicCleanAirPlan } from '@/lib/recommendations/engine';
import { calculateTripImpact } from '@/lib/impact/calculator';
import { useAirQuality } from '@/hooks/useAirQuality';

const ProfileModal = dynamic(
  () => import('@/components/profile/ProfileModal').then((m) => m.ProfileModal),
  { ssr: false, loading: () => null }
);

const DemoScenarioModal = dynamic(
  () => import('@/components/demo/DemoScenarioModal').then((m) => m.DemoScenarioModal),
  { ssr: false, loading: () => null }
);

/**
 * Root VAAYU application page coordinating location telemetry, household profile
 * state, active dashboard tabs, and lazy-loaded configuration modals.
 */
export default function HomePage() {
  const [city, setCity] = useState<string>('Delhi');
  const [activeScenarioId, setActiveScenarioId] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState<boolean>(false);

  const handleApplyProfileOverride = useCallback((override: Partial<UserProfile>): void => {
    setProfile((prev) => ({ ...prev, ...override }));
  }, []);

  const { snapshot, isLoading, apiError, retry, clearError } = useAirQuality(
    city,
    activeScenarioId,
    handleApplyProfileOverride
  );

  const cleanAirPlan: CleanAirPlan | null = useMemo(
    () => (snapshot ? generateDeterministicCleanAirPlan(snapshot, profile) : null),
    [snapshot, profile]
  );

  const commuteSummary = useMemo((): { co2: number; inr: number } => {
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
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        city={snapshot?.station.city ?? city}
        aqi={snapshot?.aqi}
        category={snapshot?.category}
        onOpenProfile={() => setIsProfileOpen(true)}
      />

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
          <StatusBanner
            activeScenarioName={activeScenarioName}
            onResetLive={() => setActiveScenarioId(undefined)}
            apiError={apiError}
            onTryDemoFallback={() => {
              setActiveScenarioId('scenario-severe');
              clearError();
            }}
            onRetryLive={() => {
              setActiveScenarioId(undefined);
              setCity('Delhi');
              retry();
            }}
            isLoadingInitial={isLoading && !snapshot}
          />

          {snapshot && cleanAirPlan && (
            <DashboardMainContent
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              snapshot={snapshot}
              cleanAirPlan={cleanAirPlan}
              profile={profile}
              onUpdateProfile={setProfile}
              onOpenProfile={() => setIsProfileOpen(true)}
              commuteSummary={commuteSummary}
            />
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
