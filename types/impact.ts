import { TransportMode } from './userProfile';

export interface TransportEmissionFactor {
  mode: TransportMode;
  name: string;
  co2GramsPerKm: number; // based on ARAI / CPCB / BEE transport factor standards
  fuelCostPerKmINR: number; // based on current Indian fuel and transit tariffs
  averageSpeedKmh: number; // urban peak traffic speed
  riskFactorInSeverePollution: 'high' | 'medium' | 'low'; // outdoor direct exposure risk
}

export interface ModeComparison {
  mode: TransportMode;
  modeName: string;
  isBaseline: boolean;
  co2EmittedKg: number;
  co2AvoidedKg: number; // relative to baseline
  monetaryCostINR: number;
  monetarySavingsINR: number; // relative to baseline
  travelTimeMinutes: number;
  travelTimeDeltaMinutes: number; // relative to baseline (positive means extra time)
  healthExposureScore: 'Very Safe (Enclosed AC + Filter)' | 'Moderate Exposure' | 'High Direct Inhalation';
  tags: string[];
}

export interface ImpactCalculationResult {
  distanceKm: number;
  baselineMode: TransportMode;
  comparisons: ModeComparison[];
  bestEmissionsOption: ModeComparison;
  bestCostOption: ModeComparison;
  bestTimeOption: ModeComparison;
  recommendedOption: ModeComparison;
  methodology: {
    sources: string[];
    co2FactorsUsed: Record<string, string>;
    costAssumptionsUsed: Record<string, string>;
    disclaimer: string;
  };
}
