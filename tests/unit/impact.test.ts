import { describe, it, expect } from 'vitest';
import { calculateTripImpact } from '@/lib/impact/calculator';
import { assessIndoorAir } from '@/lib/indoor/advisor';

describe('Deterministic Impact Engine & Indoor Physics', () => {
  it('correctly calculates CO2 emitted and avoided for standard 10 km trip', () => {
    const result = calculateTripImpact(10, 'petrol_car', 250);

    const petrolCar = result.comparisons.find((c) => c.mode === 'petrol_car');
    expect(petrolCar).toBeDefined();
    expect(petrolCar?.co2EmittedKg).toBe(1.42);
    expect(petrolCar?.isBaseline).toBe(true);

    const metro = result.comparisons.find((c) => c.mode === 'metro');
    expect(metro).toBeDefined();
    expect(metro?.co2EmittedKg).toBe(0.09);
    expect(metro?.co2AvoidedKg).toBe(1.33);

    expect(petrolCar?.monetaryCostINR).toBe(98);
    expect(metro?.monetaryCostINR).toBe(22);
    expect(metro?.monetarySavingsINR).toBe(76);
  });

  it('safeguards against zero, negative, NaN, and oversized distance bounds', () => {
    expect(calculateTripImpact(0, 'petrol_car').distanceKm).toBe(0.5);
    expect(calculateTripImpact(-5, 'petrol_car').distanceKm).toBe(0.5);
    expect(calculateTripImpact(Number.NaN, 'petrol_car').distanceKm).toBe(0.5);
    expect(calculateTripImpact(500, 'petrol_car').distanceKm).toBe(100);
    expect(calculateTripImpact(10, 'petrol_car', Number.NaN).comparisons.length).toBeGreaterThan(0);
  });

  it('models indoor infiltration physics with HEPA vs natural ventilation and handles boundaries', () => {
    const withHepa = assessIndoorAir(400, {
      homeType: 'apartment',
      hasAirPurifier: true,
      hasIndoorSensor: false,
    });
    const withoutHepa = assessIndoorAir(400, {
      homeType: 'apartment',
      hasAirPurifier: false,
      hasIndoorSensor: false,
    });

    expect(withHepa.estimatedIndoorAQI).toBeLessThan(withoutHepa.estimatedIndoorAQI);
    expect(withHepa.ventilationSafeWindow.isSafeNow).toBe(false);

    // Boundary: zero / negative / NaN outdoor AQI
    const clean = assessIndoorAir(0, {
      homeType: 'apartment',
      hasAirPurifier: true,
      hasIndoorSensor: false,
    });
    expect(clean.estimatedIndoorAQI).toBe(18);
    expect(clean.ventilationSafeWindow.isSafeNow).toBe(true);

    const invalid = assessIndoorAir(Number.NaN, {
      homeType: 'apartment',
      hasAirPurifier: false,
      hasIndoorSensor: false,
    });
    expect(invalid.outdoorAQI).toBe(0);
    expect(invalid.estimatedIndoorAQI).toBe(18);
  });

  it('provides transparent scientific methodology sources', () => {
    const result = calculateTripImpact(12, 'petrol_car');
    expect(result.methodology.sources.length).toBeGreaterThan(0);
    expect(result.methodology.disclaimer).toContain('scientific approximations');
  });
});
