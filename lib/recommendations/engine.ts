import { AirQualitySnapshot } from '@/types/airQuality';
import { CleanAirAction, CleanAirPlan } from '@/types/recommendation';
import { UserProfile } from '@/types/userProfile';
import { AQI_THRESHOLDS } from '@/constants/airQualityPhysics';
import { calculateTripImpact } from '../impact/calculator';
import {
  buildCommuteAction,
  buildExerciseAction,
  buildVulnerableAction,
} from './actionBuilders';
import { buildDailyTimeline } from './timelineBuilder';

function resolveHeadlineSummary(
  aqi: number,
  category: string,
  isSevere: boolean,
  isVeryPoor: boolean
): string {
  if (isSevere) {
    return `EMERGENCY ALERT: Severe air quality (${aqi} AQI). Enforce high-efficiency indoor protection and switch off personal vehicular emissions.`;
  }
  if (isVeryPoor) {
    return `Very Poor Air Quality (${aqi} AQI). Reduce outdoor exposure and adopt low-emission shared transit today.`;
  }
  return `Air Quality is ${category} (${aqi} AQI). Follow tailored clean-air routines to protect health and minimize emissions.`;
}

/**
 * Deterministically builds a prioritized clean-air action plan and 24-hour
 * diurnal timeline from verified AQI telemetry and user household context.
 */
export function generateDeterministicCleanAirPlan(
  snapshot: Pick<AirQualitySnapshot, 'aqi' | 'category' | 'grapStage'>,
  profile: UserProfile
): CleanAirPlan {
  const { aqi, category } = snapshot;
  const isSevere = aqi >= AQI_THRESHOLDS.GRAP_STAGE_4_AQI || snapshot.grapStage === 4;
  const isVeryPoor = aqi >= AQI_THRESHOLDS.POOR_MAX + 1;
  const isPoor = aqi >= AQI_THRESHOLDS.MODERATE_MAX + 1;
  const isSoloCar =
    profile.primaryTransportMode === 'petrol_car' ||
    profile.primaryTransportMode === 'diesel_car';

  const tripImpact = calculateTripImpact(profile.commuteDistanceKm, profile.primaryTransportMode, aqi);
  const actions: CleanAirAction[] = [buildCommuteAction(aqi, profile, tripImpact.recommendedOption)];

  const exerciseAction = buildExerciseAction(aqi);
  if (exerciseAction) actions.push(exerciseAction);

  if (profile.hasChildren || profile.hasElderly || profile.hasAsthmaOrRespiratoryCondition) {
    actions.push(buildVulnerableAction(isSevere));
  }

  actions.push({
    id: 'indoor-air',
    category: 'indoor_environment',
    title: isSevere
      ? 'Emergency Indoor Sealing & HEPA Operation'
      : 'Targeted Indoor Ventilation & Kitchen Source Control',
    priority: isSevere ? 'critical' : 'medium',
    timeSlot: '12:00 - 14:00 (Ventilation Window)',
    recommendedAction: isSevere
      ? 'Do NOT open windows. Wet-mop floors with damp cloth (do not dry broom, which kicks up settled PM10). Run kitchen exhaust hood on max during cooking.'
      : 'Perform brief 10-15 minute cross-ventilation only around 1:30 PM if outdoor PM2.5 dips, then seal and recirculate.',
    alternativeToAvoid: 'Burning incense (agarbatti), mosquito coils, or dry sweeping',
    scientificReasoning:
      'Burning one mosquito coil emits particulate matter equivalent to approximately 75-100 cigarettes. Dry sweeping resuspends PM10 coarse dust back into breathing zones for up to 6 hours.',
  });

  if (isPoor) {
    actions.push({
      id: 'mask-guidance',
      category: 'personal_protection',
      title: 'Wear Certified N95 / FFP2 Mask Outdoors',
      priority: isSevere ? 'critical' : 'high',
      timeSlot: 'Whenever Stepping Outside',
      recommendedAction:
        'Fit an N95 or FFP2 respirator with tight nasal pinch clip. Simple cloth or surgical masks filter less than 20% of sub-micron PM2.5.',
      alternativeToAvoid: 'Single-layer cloth masks or loose handkerchiefs',
      scientificReasoning:
        'Cloth bandanas leak unfiltered air through peripheral gaps. Certified N95 electrostatically charged meltblown media captures over 95% of 0.3 micron aerosols when properly sealed.',
    });
  }

  const timeline = buildDailyTimeline({
    aqi,
    category,
    isPoorOrWorse: isPoor,
    isSevere,
    isSoloCar,
    profile,
    recommendedTrip: tripImpact.recommendedOption,
  });

  return {
    generatedAt: new Date().toISOString(),
    aqiAtGeneration: aqi,
    aqiCategory: category,
    headlineSummary: resolveHeadlineSummary(aqi, category, isSevere, isVeryPoor),
    actions,
    timeline,
    severeModeActive: isSevere,
  };
}
