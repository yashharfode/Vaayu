'use client';

import { useState, useMemo, useCallback } from 'react';
import { calculateTripImpact } from '@/lib/impact/calculator';
import { TransportMode } from '@/types/userProfile';
import { ImpactCalculationResult, ModeComparison } from '@/types/impact';

export type TripPriorityFilter = 'balanced' | 'lowest_emissions' | 'lowest_cost' | 'fastest';

export interface UseTripImpactReturn {
  distanceKm: number;
  setDistanceKm: (km: number) => void;
  baselineMode: TransportMode;
  setBaselineMode: (mode: TransportMode) => void;
  priorityFilter: TripPriorityFilter;
  setPriorityFilter: (filter: TripPriorityFilter) => void;
  impactResult: ImpactCalculationResult;
  sortedComparisons: ModeComparison[];
  baselineComparison: ModeComparison;
}

const PRIORITY_COMPARATORS: Record<
  TripPriorityFilter,
  (a: ModeComparison, b: ModeComparison) => number
> = {
  lowest_emissions: (a, b) => a.co2EmittedKg - b.co2EmittedKg,
  lowest_cost: (a, b) => a.monetaryCostINR - b.monetaryCostINR,
  fastest: (a, b) => a.travelTimeMinutes - b.travelTimeMinutes,
  balanced: (a, b) => {
    const scoreA = a.co2EmittedKg * 20 + a.travelTimeMinutes * 0.4 + a.monetaryCostINR * 0.2;
    const scoreB = b.co2EmittedKg * 20 + b.travelTimeMinutes * 0.4 + b.monetaryCostINR * 0.2;
    return scoreA - scoreB;
  },
};

/**
 * Custom hook encapsulating memoized deterministic trip impact calculation
 * and priority-based mode sorting to prevent unnecessary re-renders during slider drags.
 */
export function useTripImpact(
  initialDistanceKm: number,
  initialMode: TransportMode,
  currentAQI: number
): UseTripImpactReturn {
  const [distanceKm, setDistanceKmState] = useState<number>(initialDistanceKm);
  const [baselineMode, setBaselineModeState] = useState<TransportMode>(initialMode);
  const [priorityFilter, setPriorityFilterState] = useState<TripPriorityFilter>('balanced');

  const setDistanceKm = useCallback((km: number): void => {
    setDistanceKmState(km);
  }, []);

  const setBaselineMode = useCallback((mode: TransportMode): void => {
    setBaselineModeState(mode);
  }, []);

  const setPriorityFilter = useCallback((filter: TripPriorityFilter): void => {
    setPriorityFilterState(filter);
  }, []);

  const impactResult = useMemo(
    () => calculateTripImpact(distanceKm, baselineMode, currentAQI),
    [distanceKm, baselineMode, currentAQI]
  );

  const baselineComparison = useMemo(
    () =>
      impactResult.comparisons.find((c) => c.isBaseline) ??
      impactResult.comparisons[0] ??
      impactResult.recommendedOption,
    [impactResult]
  );

  const sortedComparisons = useMemo(
    () => [...impactResult.comparisons].sort(PRIORITY_COMPARATORS[priorityFilter]),
    [impactResult, priorityFilter]
  );

  return {
    distanceKm,
    setDistanceKm,
    baselineMode,
    setBaselineMode,
    priorityFilter,
    setPriorityFilter,
    impactResult,
    sortedComparisons,
    baselineComparison,
  };
}
