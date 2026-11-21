import { ImpactCalculationResult, ModeComparison, TransportEmissionFactor } from '@/types/impact';
import { TransportMode } from '@/types/userProfile';

// Verified Indian Urban Transport Emission Factors (ARAI / CPCB / BEE India Standards)
export const EMISSION_FACTORS: Record<TransportMode, TransportEmissionFactor> = {
  petrol_car: {
    mode: 'petrol_car',
    name: 'Personal Petrol Car',
    co2GramsPerKm: 142.0, // average 1.2L - 1.5L ICE sedan/hatchback in urban Indian stop-and-go
    fuelCostPerKmINR: 9.80, // @ ₹96.7/L petrol, avg 10-12 km/L in city traffic + maintenance
    averageSpeedKmh: 20, // average peak Indian metro speed
    riskFactorInSeverePollution: 'low', // cabin with AC recirculate
  },
  diesel_car: {
    mode: 'diesel_car',
    name: 'Personal Diesel Car',
    co2GramsPerKm: 165.0, // higher PM & NOx, @ 165g CO2/km
    fuelCostPerKmINR: 8.40, // @ ₹89.6/L diesel, avg 12-14 km/L
    averageSpeedKmh: 20,
    riskFactorInSeverePollution: 'low',
  },
  petrol_bike: {
    mode: 'petrol_bike',
    name: 'Motorcycle / Scooter (Petrol)',
    co2GramsPerKm: 46.0, // typical 110-150cc 4-stroke two-wheeler
    fuelCostPerKmINR: 2.70, // @ ₹96.7/L, avg 45-50 km/L
    averageSpeedKmh: 24, // weaves through traffic faster
    riskFactorInSeverePollution: 'high', // direct open-air inhalation of exhaust plume
  },
  metro: {
    mode: 'metro',
    name: 'Delhi Metro / Urban Rail',
    co2GramsPerKm: 8.5, // per passenger-km based on DMRC grid electricity allocation
    fuelCostPerKmINR: 2.20, // smart card fare structure (approx ₹25-₹40 for 10-15km)
    averageSpeedKmh: 35, // grade-separated high-speed transit
    riskFactorInSeverePollution: 'low', // underground / elevated enclosed cars with HVAC filtration
  },
  bus: {
    mode: 'bus',
    name: 'City Electric/CNG Bus (DTC/BEST/BMTC)',
    co2GramsPerKm: 26.0, // per passenger-km with average occupancy of 40 passengers
    fuelCostPerKmINR: 1.50, // typical tiered Indian bus ticket (₹10 - ₹25)
    averageSpeedKmh: 16, // subject to surface traffic
    riskFactorInSeverePollution: 'medium', // non-AC bus has open windows; AC bus has recirculate
  },
  ev_scooter: {
    mode: 'ev_scooter',
    name: 'Electric Scooter (Ola / Ather)',
    co2GramsPerKm: 14.0, // well-to-wheel grid indirect emissions (0.82 kg CO2/kWh Indian grid)
    fuelCostPerKmINR: 0.45, // ~3 kWh / 100 km @ ₹8-₹10/unit power
    averageSpeedKmh: 24,
    riskFactorInSeverePollution: 'high', // direct exposure to ambient smog despite zero tailpipe
  },
  ev_car: {
    mode: 'ev_car',
    name: 'Electric Car (Tata Nexon EV)',
    co2GramsPerKm: 48.0, // well-to-wheel grid emissions for 15 kWh/100km
    fuelCostPerKmINR: 1.60,
    averageSpeedKmh: 20,
    riskFactorInSeverePollution: 'low',
  },
  walking_cycling: {
    mode: 'walking_cycling',
    name: 'Walking / Active Cycling',
    co2GramsPerKm: 0.0,
    fuelCostPerKmINR: 0.0,
    averageSpeedKmh: 12,
    riskFactorInSeverePollution: 'high', // heavy breathing outdoors multiplies PM2.5 lung deposition
  },
};

export function calculateTripImpact(
  distanceKm: number,
  baselineMode: TransportMode = 'petrol_car',
  currentAQI: number = 300
): ImpactCalculationResult {
  const safeDistance = Math.max(0.5, Math.min(distanceKm, 100));
  const baselineFactor = EMISSION_FACTORS[baselineMode] || EMISSION_FACTORS['petrol_car'];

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
    const factor = EMISSION_FACTORS[mode];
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
      exposureScore = currentAQI > 250 ? 'High Direct Inhalation' : 'Moderate Exposure';
    }

    const tags: string[] = [];
    if (factor.co2GramsPerKm < 30) tags.push('Low Carbon');
    if (factor.fuelCostPerKmINR < 2.5) tags.push('Pocket Friendly');
    if (timeMins <= baselineTimeMins) tags.push('Rapid');
    if (currentAQI > 300 && exposureScore === 'High Direct Inhalation') {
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

  // Sort candidates
  const bestEmissions = [...comparisons].sort((a, b) => a.co2EmittedKg - b.co2EmittedKg)[0];
  const bestCost = [...comparisons].sort((a, b) => a.monetaryCostINR - b.monetaryCostINR)[0];
  const bestTime = [...comparisons].sort((a, b) => a.travelTimeMinutes - b.travelTimeMinutes)[0];

  // In severe pollution, prioritize Metro or AC Bus over active open air
  let recommended = comparisons.find((c) => c.mode === 'metro');
  if (!recommended || (currentAQI > 300 && recommended.mode === 'walking_cycling')) {
    recommended = comparisons.find((c) => c.mode === 'metro') || comparisons.find((c) => c.mode === 'bus') || bestEmissions;
  }

  return {
    distanceKm: safeDistance,
    baselineMode,
    comparisons,
    bestEmissionsOption: bestEmissions,
    bestCostOption: bestCost,
    bestTimeOption: bestTime,
    recommendedOption: recommended || comparisons[0],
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
      disclaimer: 'All impact values are scientific approximations based on average city driving cycles and occupancies. Individual trip emissions may vary by traffic congestion, vehicle model, and passenger load.',
    },
  };
}
