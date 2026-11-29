import { TransportEmissionFactor } from '@/types/impact';
import { TransportMode } from '@/types/userProfile';

/**
 * Verified Indian Urban Transport Emission Factors.
 * Sources: ARAI (2023), CPCB Urban Mobility Report, DMRC, BEE Grid Factor (0.82 kg CO₂/kWh).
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
 * Building-envelope particulate infiltration coefficients (ASHRAE 52.2 / ISHRAE).
 */
export const INDOOR_INFILTRATION_CONSTANTS = {
  HEPA_INFILTRATION_COEFF: 0.22,
  NATURAL_INFILTRATION_COEFF: 0.7,
  MIN_INDOOR_AQI_FLOOR: 18,
  SAFE_VENTILATION_OUTDOOR_MAX_AQI: 150,
  SEVERE_SEAL_OUTDOOR_MIN_AQI: 400,
} as const;
