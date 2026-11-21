import { AQICategory, PollutantMeasurement, PollutantType } from '@/types/airQuality';

interface Breakpoint {
  bLow: number;
  bHigh: number;
  iLow: number;
  iHigh: number;
}

// CPCB Indian National Air Quality Index (NAQI) Breakpoints
const BREAKPOINTS: Record<PollutantType, Breakpoint[]> = {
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

export const STANDARD_LIMITS: Record<PollutantType, { name: string; unit: string; indian24h: number; who24h: number }> = {
  pm25: { name: 'PM2.5 (Fine Particles)', unit: 'µg/m³', indian24h: 60, who24h: 15 },
  pm10: { name: 'PM10 (Coarse Particles)', unit: 'µg/m³', indian24h: 100, who24h: 45 },
  no2: { name: 'NO₂ (Nitrogen Dioxide)', unit: 'µg/m³', indian24h: 80, who24h: 25 },
  so2: { name: 'SO₂ (Sulphur Dioxide)', unit: 'µg/m³', indian24h: 80, who24h: 40 },
  co: { name: 'CO (Carbon Monoxide)', unit: 'mg/m³', indian24h: 2.0, who24h: 4.0 },
  o3: { name: 'O₃ (Ground-Level Ozone)', unit: 'µg/m³', indian24h: 100, who24h: 100 },
};

export function calculateSubIndex(pollutant: PollutantType, concentration: number): number {
  if (concentration < 0) return 0;
  const bpList = BREAKPOINTS[pollutant];
  if (!bpList) return 0;

  for (const bp of bpList) {
    if (concentration >= bp.bLow && concentration <= bp.bHigh) {
      const subIndex = ((bp.iHigh - bp.iLow) / (bp.bHigh - bp.bLow)) * (concentration - bp.bLow) + bp.iLow;
      return Math.round(subIndex);
    }
  }

  // If concentration exceeds highest breakpoint, extrapolate smoothly capped at 500
  const lastBp = bpList[bpList.length - 1];
  if (concentration > lastBp.bHigh) {
    const extrapolated = lastBp.iHigh + Math.round(((concentration - lastBp.bHigh) / 50) * 10);
    return Math.min(500, extrapolated);
  }

  return 0;
}

export function getCategoryFromAQI(aqi: number): {
  category: AQICategory;
  categoryColor: string;
  categoryDescription: string;
  healthImplications: string;
  cautionaryStatement: string;
} {
  if (aqi <= 50) {
    return {
      category: 'Good',
      categoryColor: '#10b981', // Emerald
      categoryDescription: 'Minimal Health Impact',
      healthImplications: 'Air quality is considered satisfactory, and air pollution poses little or no risk.',
      cautionaryStatement: 'Enjoy outdoor activities without precautions.',
    };
  } else if (aqi <= 100) {
    return {
      category: 'Satisfactory',
      categoryColor: '#84cc16', // Lime
      categoryDescription: 'Minor Breathing Discomfort for Sensitive People',
      healthImplications: 'Air quality is acceptable; however, a small number of sensitive individuals may experience minor irritation.',
      cautionaryStatement: 'Sensitive groups with asthma should consider monitoring outdoor symptoms.',
    };
  } else if (aqi <= 200) {
    return {
      category: 'Moderate',
      categoryColor: '#eab308', // Amber
      categoryDescription: 'Breathing Discomfort to People with Lung, Asthma & Heart Diseases',
      healthImplications: 'May cause breathing discomfort to people with asthma and heart conditions, children, and elderly.',
      cautionaryStatement: 'Reduce prolonged or heavy outdoor exertion. Keep indoor air clean.',
    };
  } else if (aqi <= 300) {
    return {
      category: 'Poor',
      categoryColor: '#f97316', // Orange
      categoryDescription: 'Breathing Discomfort to Most People on Prolonged Exposure',
      healthImplications: 'Causes breathing discomfort to most people on prolonged exposure. Significant risk for sensitive groups.',
      cautionaryStatement: 'Avoid prolonged outdoor exertion. Wear N95 masks during heavy traffic commutes. Run indoor air purifiers.',
    };
  } else if (aqi <= 400) {
    return {
      category: 'Very Poor',
      categoryColor: '#ef4444', // Red
      categoryDescription: 'Respiratory Illness on Prolonged Exposure',
      healthImplications: 'Can cause respiratory illness to people on prolonged exposure. Pronounced effect on people with existing conditions.',
      cautionaryStatement: 'Avoid outdoor exercise completely. Shift commute to enclosed transit (Metro/Bus) with N95 mask. Keep windows sealed.',
    };
  } else {
    return {
      category: 'Severe',
      categoryColor: '#7f1d1d', // Dark Maroon / Crimson
      categoryDescription: 'Emergency Health Hazard to Healthy People & Serious Impact on Vulnerable',
      healthImplications: 'Affects healthy people and seriously impacts those with existing diseases. High toxicity risk across urban population.',
      cautionaryStatement: 'Emergency precautions active. Stay indoors. Run HEPA purifiers continuously. Follow official GRAP Stage IV guidelines.',
    };
  }
}

export function calculateCompositeNAQI(
  pollutantConcentrations: Partial<Record<PollutantType, number>>
): {
  aqi: number;
  dominantPollutant: PollutantType;
  pollutantMeasurements: Record<PollutantType, PollutantMeasurement>;
} {
  const measurements: Partial<Record<PollutantType, PollutantMeasurement>> = {};
  let maxSubIndex = 0;
  let dominant: PollutantType = 'pm25';

  const allPollutants: PollutantType[] = ['pm25', 'pm10', 'no2', 'so2', 'co', 'o3'];

  for (const p of allPollutants) {
    const val = pollutantConcentrations[p] ?? 0;
    const subIdx = calculateSubIndex(p, val);
    const standard = STANDARD_LIMITS[p];

    measurements[p] = {
      code: p,
      name: standard.name,
      unit: standard.unit,
      value: Number(val.toFixed(1)),
      subIndex: subIdx,
      indianStandardLimit: standard.indian24h,
      whoGuidelineLimit: standard.who24h,
    };

    if (subIdx > maxSubIndex) {
      maxSubIndex = subIdx;
      dominant = p;
    }
  }

  return {
    aqi: maxSubIndex,
    dominantPollutant: dominant,
    pollutantMeasurements: measurements as Record<PollutantType, PollutantMeasurement>,
  };
}
