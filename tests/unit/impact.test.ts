import { describe, it, expect } from 'vitest';
import { calculateTripImpact, EMISSION_FACTORS } from '@/lib/impact/calculator';

describe('Deterministic Impact Engine & Urban Mobility Standards', () => {
  it('correctly calculates CO2 emitted and avoided for standard 10 km trip', () => {
    const result = calculateTripImpact(10, 'petrol_car', 250);

    // 10 km * 142 g/km = 1.42 kg CO2
    const petrolCar = result.comparisons.find((c) => c.mode === 'petrol_car');
    expect(petrolCar).toBeDefined();
    expect(petrolCar?.co2EmittedKg).toBe(1.42);
    expect(petrolCar?.isBaseline).toBe(true);

    // Delhi Metro: 10 km * 8.5 g/km = 0.085 kg CO2
    const metro = result.comparisons.find((c) => c.mode === 'metro');
    expect(metro).toBeDefined();
    expect(metro?.co2EmittedKg).toBe(0.09);
    // Avoided: 1.42 - 0.085 = ~1.33 kg
    expect(metro?.co2AvoidedKg).toBe(1.33);

    // Cost saved: Petrol Car 10 * 9.80 = ₹98; Metro 10 * 2.20 = ₹22; Saved = ₹76
    expect(petrolCar?.monetaryCostINR).toBe(98);
    expect(metro?.monetaryCostINR).toBe(22);
    expect(metro?.monetarySavingsINR).toBe(76);
  });

  it('safeguards against unrealistic or negative distance bounds', () => {
    const lowerBoundResult = calculateTripImpact(-5, 'petrol_car');
    expect(lowerBoundResult.distanceKm).toBe(0.5);

    const upperBoundResult = calculateTripImpact(500, 'petrol_car');
    expect(upperBoundResult.distanceKm).toBe(100);
  });

  it('provides transparent scientific methodology sources', () => {
    const result = calculateTripImpact(12, 'petrol_car');
    expect(result.methodology.sources.length).toBeGreaterThan(0);
    expect(result.methodology.disclaimer).toContain('scientific approximations');
  });
});
