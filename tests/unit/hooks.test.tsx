// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAirQuality } from '@/hooks/useAirQuality';
import { useTripImpact } from '@/hooks/useTripImpact';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';

describe('Custom Hooks Coverage (useAirQuality & useTripImpact)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('useAirQuality fetches live snapshot, applies scenario overrides, and handles retry/error', async () => {
    const sampleSnapshot = DEMO_SCENARIOS.find((s) => s.id === 'scenario-student')!.airQualitySnapshot;
    const onOverride = vi.fn();

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(sampleSnapshot), { status: 200 })
    );

    const { result } = renderHook(() =>
      useAirQuality('Delhi', 'scenario-student', onOverride)
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.snapshot?.aqi).toBe(sampleSnapshot.aqi);
    expect(onOverride).toHaveBeenCalled();

    // Trigger error on retry
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Upstream offline' }), { status: 503 })
    );

    act(() => {
      result.current.retry();
    });

    await waitFor(() => expect(result.current.apiError).toBe('Upstream offline'));

    act(() => {
      result.current.clearError();
    });
    expect(result.current.apiError).toBeNull();
  });

  it('useTripImpact updates distance, baselineMode, and all priority filters', () => {
    const { result } = renderHook(() => useTripImpact(10, 'petrol_car', 320));

    expect(result.current.distanceKm).toBe(10);

    act(() => {
      result.current.setDistanceKm(20);
      result.current.setBaselineMode('diesel_car');
      result.current.setPriorityFilter('lowest_emissions');
    });
    expect(result.current.distanceKm).toBe(20);
    expect(result.current.sortedComparisons[0]?.co2EmittedKg).toBe(0);

    act(() => {
      result.current.setPriorityFilter('lowest_cost');
    });
    expect(result.current.sortedComparisons[0]?.monetaryCostINR).toBe(0);

    act(() => {
      result.current.setPriorityFilter('fastest');
    });
    expect(result.current.sortedComparisons[0]?.mode).toBe('metro');
  });
});
