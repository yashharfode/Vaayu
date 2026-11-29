import { describe, it, expect } from 'vitest';
import { generateDeterministicCleanAirPlan } from '@/lib/recommendations/engine';
import { DEFAULT_USER_PROFILE } from '@/types/userProfile';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';

describe('Deterministic Clean-Air Recommendation Engine', () => {
  it('activates severe smog mode protocols when AQI exceeds 400', () => {
    const severeScenario = DEMO_SCENARIOS.find((s) => s.id === 'scenario-severe')!;
    const plan = generateDeterministicCleanAirPlan(severeScenario.airQualitySnapshot, DEFAULT_USER_PROFILE);

    expect(plan.severeModeActive).toBe(true);
    expect(plan.actions.some((a) => a.priority === 'critical')).toBe(true);
    expect(plan.actions.some((a) => a.title.includes('N95'))).toBe(true);
  });

  it('generates customized protective actions for households with children and elderly', () => {
    const severeScenario = DEMO_SCENARIOS.find((s) => s.id === 'scenario-severe')!;
    const plan = generateDeterministicCleanAirPlan(severeScenario.airQualitySnapshot, {
      ...DEFAULT_USER_PROFILE,
      hasChildren: true,
      hasElderly: true,
    });

    const vulnerableAction = plan.actions.find((a) => a.category === 'children_and_elderly');
    expect(vulnerableAction).toBeDefined();
    expect(vulnerableAction?.recommendedAction).toContain('Keep children and elderly indoors');
  });

  it('generates a full 24-hour adaptable timeline', () => {
    const moderateScenario = DEMO_SCENARIOS.find((s) => s.id === 'scenario-moderate')!;
    const plan = generateDeterministicCleanAirPlan(moderateScenario.airQualitySnapshot, DEFAULT_USER_PROFILE);

    expect(plan.timeline.length).toBe(5);
    expect(plan.timeline[0]?.time).toBe('06:00 AM');
    expect(plan.timeline[1]?.activityType).toBe('commute');
  });
});
