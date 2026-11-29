import { PollutantType } from '@/types/airQuality';
import { TransportEmissionFactor } from '@/types/impact';
import { TransportMode } from '@/types/userProfile';

/**
 * Single Source of Truth for Environmental Physics, CPCB NAQI Standards,
 * and ARAI / BEE Urban Transport Emission Factors.
 */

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
 * CPCB National Ambient Air Quality Standards (NAAQS) vs. WHO 2021 Global Air Quality Guidelines.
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

/**
 * Official CPCB AQI severity thresholds.
 */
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

/**
 * Verified Indian Urban Transport Emission Factors.
 * Sources:
 * - ARAI (Automotive Research Association of India) Emission Factors (2023)
 * - CPCB Urban Mobility Report
 * - DMRC Carbon Offset Methodology
 * - BEE Grid Emission Intensity Factor (0.82 kg CO₂/kWh)
 */
export const TRANSPORT_EMISSION_FACTORS: Record<TransportMode, TransportEmissionFactor> = {
  petrol_car: {
    mode: 'petrol_car',
    name: 'Personal Petrol Car',
    co2GramsPerKm: 142.0,
    fuelCostPerKmINR: 9.8,
    averageSpeedKmh: 20,
    riskFactorInSeverePollution: 'low',
  },
  diesel_car: {
    mode: 'diesel_car',
    name: 'Personal Diesel Car',
    co2GramsPerKm: 165.0,
    fuelCostPerKmINR: 8.4,
    averageSpeedKmh: 20,
    riskFactorInSeverePollution: 'low',
  },
  petrol_bike: {
    mode: 'petrol_bike',
    name: 'Motorcycle / Scooter (Petrol)',
    co2GramsPerKm: 46.0,
    fuelCostPerKmINR: 2.7,
    averageSpeedKmh: 24,
    riskFactorInSeverePollution: 'high',
  },
  metro: {
    mode: 'metro',
    name: 'Delhi Metro / Urban Rail',
    co2GramsPerKm: 8.5,
    fuelCostPerKmINR: 2.2,
    averageSpeedKmh: 35,
    riskFactorInSeverePollution: 'low',
  },
  bus: {
    mode: 'bus',
    name: 'City Electric/CNG Bus (DTC/BEST/BMTC)',
    co2GramsPerKm: 26.0,
    fuelCostPerKmINR: 1.5,
    averageSpeedKmh: 16,
    riskFactorInSeverePollution: 'medium',
  },
  ev_scooter: {
    mode: 'ev_scooter',
    name: 'Electric Scooter (Ola / Ather)',
    co2GramsPerKm: 14.0,
    fuelCostPerKmINR: 0.45,
    averageSpeedKmh: 24,
    riskFactorInSeverePollution: 'high',
  },
  ev_car: {
    mode: 'ev_car',
    name: 'Electric Car (Tata Nexon EV)',
    co2GramsPerKm: 48.0,
    fuelCostPerKmINR: 1.6,
    averageSpeedKmh: 20,
    riskFactorInSeverePollution: 'low',
  },
  walking_cycling: {
    mode: 'walking_cycling',
    name: 'Walking / Active Cycling',
    co2GramsPerKm: 0.0,
    fuelCostPerKmINR: 0.0,
    averageSpeedKmh: 12,
    riskFactorInSeverePollution: 'high',
  },
};

export const TRIP_BOUNDS = {
  MIN_DISTANCE_KM: 0.5,
  MAX_DISTANCE_KM: 100,
} as const;

/**
 * Building-envelope particulate infiltration coefficients.
 * - Closed room with active HEPA filtration: ~22% of ambient outdoor PM2.5.
 * - Closed room without mechanical filtration: ~70% of ambient outdoor PM2.5.
 * Source: ASHRAE Standard 52.2 & ISHRAE Residential Indoor Air Guidelines.
 */
export const INDOOR_INFILTRATION_CONSTANTS = {
  HEPA_INFILTRATION_COEFF: 0.22,
  NATURAL_INFILTRATION_COEFF: 0.7,
  MIN_INDOOR_AQI_FLOOR: 18,
  SAFE_VENTILATION_OUTDOOR_MAX_AQI: 150,
  SEVERE_SEAL_OUTDOOR_MIN_AQI: 400,
} as const;
