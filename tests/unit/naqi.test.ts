import { describe, it, expect } from 'vitest';
import { calculateSubIndex, getCategoryFromAQI, calculateCompositeNAQI } from '@/lib/air-quality/naqi';

describe('Indian NAQI Deterministic Calculation Engine', () => {
  it('correctly calculates sub-indices for PM2.5 based on CPCB breakpoints', () => {
    // 0-30 µg/m³ is Good (0-50)
    expect(calculateSubIndex('pm25', 15)).toBe(25);
    expect(calculateSubIndex('pm25', 30)).toBe(50);

    // 31-60 µg/m³ is Satisfactory (51-100)
    expect(calculateSubIndex('pm25', 45)).toBe(75);
    expect(calculateSubIndex('pm25', 60)).toBe(100);

    // 61-90 µg/m³ is Moderate (101-200)
    expect(calculateSubIndex('pm25', 75)).toBe(149);

    // 91-120 µg/m³ is Poor (201-300)
    expect(calculateSubIndex('pm25', 105)).toBe(249);

    // 121-250 µg/m³ is Very Poor (301-400)
    expect(calculateSubIndex('pm25', 185)).toBe(350);

    // 251-500 µg/m³ is Severe (401-500)
    expect(calculateSubIndex('pm25', 300)).toBe(420);
  });

  it('correctly maps AQI values to official CPCB health categories', () => {
    expect(getCategoryFromAQI(45).category).toBe('Good');
    expect(getCategoryFromAQI(85).category).toBe('Satisfactory');
    expect(getCategoryFromAQI(160).category).toBe('Moderate');
    expect(getCategoryFromAQI(250).category).toBe('Poor');
    expect(getCategoryFromAQI(360).category).toBe('Very Poor');
    expect(getCategoryFromAQI(450).category).toBe('Severe');
  });

  it('calculates composite NAQI and identifies dominant pollutant correctly', () => {
    const result = calculateCompositeNAQI({
      pm25: 185, // subIndex ~350 (Very Poor)
      pm10: 120, // subIndex ~113 (Moderate)
      no2: 45,   // subIndex ~56 (Satisfactory)
      so2: 15,   // subIndex ~19 (Good)
      co: 1.2,   // subIndex ~56 (Satisfactory)
      o3: 30,    // subIndex ~30 (Good)
    });

    expect(result.dominantPollutant).toBe('pm25');
    expect(result.aqi).toBe(350);
    expect(result.pollutantMeasurements.pm25.value).toBe(185);
  });
});
