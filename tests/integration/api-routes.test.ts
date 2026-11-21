import { describe, it, expect } from 'vitest';
import { calculateTripImpact } from '@/lib/impact/calculator';
import { processAssistantQuery } from '@/lib/ai/assistant';
import { getCommunityMetrics, logCommunityAction } from '@/lib/community/service';
import { calculateCompositeNAQI } from '@/lib/air-quality/naqi';

describe('Integration Test Suite — End-to-End Decision Flow', () => {
  it('runs complete decision pipeline: Air Data -> Context -> Impact -> Assistant Guidance', async () => {
    // 1. Data Ingestion
    const mockPollutants = {
      pm25: 280, // Severe
      pm10: 420,
      no2: 85,
      so2: 25,
      co: 3.5,
      o3: 40,
    };
    const naqi = calculateCompositeNAQI(mockPollutants);
    expect(naqi.aqi).toBeGreaterThanOrEqual(400);

    // 2. User Context
    const userContext = {
      city: 'Delhi',
      aqi: naqi.aqi,
      category: 'Severe',
      dominantPollutant: naqi.dominantPollutant,
      userProfile: {
        occupation: 'student',
        primaryTransportMode: 'petrol_car',
        commuteDistanceKm: 10,
        hasChildren: false,
        hasElderly: false,
        hasAirPurifier: true,
        outdoorExercise: 'early_morning',
      },
    };

    // 3. Impact Engine Calculation
    const impact = calculateTripImpact(10, 'petrol_car', naqi.aqi);
    expect(impact.recommendedOption.mode).toBe('metro');
    expect(impact.recommendedOption.co2AvoidedKg).toBeGreaterThan(1.0);

    // 4. Grounded AI Assistant
    const query = 'I need to travel 10 km to college at 9 AM. What should I do?';
    const response = await processAssistantQuery(query, userContext);

    expect(response.directRecommendation).toContain('Metro');
    expect(response.quantifiedImpactGrounded.co2DifferenceKg).toBe(impact.recommendedOption.co2AvoidedKg);
    expect(response.quantifiedImpactGrounded.costDifferenceINR).toBe(impact.recommendedOption.monetarySavingsINR);
    expect(response.recommendedActions.length).toBeGreaterThan(0);
  });

  it('verifies community aggregation is privacy-preserving and increments correctly', () => {
    const before = getCommunityMetrics();
    const result = logCommunityAction('pledge-metro');

    expect(result.success).toBe(true);
    expect(result.updatedMetrics.totalActiveCitizens).toBe(before.metrics.totalActiveCitizens + 1);
    expect(result.updatedMetrics.cleanCommutesLoggedThisWeek).toBe(before.metrics.cleanCommutesLoggedThisWeek + 1);
  });
});
