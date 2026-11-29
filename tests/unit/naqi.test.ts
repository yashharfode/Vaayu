import { describe, it, expect } from 'vitest';
import { calculateSubIndex, getCategoryFromAQI, calculateCompositeNAQI } from '@/lib/air-quality/naqi';

describe('Indian NAQI Deterministic Calculation Engine', () => {
  it('correctly calculates sub-indices for PM2.5 based on CPCB breakpoints', () => {
    expect(calculateSubIndex('pm25', 15)).toBe(25);
    expect(calculateSubIndex('pm25', 30)).toBe(50);
    expect(calculateSubIndex('pm25', 45)).toBe(75);
    expect(calculateSubIndex('pm25', 60)).toBe(100);
    expect(calculateSubIndex('pm25', 75)).toBe(149);
    expect(calculateSubIndex('pm25', 105)).toBe(249);
    expect(calculateSubIndex('pm25', 185)).toBe(350);
    expect(calculateSubIndex('pm25', 300)).toBe(420);
  });

  it('handles boundary, zero, negative, NaN, and 500+ inputs safely', () => {
    expect(calculateSubIndex('pm25', 0)).toBe(0);
    expect(calculateSubIndex('pm25', -25)).toBe(0);
    expect(calculateSubIndex('pm25', Number.NaN)).toBe(0);
    expect(calculateSubIndex('pm25', Number.POSITIVE_INFINITY)).toBe(0);
    expect(calculateSubIndex('pm25', 9999)).toBe(500);

    expect(getCategoryFromAQI(0).category).toBe('Good');
    expect(getCategoryFromAQI(-10).category).toBe('Good');
    expect(getCategoryFromAQI(Number.NaN).category).toBe('Good');
    expect(getCategoryFromAQI(650).category).toBe('Severe');
  });

  it('correctly maps AQI values to official CPCB health categories', () => {
    expect(getCategoryFromAQI(45).category).toBe('Good');
    expect(getCategoryFromAQI(85).category).toBe('Satisfactory');
    expect(getCategoryFromAQI(160).category).toBe('Moderate');
    expect(getCategoryFromAQI(250).category).toBe('Poor');
    expect(getCategoryFromAQI(360).category).toBe('Very Poor');
    expect(getCategoryFromAQI(450).category).toBe('Severe');
  });

  it('calculates composite NAQI and handles missing or NaN pollutants gracefully', () => {
    const result = calculateCompositeNAQI({
      pm25: 185,
      pm10: 120,
      no2: 45,
      so2: 15,
      co: 1.2,
      o3: 30,
    });

    expect(result.dominantPollutant).toBe('pm25');
    expect(result.aqi).toBe(350);
    expect(result.pollutantMeasurements.pm25.value).toBe(185);

    const partial = calculateCompositeNAQI({
      pm25: Number.NaN,
      pm10: -5,
      no2: 100,
    });
    expect(partial.aqi).toBeGreaterThan(0);
    expect(partial.pollutantMeasurements.pm25.value).toBe(0);
    expect(partial.pollutantMeasurements.pm10.value).toBe(0);
  });
});
