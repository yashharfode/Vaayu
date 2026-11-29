import { PollutantType } from '@/types/airQuality';

export interface NAQIBreakpoint {
  bLow: number;
  bHigh: number;
  iLow: number;
  iHigh: number;
}

/**
 * Central Pollution Control Board (CPCB) Indian National Air Quality Index (NAQI)
 * 24-hour / 8-hour concentration breakpoints.
 * Source: CPCB National Air Quality Index Technical Specification (2014 / 2023).
 */
export const CPCB_NAQI_BREAKPOINTS: Record<PollutantType, NAQIBreakpoint[]> = {
  pm25: [
    { bLow: 0, bHigh: 30, iLow: 0, iHigh: 50 },
    { bLow: 31, bHigh: 60, iLow: 51, iHigh: 100 },
    { bLow: 61, bHigh: 90, iLow: 101, iHigh: 200 },
    { bLow: 91, bHigh: 120, iLow: 201, iHigh: 300 },
    { bLow: 121, bHigh: 250, iLow: 301, iHigh: 400 },
    { bLow: 251, bHigh: 500, iLow: 401, iHigh: 500 },
  ],
  pm10: [
    { bLow: 0, bHigh: 50, iLow: 0, iHigh: 50 },
    { bLow: 51, bHigh: 100, iLow: 51, iHigh: 100 },
    { bLow: 101, bHigh: 250, iLow: 101, iHigh: 200 },
    { bLow: 251, bHigh: 350, iLow: 201, iHigh: 300 },
    { bLow: 351, bHigh: 430, iLow: 301, iHigh: 400 },
    { bLow: 431, bHigh: 600, iLow: 401, iHigh: 500 },
  ],
  no2: [
    { bLow: 0, bHigh: 40, iLow: 0, iHigh: 50 },
    { bLow: 41, bHigh: 80, iLow: 51, iHigh: 100 },
    { bLow: 81, bHigh: 180, iLow: 101, iHigh: 200 },
    { bLow: 181, bHigh: 280, iLow: 201, iHigh: 300 },
    { bLow: 281, bHigh: 400, iLow: 301, iHigh: 400 },
    { bLow: 401, bHigh: 1000, iLow: 401, iHigh: 500 },
  ],
  so2: [
    { bLow: 0, bHigh: 40, iLow: 0, iHigh: 50 },
    { bLow: 41, bHigh: 80, iLow: 51, iHigh: 100 },
    { bLow: 81, bHigh: 380, iLow: 101, iHigh: 200 },
    { bLow: 381, bHigh: 800, iLow: 201, iHigh: 300 },
    { bLow: 801, bHigh: 1600, iLow: 301, iHigh: 400 },
    { bLow: 1601, bHigh: 2000, iLow: 401, iHigh: 500 },
  ],
  co: [
    { bLow: 0, bHigh: 1.0, iLow: 0, iHigh: 50 },
    { bLow: 1.1, bHigh: 2.0, iLow: 51, iHigh: 100 },
    { bLow: 2.1, bHigh: 10.0, iLow: 101, iHigh: 200 },
    { bLow: 10.1, bHigh: 17.0, iLow: 201, iHigh: 300 },
    { bLow: 17.1, bHigh: 34.0, iLow: 301, iHigh: 400 },
    { bLow: 34.1, bHigh: 60.0, iLow: 401, iHigh: 500 },
  ],
  o3: [
    { bLow: 0, bHigh: 50, iLow: 0, iHigh: 50 },
    { bLow: 51, bHigh: 100, iLow: 51, iHigh: 100 },
    { bLow: 101, bHigh: 168, iLow: 101, iHigh: 200 },
    { bLow: 169, bHigh: 208, iLow: 201, iHigh: 300 },
    { bLow: 209, bHigh: 748, iLow: 301, iHigh: 400 },
    { bLow: 749, bHigh: 1000, iLow: 401, iHigh: 500 },
  ],
};

/**
 * CPCB National Ambient Air Quality Standards (NAAQS) vs. WHO 2021 Global Guidelines.
 */
export const POLLUTANT_STANDARD_LIMITS: Record<
  PollutantType,
  { name: string; unit: string; indian24h: number; who24h: number }
> = {
  pm25: { name: 'PM2.5 (Fine Particles)', unit: 'µg/m³', indian24h: 60, who24h: 15 },
  pm10: { name: 'PM10 (Coarse Particles)', unit: 'µg/m³', indian24h: 100, who24h: 45 },
  no2: { name: 'NO₂ (Nitrogen Dioxide)', unit: 'µg/m³', indian24h: 80, who24h: 25 },
  so2: { name: 'SO₂ (Sulphur Dioxide)', unit: 'µg/m³', indian24h: 80, who24h: 40 },
  co: { name: 'CO (Carbon Monoxide)', unit: 'mg/m³', indian24h: 2.0, who24h: 4.0 },
  o3: { name: 'O₃ (Ground-Level Ozone)', unit: 'µg/m³', indian24h: 100, who24h: 100 },
};

/** Official CPCB AQI severity boundaries. */
export const AQI_THRESHOLDS = {
  GOOD_MAX: 50,
  SATISFACTORY_MAX: 100,
  MODERATE_MAX: 200,
  POOR_MAX: 300,
  VERY_POOR_MAX: 400,
  SEVERE_MIN: 401,
  GRAP_STAGE_4_AQI: 400,
  MAX_SCALE: 500,
} as const;
