import { CleanAirAction } from '@/types/recommendation';
import { UserProfile } from '@/types/userProfile';
import { ModeComparison } from '@/types/impact';
import { AQI_THRESHOLDS } from '@/constants/airQualityPhysics';

/**
 * Builds the primary commute recommendation action based on current AQI severity
 * and the user's baseline transportation mode.
 */
export function buildCommuteAction(
  aqi: number,
  profile: UserProfile,
  recommendedTrip: ModeComparison
): CleanAirAction {
  const isSevere = aqi >= AQI_THRESHOLDS.GRAP_STAGE_4_AQI;
  const isPoor = aqi >= AQI_THRESHOLDS.MODERATE_MAX + 1;
  const isSoloCar =
    profile.primaryTransportMode === 'petrol_car' ||
    profile.primaryTransportMode === 'diesel_car';
  const isOpenTwoWheeler =
    profile.primaryTransportMode === 'petrol_bike' ||
    profile.primaryTransportMode === 'ev_scooter';

  if (isSevere) {
    return {
      id: 'commute-severe',
      category: 'commute',
      title: 'Shift Commute: Enclosed Transit with N95 Mask Mandatory',
      priority: 'critical',
      timeSlot: '08:00 - 10:00 & 17:30 - 19:30',
      recommendedAction: isSoloCar
        ? `Switch from solo driving to Delhi Metro or work from home. If travel is unavoidable, take Metro to eliminate your ~${recommendedTrip.co2AvoidedKg} kg CO₂ and avoid idling in street smog.`
        : 'Use Metro or Carpool. Do NOT use two-wheelers or open-window autorickshaws without an airtight N95/FFP2 respirator.',
      alternativeToAvoid: isOpenTwoWheeler
        ? 'Open motorcycle or scooter commute'
        : 'Solo driving in peak congestion',
      scientificReasoning:
        'During Severe smog episodes, ground-level PM2.5 and diesel exhaust concentrate at 0-2 meters above road surfaces. Direct inhalation on open vehicles increases alveolar PM2.5 deposition by over 400%.',
      estimatedImpact: {
        co2ReductionKg: recommendedTrip.co2AvoidedKg,
        costSavingsINR: recommendedTrip.monetarySavingsINR,
        exposureReductionPercent: 78,
      },
      officialGuidanceLink: 'https://cpcb.nic.in/grap-action-plan/',
    };
  }

  if (isPoor) {
    return {
      id: 'commute-poor',
      category: 'commute',
      title: 'Opt for Metro / Shared Transit over Solo Driving',
      priority: 'high',
      timeSlot: 'Morning Rush Hour',
      recommendedAction: `Choose Metro or public transit for your ${profile.commuteDistanceKm} km trip. You save an estimated ~${recommendedTrip.co2AvoidedKg} kg of CO₂ and ₹${recommendedTrip.monetarySavingsINR}.`,
      alternativeToAvoid: 'Solo ICE vehicle commute',
      scientificReasoning:
        'Urban traffic accounts for 28-35% of PM2.5 in Indian metro centers. Shifting to electrified transit immediately cuts personal emission contribution while offering filtered carriage air.',
      estimatedImpact: {
        co2ReductionKg: recommendedTrip.co2AvoidedKg,
        costSavingsINR: recommendedTrip.monetarySavingsINR,
        exposureReductionPercent: 60,
      },
    };
  }

  return {
    id: 'commute-clean',
    category: 'commute',
    title: 'Maintain Low-Emission Commute Choice',
    priority: 'medium',
    timeSlot: 'Daily Commute',
    recommendedAction:
      'Air quality is acceptable. Consider walking, cycling, or shared transit to keep background emissions minimal.',
    alternativeToAvoid: 'Unnecessary short solo car trips',
    scientificReasoning:
      'Preventative transit habits preserve baseline clean air and prevent early-winter smog spikes.',
    estimatedImpact: {
      co2ReductionKg: recommendedTrip.co2AvoidedKg,
      costSavingsINR: recommendedTrip.monetarySavingsINR,
    },
  };
}

/**
 * Builds outdoor exercise guidance calibrated to pollution breakpoints.
 */
export function buildExerciseAction(aqi: number): CleanAirAction | null {
  if (aqi >= AQI_THRESHOLDS.POOR_MAX + 1) {
    return {
      id: 'exercise-indoor',
      category: 'outdoor_activity',
      title: 'Relocate Exercise Indoors — Suspend Outdoor Cardio',
      priority: 'critical',
      timeSlot: '06:00 - 08:30',
      recommendedAction:
        'Move running, jogging, and yoga inside a closed room with an air purifier running on high.',
      alternativeToAvoid: 'Early morning outdoor jogging, cycling, or intense sports',
      scientificReasoning:
        'During winter temperature inversions, cold ground air traps pollutants closest to the surface between 5 AM and 8 AM. Deep mouth breathing during cardio bypasses nasal filtration, delivering fine toxic particles deep into the pulmonary bronchi.',
      estimatedImpact: { exposureReductionPercent: 85 },
    };
  }

  if (aqi >= AQI_THRESHOLDS.MODERATE_MAX + 1) {
    return {
      id: 'exercise-reschedule',
      category: 'outdoor_activity',
      title: 'Reschedule Outdoor Cardio to Afternoon Window',
      priority: 'medium',
      timeSlot: '13:00 - 15:30',
      recommendedAction:
        'If exercising outdoors, shift to early afternoon when solar heating lifts the atmospheric boundary layer, diluting ground PM2.5.',
      alternativeToAvoid: 'Dawn or dusk outdoor runs',
      scientificReasoning:
        'Solar radiation creates thermal turbulence between 1 PM and 3:30 PM, lowering ground-level particle concentrations by 30-45%.',
    };
  }

  return null;
}

/**
 * Builds targeted protective guidance for households with children, elderly, or asthma.
 */
export function buildVulnerableAction(isSevere: boolean): CleanAirAction {
  return {
    id: 'vulnerable-protection',
    category: 'children_and_elderly',
    title: 'Protect High-Risk Household Members',
    priority: isSevere ? 'critical' : 'high',
    timeSlot: 'Throughout the Day',
    recommendedAction: isSevere
      ? 'Keep children and elderly indoors. Ensure bedroom door and windows remain gasketed or closed with HEPA filtration active. Keep prescribed bronchodilators / inhalers readily accessible.'
      : 'Limit outdoor park or playtime for toddlers during peak traffic and morning fog hours.',
    alternativeToAvoid: 'Exposing children to roadside bus stops without protection',
    scientificReasoning:
      'Children breathe twice as fast as adults relative to body mass, absorbing more pollutants per kg of body weight. Elderly vascular elasticity is vulnerable to PM2.5 systemic inflammation.',
    estimatedImpact: { exposureReductionPercent: 90 },
  };
}
