// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { AQIHero } from '@/components/aqi/AQIHero';
import { WhatShouldIDoNow } from '@/components/dashboard/WhatShouldIDoNow';
import { TripImpactComparator } from '@/components/impact/TripImpactComparator';
import { HouseholdContextBar } from '@/components/dashboard/HouseholdContextBar';
import { PollutantDetails } from '@/components/aqi/PollutantDetails';
import { DEMO_SCENARIOS } from '@/lib/demo/scenarios';
import { DEFAULT_USER_PROFILE } from '@/types/userProfile';
import { generateDeterministicCleanAirPlan } from '@/lib/recommendations/engine';

describe('Component Interaction & WCAG 2.1 AA Accessibility Suite', () => {
  const severeSnapshot = DEMO_SCENARIOS.find((s) => s.id === 'scenario-severe')!.airQualitySnapshot;
  const plan = generateDeterministicCleanAirPlan(severeSnapshot, DEFAULT_USER_PROFILE);

  it('AQIHero exposes accessible meter semantics and passes axe with zero violations', async () => {
    const { container } = render(
      <AQIHero snapshot={severeSnapshot} onViewPlan={vi.fn()} />
    );

    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuenow', String(severeSnapshot.aqi));
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(meter).toHaveAttribute('aria-valuemax', '500');

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('WhatShouldIDoNow toggles Why? accordion with aria-expanded and passes axe', async () => {
    const { container } = render(
      <WhatShouldIDoNow
        actions={plan.actions}
        aqi={severeSnapshot.aqi}
        profile={DEFAULT_USER_PROFILE}
        onNavigateTab={vi.fn()}
      />
    );

    const whyButtons = screen.getAllByRole('button', { name: /Why\?/i });
    expect(whyButtons.length).toBeGreaterThan(0);
    const firstWhy = whyButtons[0]!;
    expect(firstWhy).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(firstWhy);
    expect(firstWhy).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Why this matters:/i)).toBeInTheDocument();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('TripImpactComparator updates impact dynamically on distance slider change and passes axe', async () => {
    const { container } = render(
      <TripImpactComparator initialDistanceKm={10} initialMode="petrol_car" currentAQI={415} />
    );

    const slider = screen.getByLabelText(/Trip distance in kilometers/i);
    expect(screen.getByText('10 km')).toBeInTheDocument();

    fireEvent.change(slider, { target: { value: '25' } });
    expect(screen.getByText('25 km')).toBeInTheDocument();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('HouseholdContextBar allows one-tap persona & purifier toggles and passes axe', async () => {
    const onUpdate = vi.fn();
    const { container } = render(
      <HouseholdContextBar
        profile={DEFAULT_USER_PROFILE}
        onUpdateProfile={onUpdate}
        onOpenFullProfile={vi.fn()}
      />
    );

    const studentBtn = screen.getByRole('button', { name: /Student Commuter/i });
    fireEvent.click(studentBtn);
    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ occupation: 'student' }));

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('PollutantDetails toggles benchmarks cleanly and passes axe', async () => {
    const { container } = render(
      <PollutantDetails
        pollutants={severeSnapshot.pollutants}
        dominantPollutant={severeSnapshot.dominantPollutant}
      />
    );

    const toggle = screen.getByRole('button', { name: /Why does this matter\?/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
