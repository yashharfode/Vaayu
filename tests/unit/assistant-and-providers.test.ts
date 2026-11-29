import { describe, it, expect, vi, afterEach } from 'vitest';
import { processAssistantQuery } from '@/lib/ai/assistant';
import { OpenAQProvider } from '@/lib/air-quality/providers/openAqProvider';
import { env } from '@/lib/env';

describe('Assistant Decision Layer & OpenAQ Provider Coverage', () => {
  const baseContext = {
    city: 'Delhi',
    aqi: 415,
    category: 'Severe',
    dominantPollutant: 'pm25',
    userProfile: {
      occupation: 'office_worker',
      primaryTransportMode: 'petrol_car' as const,
      commuteDistanceKm: 12,
      hasChildren: true,
      hasElderly: true,
      hasAirPurifier: true,
      outdoorExercise: 'early_morning',
    },
  };

  afterEach(() => {
    vi.restoreAllMocks();
    env.OPENAI_API_KEY = undefined;
  });

  it('handles exercise, indoor/plant, family/child, and general queries deterministically', async () => {
    const runRes = await processAssistantQuery('Can I go for an outdoor run?', baseContext);
    expect(runRes.directRecommendation).toContain('Relocate');

    const moderateRunRes = await processAssistantQuery('Should I jog outside?', {
      ...baseContext,
      aqi: 140,
      category: 'Moderate',
    });
    expect(moderateRunRes.directRecommendation).toContain('1:00 PM');

    const plantRes = await processAssistantQuery('Do houseplants replace an air purifier?', baseContext);
    expect(plantRes.sustainableAlternative).toContain('HEPA');

    const noPurifierPlantRes = await processAssistantQuery('How to improve indoor air?', {
      ...baseContext,
      userProfile: { ...baseContext.userProfile, hasAirPurifier: false },
    });
    expect(noPurifierPlantRes.directRecommendation).toContain('damp towels');

    const familyRes = await processAssistantQuery('How do I protect my child and elderly parents?', baseContext);
    expect(familyRes.directRecommendation).toContain('children and senior citizens');

    const generalRes = await processAssistantQuery('What should I know today?', baseContext);
    expect(generalRes.summary).toContain('Delhi');
  });

  it('uses OpenAI API when configured, enforces deterministic numbers, and falls back on error', async () => {
    env.OPENAI_API_KEY = 'test-key-not-real';

    const mockOkResponse = {
      summary: 'Grounded summary <script>alert(1)</script>',
      directRecommendation: 'Take Metro today.',
      whyItMatters: 'Lower exposure.',
      sustainableAlternative: 'City Bus.',
      quantifiedImpactGrounded: {
        co2DifferenceKg: 999, // Should be overridden by deterministic engine
        costDifferenceINR: 999,
        exposureBenefit: 'Safe enclosed cabin',
      },
      recommendedActions: [
        { title: 'Wear N95', reason: 'Station entry', priority: 'high' },
      ],
      officialGuidanceDisclaimer: 'CPCB guidance',
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify(mockOkResponse) } }],
        }),
        { status: 200 }
      )
    );

    const aiRes = await processAssistantQuery('Should I take Metro?', baseContext);
    expect(aiRes.summary).not.toContain('<script>');
    expect(aiRes.quantifiedImpactGrounded.co2DifferenceKg).not.toBe(999);
    expect(aiRes.quantifiedImpactGrounded.costDifferenceINR).not.toBe(999);

    // Simulate network failure -> graceful deterministic fallback
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network timeout'));
    const fallbackRes = await processAssistantQuery('Should I take Metro?', baseContext);
    expect(fallbackRes.directRecommendation).toContain('Metro');
  });

  it('exercises OpenAQProvider fallback, API responses, and location methods', async () => {
    const noKeyProvider = new OpenAQProvider();
    const snap1 = await noKeyProvider.getCityAirQuality('Delhi');
    expect(snap1.station.city).toBe('Delhi');

    const keyProvider = new OpenAQProvider('test-openaq-key');
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ results: [{ id: 1 }] }), { status: 200 })
    );
    const snap2 = await keyProvider.getCityAirQuality('Mumbai');
    expect(snap2.station.city).toBe('Mumbai');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ results: [] }), { status: 200 })
    );
    const snap3 = await keyProvider.getCityAirQuality('Pune');
    expect(snap3.station.city).toBe('Pune');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Error', { status: 500 })
    );
    const snap4 = await keyProvider.getCityAirQuality('Chennai');
    expect(snap4.station.city).toBe('Chennai');

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Offline'));
    const snap5 = await keyProvider.getCityAirQuality('Bengaluru');
    expect(snap5.station.city).toBe('Bengaluru');

    const live = await keyProvider.getLiveAirQuality(28.65, 77.31);
    expect(live.aqi).toBeGreaterThan(0);

    const stations = await keyProvider.getNearbyStations(28.65, 77.31);
    expect(stations.length).toBeGreaterThan(0);

    const search = await keyProvider.searchLocations('Delhi');
    expect(search.length).toBeGreaterThan(0);
  });
});
