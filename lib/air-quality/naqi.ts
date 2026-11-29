import { AQICategory, PollutantMeasurement, PollutantType } from '@/types/airQuality';
import {
  AQI_THRESHOLDS,
  CPCB_NAQI_BREAKPOINTS,
  POLLUTANT_STANDARD_LIMITS,
} from '@/constants/airQualityPhysics';

export interface AQICategoryMetadata {
  category: AQICategory;
  categoryColor: string;
  categoryDescription: string;
  healthImplications: string;
  cautionaryStatement: string;
}

interface AQICategoryRule extends AQICategoryMetadata {
  maxAqi: number;
}

const AQI_CATEGORY_RULES: ReadonlyArray<AQICategoryRule> = [
  {
    maxAqi: AQI_THRESHOLDS.GOOD_MAX,
    category: 'Good',
    categoryColor: '#10b981',
    categoryDescription: 'Minimal Health Impact',
    healthImplications: 'Air quality is considered satisfactory, and air pollution poses little or no risk.',
    cautionaryStatement: 'Enjoy outdoor activities without precautions.',
  },
  {
    maxAqi: AQI_THRESHOLDS.SATISFACTORY_MAX,
    category: 'Satisfactory',
    categoryColor: '#84cc16',
    categoryDescription: 'Minor Breathing Discomfort for Sensitive People',
    healthImplications:
      'Air quality is acceptable; however, a small number of sensitive individuals may experience minor irritation.',
    cautionaryStatement: 'Sensitive groups with asthma should consider monitoring outdoor symptoms.',
  },
  {
    maxAqi: AQI_THRESHOLDS.MODERATE_MAX,
    category: 'Moderate',
    categoryColor: '#eab308',
    categoryDescription: 'Breathing Discomfort to People with Lung, Asthma & Heart Diseases',
    healthImplications:
      'May cause breathing discomfort to people with asthma and heart conditions, children, and elderly.',
    cautionaryStatement: 'Reduce prolonged or heavy outdoor exertion. Keep indoor air clean.',
  },
  {
    maxAqi: AQI_THRESHOLDS.POOR_MAX,
    category: 'Poor',
    categoryColor: '#f97316',
    categoryDescription: 'Breathing Discomfort to Most People on Prolonged Exposure',
    healthImplications:
      'Causes breathing discomfort to most people on prolonged exposure. Significant risk for sensitive groups.',
    cautionaryStatement:
      'Avoid prolonged outdoor exertion. Wear N95 masks during heavy traffic commutes. Run indoor air purifiers.',
  },
  {
    maxAqi: AQI_THRESHOLDS.VERY_POOR_MAX,
    category: 'Very Poor',
    categoryColor: '#ef4444',
    categoryDescription: 'Respiratory Illness on Prolonged Exposure',
    healthImplications:
      'Can cause respiratory illness to people on prolonged exposure. Pronounced effect on people with existing conditions.',
    cautionaryStatement:
      'Avoid outdoor exercise completely. Shift commute to enclosed transit (Metro/Bus) with N95 mask. Keep windows sealed.',
  },
];

const SEVERE_CATEGORY_METADATA: AQICategoryMetadata = {
  category: 'Severe',
  categoryColor: '#7f1d1d',
  categoryDescription: 'Air quality is severe. Reduce unnecessary outdoor exposure.',
  healthImplications:
    'Affects healthy people and seriously impacts those with existing diseases. High toxicity risk across urban population.',
  cautionaryStatement:
    'Emergency precautions active. Stay indoors. Run HEPA purifiers continuously. Follow official GRAP Stage IV guidelines.',
};

/**
 * Calculates the CPCB Indian NAQI sub-index for a single pollutant concentration.
 */
export function calculateSubIndex(pollutant: PollutantType, concentration: number): number {
  if (!Number.isFinite(concentration) || concentration <= 0) return 0;
  const bpList = CPCB_NAQI_BREAKPOINTS[pollutant];
  if (!bpList || bpList.length === 0) return 0;

  for (const bp of bpList) {
    if (concentration >= bp.bLow && concentration <= bp.bHigh) {
      const subIndex =
        ((bp.iHigh - bp.iLow) / (bp.bHigh - bp.bLow)) * (concentration - bp.bLow) + bp.iLow;
      return Math.round(subIndex);
    }
  }

  const lastBp = bpList[bpList.length - 1];
  if (lastBp && concentration > lastBp.bHigh) {
    const extrapolated = lastBp.iHigh + Math.round(((concentration - lastBp.bHigh) / 50) * 10);
    return Math.min(AQI_THRESHOLDS.MAX_SCALE, extrapolated);
  }

  return 0;
}

/**
 * Maps a numeric Indian NAQI value to its official CPCB category, semantic color,
 * plain-language health implication, and cautionary guidance.
 */
export function getCategoryFromAQI(aqi: number): AQICategoryMetadata {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, aqi) : 0;
  const matched = AQI_CATEGORY_RULES.find((rule) => safeAqi <= rule.maxAqi);
  if (!matched) return SEVERE_CATEGORY_METADATA;

  return {
    category: matched.category,
    categoryColor: matched.categoryColor,
    categoryDescription: matched.categoryDescription,
    healthImplications: matched.healthImplications,
    cautionaryStatement: matched.cautionaryStatement,
  };
}

function buildMeasurement(
  code: PollutantType,
  concentrations: Partial<Record<PollutantType, number>>
): PollutantMeasurement {
  const rawVal = concentrations[code] ?? 0;
  const safeVal = Number.isFinite(rawVal) && rawVal > 0 ? rawVal : 0;
  const standard = POLLUTANT_STANDARD_LIMITS[code];
  return {
    code,
    name: standard.name,
    unit: standard.unit,
    value: Number(safeVal.toFixed(1)),
    subIndex: calculateSubIndex(code, safeVal),
    indianStandardLimit: standard.indian24h,
    whoGuidelineLimit: standard.who24h,
  };
}

/**
 * Computes the composite Indian NAQI across all monitored pollutants and identifies
 * the dominant pollutant driving the overall score.
 */
export function calculateCompositeNAQI(
  pollutantConcentrations: Partial<Record<PollutantType, number>>
): {
  aqi: number;
  dominantPollutant: PollutantType;
  pollutantMeasurements: Record<PollutantType, PollutantMeasurement>;
} {
  const pollutantMeasurements: Record<PollutantType, PollutantMeasurement> = {
    pm25: buildMeasurement('pm25', pollutantConcentrations),
    pm10: buildMeasurement('pm10', pollutantConcentrations),
    no2: buildMeasurement('no2', pollutantConcentrations),
    so2: buildMeasurement('so2', pollutantConcentrations),
    co: buildMeasurement('co', pollutantConcentrations),
    o3: buildMeasurement('o3', pollutantConcentrations),
  };

  let maxSubIndex = 0;
  let dominant: PollutantType = 'pm25';
  for (const m of Object.values(pollutantMeasurements)) {
    if (m.subIndex > maxSubIndex) {
      maxSubIndex = m.subIndex;
      dominant = m.code;
    }
  }

  return { aqi: maxSubIndex, dominantPollutant: dominant, pollutantMeasurements };
}
