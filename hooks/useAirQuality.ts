'use client';

import { useState, useEffect, useCallback } from 'react';
import { AirQualitySnapshot } from '@/types/airQuality';
import { UserProfile } from '@/types/userProfile';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';
import { fetchJson } from '@/lib/api/client';

export interface UseAirQualityReturn {
  snapshot: AirQualitySnapshot | null;
  isLoading: boolean;
  apiError: string | null;
  retry: () => void;
  clearError: () => void;
}

/**
 * Custom hook managing live CPCB air-quality telemetry fetching,
 * demo scenario overrides, and graceful error/retry state transitions.
 */
export function useAirQuality(
  city: string,
  activeScenarioId: string | undefined,
  onApplyProfileOverride?: (override: Partial<UserProfile>) => void
): UseAirQualityReturn {
  const [snapshot, setSnapshot] = useState<AirQualitySnapshot | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const retry = useCallback((): void => {
    setApiError(null);
    setRefreshTick((t) => t + 1);
  }, []);

  const clearError = useCallback((): void => {
    setApiError(null);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const fetchData = async (): Promise<void> => {
      try {
        const queryUrl = activeScenarioId
          ? `/api/air-quality?scenarioId=${encodeURIComponent(activeScenarioId)}`
          : `/api/air-quality?city=${encodeURIComponent(city)}`;

        const data = await fetchJson<AirQualitySnapshot>(queryUrl, {
          signal: controller.signal,
        });

        if (!isMounted) return;
        setApiError(null);
        setSnapshot(data);

        if (activeScenarioId && onApplyProfileOverride) {
          const sc = DEMO_SCENARIOS.find((s) => s.id === activeScenarioId);
          if (sc?.profileOverride) {
            onApplyProfileOverride(sc.profileOverride);
          }
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (isMounted) {
          const message =
            err instanceof Error
              ? err.message
              : 'We could not retrieve the latest air-quality reading.';
          setApiError(message);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void fetchData();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [city, activeScenarioId, refreshTick, onApplyProfileOverride]);

  return { snapshot, isLoading, apiError, retry, clearError };
}
