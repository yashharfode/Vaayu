import { ImpactCalculationResult, ModeComparison } from '@/types/impact';
import { TransportMode } from '@/types/userProfile';
import { TRANSPORT_EMISSION_FACTORS, TRIP_BOUNDS } from '@/constants/airQualityPhysics';

export const EMISSION_FACTORS = TRANSPORT_EMISSION_FACTORS;

/**
 * Deterministically calculates estimated CO₂ emissions, fuel/fare cost, travel time,
 * and inhalation exposure profile across Indian urban transport modes relative to a baseline.
 */
export function calculateTripImpact(
  distanceKm: number,
  baselineMode: TransportMode = 'petrol_car',
  currentAQI: number = 300
): ImpactCalculationResult {
  const finiteDistance = Number.isFinite(distanceKm) ? distanceKm : TRIP_BOUNDS.MIN_DISTANCE_KM;
  const safeDistance = Math.max(
    TRIP_BOUNDS.MIN_DISTANCE_KM,
    Math.min(finiteDistance, TRIP_BOUNDS.MAX_DISTANCE_KM)
  );
  const safeAqi = Number.isFinite(currentAQI) ? Math.max(0, currentAQI) : 300;
  const baselineFactor =
    TRANSPORT_EMISSION_FACTORS[baselineMode] ?? TRANSPORT_EMISSION_FACTORS.petrol_car;

  const baselineCo2Kg = (baselineFactor.co2GramsPerKm * safeDistance) / 1000;
  const baselineCost = baselineFactor.fuelCostPerKmINR * safeDistance;
  const baselineTimeMins = Math.round((safeDistance / baselineFactor.averageSpeedKmh) * 60);

  const allModes: TransportMode[] = [
    'petrol_car',
    'diesel_car',
    'petrol_bike',
    'metro',
    'bus',
    'ev_scooter',
    'ev_car',
    'walking_cycling',
  ];

  const comparisons: ModeComparison[] = allModes.map((mode) => {
    const factor = TRANSPORT_EMISSION_FACTORS[mode];
    const isBaseline = mode === baselineMode;

    const co2Kg = (factor.co2GramsPerKm * safeDistance) / 1000;
    const costINR = factor.fuelCostPerKmINR * safeDistance;
    const timeMins = Math.round((safeDistance / factor.averageSpeedKmh) * 60);

    const co2AvoidedKg = Math.max(0, baselineCo2Kg - co2Kg);
    const costSavingsINR = Math.max(0, baselineCost - costINR);
    const timeDeltaMins = timeMins - baselineTimeMins;

    let exposureScore: ModeComparison['healthExposureScore'] = 'Moderate Exposure';
    if (mode === 'metro' || mode === 'petrol_car' || mode === 'ev_car') {
      exposureScore = 'Very Safe (Enclosed AC + Filter)';
    } else if (mode === 'walking_cycling' || mode === 'petrol_bike' || mode === 'ev_scooter') {
      exposureScore = safeAqi > 250 ? 'High Direct Inhalation' : 'Moderate Exposure';
    }

    const tags: string[] = [];
    if (factor.co2GramsPerKm < 30) tags.push('Low Carbon');
    if (factor.fuelCostPerKmINR < 2.5) tags.push('Pocket Friendly');
    if (timeMins <= baselineTimeMins) tags.push('Rapid');
    if (safeAqi > 300 && exposureScore === 'High Direct Inhalation') {
      tags.push('Severe Smog Health Risk');
    }

    return {
      mode,
      modeName: factor.name,
      isBaseline,
      co2EmittedKg: Number(co2Kg.toFixed(2)),
      co2AvoidedKg: Number(co2AvoidedKg.toFixed(2)),
      monetaryCostINR: Math.round(costINR),
      monetarySavingsINR: Math.round(costSavingsINR),
      travelTimeMinutes: timeMins,
      travelTimeDeltaMinutes: timeDeltaMins,
      healthExposureScore: exposureScore,
      tags,
    };
  });

  const sortedByEmissions = [...comparisons].sort((a, b) => a.co2EmittedKg - b.co2EmittedKg);
  const sortedByCost = [...comparisons].sort((a, b) => a.monetaryCostINR - b.monetaryCostINR);
  const sortedByTime = [...comparisons].sort((a, b) => a.travelTimeMinutes - b.travelTimeMinutes);

  const fallbackFirst: ModeComparison = {
    mode: baselineMode,
    modeName: baselineFactor.name,
    isBaseline: true,
    co2EmittedKg: Number(baselineCo2Kg.toFixed(2)),
    co2AvoidedKg: 0,
    monetaryCostINR: Math.round(baselineCost),
    monetarySavingsINR: 0,
    travelTimeMinutes: baselineTimeMins,
    travelTimeDeltaMinutes: 0,
    healthExposureScore: 'Moderate Exposure',
    tags: [],
  };
  const bestEmissions = sortedByEmissions[0] ?? fallbackFirst;
  const bestCost = sortedByCost[0] ?? fallbackFirst;
  const bestTime = sortedByTime[0] ?? fallbackFirst;

  // In high pollution, prioritize enclosed electrified transit (Metro / AC Bus) over open-air active modes
  let recommended = comparisons.find((c) => c.mode === 'metro');
  if (!recommended || (safeAqi > 300 && recommended.mode === 'walking_cycling')) {
    recommended =
      comparisons.find((c) => c.mode === 'metro') ??
      comparisons.find((c) => c.mode === 'bus') ??
      bestEmissions;
  }

  return {
    distanceKm: safeDistance,
    baselineMode,
    comparisons,
    bestEmissionsOption: bestEmissions,
    bestCostOption: bestCost,
    bestTimeOption: bestTime,
    recommendedOption: recommended,
    methodology: {
      sources: [
        'ARAI (Automotive Research Association of India) Emission Factors (2023)',
        'Central Pollution Control Board (CPCB) Urban Mobility Report',
        'Delhi Metro Rail Corporation (DMRC) Carbon Offset Methodology',
        'Bureau of Energy Efficiency (BEE) Grid Emission Intensity Factor (0.82 kg CO₂/kWh)',
      ],
      co2FactorsUsed: {
        'Petrol Car': '142 g CO₂/km',
        'Diesel Car': '165 g CO₂/km',
        'Motorcycle (Petrol)': '46 g CO₂/km',
        'Delhi Metro': '8.5 g CO₂/passenger-km',
        'City Bus (CNG)': '26 g CO₂/passenger-km',
        'EV Scooter': '14 g CO₂/km (Grid indirect)',
        'Active Walk/Cycle': '0 g CO₂/km',
      },
      costAssumptionsUsed: {
        'Petrol Price Reference': '₹96.72 per liter (Standard Tier 1 Indian City)',
        'Diesel Price Reference': '₹89.62 per liter',
        'Metro Fare Tariff': 'DMRC smart-card distance slab matrix (₹20 - ₹60 avg)',
        'EV Electricity Tariff': '₹8.50 per kWh residential/charging tariff',
      },
      disclaimer:
        'All impact values are scientific approximations based on average city driving cycles and occupancies. Individual trip emissions may vary by traffic congestion, vehicle model, and passenger load.',
    },
  };
}
