import { AirQualitySnapshot } from '@/types/airQuality';
import { CleanAirAction, CleanAirPlan, DayPlanSlot } from '@/types/recommendation';
import { UserProfile } from '@/types/userProfile';
import { calculateTripImpact } from '../impact/calculator';

export function generateDeterministicCleanAirPlan(
  snapshot: AirQualitySnapshot,
  profile: UserProfile
): CleanAirPlan {
  const { aqi, category } = snapshot;
  const isSevere = aqi >= 400 || snapshot.grapStage === 4;
  const isVeryPoor = aqi >= 301;
  const isPoor = aqi >= 201;

  const actions: CleanAirAction[] = [];
  const timeline: DayPlanSlot[] = [];

  // 1. Commute Recommendation
  const tripImpact = calculateTripImpact(profile.commuteDistanceKm, profile.primaryTransportMode, aqi);
  const isSoloCar = profile.primaryTransportMode === 'petrol_car' || profile.primaryTransportMode === 'diesel_car';
  const isOpenTwoWheeler = profile.primaryTransportMode === 'petrol_bike' || profile.primaryTransportMode === 'ev_scooter';

  if (isSevere) {
    actions.push({
      id: 'commute-severe',
      category: 'commute',
      title: 'Shift Commute: Enclosed Transit with N95 Mask Mandatory',
      priority: 'critical',
      timeSlot: '08:00 - 10:00 & 17:30 - 19:30',
      recommendedAction: isSoloCar
        ? `Switch from solo driving to Delhi Metro or work from home. If travel is unavoidable, take Metro to eliminate your ~${tripImpact.recommendedOption.co2AvoidedKg} kg CO₂ and avoid idling in street smog.`
        : 'Use Metro or Carpool. Do NOT use two-wheelers or open-window autorickshaws without an airtight N95/FFP2 respirator.',
      alternativeToAvoid: isOpenTwoWheeler ? 'Open motorcycle or scooter commute' : 'Solo driving in peak congestion',
      scientificReasoning:
        'During Severe smog episodes, ground-level PM2.5 and diesel exhaust concentrate at 0-2 meters above road surfaces. Direct inhalation on open vehicles increases alveolar PM2.5 deposition by over 400%.',
      estimatedImpact: {
        co2ReductionKg: tripImpact.recommendedOption.co2AvoidedKg,
        costSavingsINR: tripImpact.recommendedOption.monetarySavingsINR,
        exposureReductionPercent: 78,
      },
      officialGuidanceLink: 'https://cpcb.nic.in/grap-action-plan/',
    });
  } else if (isPoor || isVeryPoor) {
    actions.push({
      id: 'commute-poor',
      category: 'commute',
      title: 'Opt for Metro / Shared Transit over Solo Driving',
      priority: 'high',
      timeSlot: 'Morning Rush Hour',
      recommendedAction: `Choose Metro or public transit for your ${profile.commuteDistanceKm} km trip. You save an estimated ~${tripImpact.recommendedOption.co2AvoidedKg} kg of CO₂ and ₹${tripImpact.recommendedOption.monetarySavingsINR}.`,
      alternativeToAvoid: 'Solo ICE vehicle commute',
      scientificReasoning:
        'Urban traffic accounts for 28-35% of PM2.5 in Indian metro centers. Shifting to electrified transit immediately cuts personal emission contribution while offering filtered carriage air.',
      estimatedImpact: {
        co2ReductionKg: tripImpact.recommendedOption.co2AvoidedKg,
        costSavingsINR: tripImpact.recommendedOption.monetarySavingsINR,
        exposureReductionPercent: 60,
      },
    });
  } else {
    actions.push({
      id: 'commute-clean',
      category: 'commute',
      title: 'Maintain Low-Emission Commute Choice',
      priority: 'medium',
      timeSlot: 'Daily Commute',
      recommendedAction: 'Air quality is acceptable. Consider walking, cycling, or shared transit to keep background emissions minimal.',
      alternativeToAvoid: 'Unnecessary short solo car trips',
      scientificReasoning: 'Preventative transit habits preserve baseline clean air and prevent early-winter smog spikes.',
      estimatedImpact: {
        co2ReductionKg: tripImpact.recommendedOption.co2AvoidedKg,
        costSavingsINR: tripImpact.recommendedOption.monetarySavingsINR,
      },
    });
  }

  // 2. Outdoor Exercise & Activity
  if (isSevere || isVeryPoor) {
    actions.push({
      id: 'exercise-indoor',
      category: 'outdoor_activity',
      title: 'Relocate Exercise Indoors — Suspend Outdoor Cardio',
      priority: 'critical',
      timeSlot: '06:00 - 08:30',
      recommendedAction: 'Move running, jogging, and yoga inside a closed room with an air purifier running on high.',
      alternativeToAvoid: 'Early morning outdoor jogging, cycling, or intense sports',
      scientificReasoning:
        'During winter temperature inversions, cold ground air traps pollutants closest to the surface between 5 AM and 8 AM. Deep mouth breathing during cardio bypasses nasal filtration, delivering fine toxic particles deep into the pulmonary bronchi.',
      estimatedImpact: {
        exposureReductionPercent: 85,
      },
    });
  } else if (isPoor) {
    actions.push({
      id: 'exercise-reschedule',
      category: 'outdoor_activity',
      title: 'Reschedule Outdoor Cardio to Afternoon Window',
      priority: 'medium',
      timeSlot: '13:00 - 15:30',
      recommendedAction: 'If exercising outdoors, shift to early afternoon when solar heating lifts the atmospheric boundary layer, diluting ground PM2.5.',
      alternativeToAvoid: 'Dawn or dusk outdoor runs',
      scientificReasoning: 'Solar radiation creates thermal turbulence between 1 PM and 3:30 PM, lowering ground-level particle concentrations by 30-45%.',
    });
  }

  // 3. Vulnerable Members Protection (Children / Elderly)
  if (profile.hasChildren || profile.hasElderly || profile.hasAsthmaOrRespiratoryCondition) {
    actions.push({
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
      estimatedImpact: {
        exposureReductionPercent: 90,
      },
    });
  }

  // 4. Indoor Air Quality & Ventilation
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

  // 5. Personal Protection
  if (isPoor || isVeryPoor || isSevere) {
    actions.push({
      id: 'mask-guidance',
      category: 'personal_protection',
      title: 'Wear Certified N95 / FFP2 Mask Outdoors',
      priority: isSevere ? 'critical' : 'high',
      timeSlot: 'Whenever Stepping Outside',
      recommendedAction: 'Fit an N95 or FFP2 respirator with tight nasal pinch clip. Simple cloth or surgical masks filter less than 20% of sub-micron PM2.5.',
      alternativeToAvoid: 'Single-layer cloth masks or loose handkerchiefs',
      scientificReasoning:
        'Cloth bandanas leak unfiltered air through peripheral gaps. Certified N95 electrostatically charged meltblown media captures over 95% of 0.3 micron aerosols when properly sealed.',
    });
  }

  // Build 24-Hour Timeline
  timeline.push(
    {
      time: '06:00 AM',
      title: 'Morning Routine & Fitness',
      activityType: 'workout',
      recommendedChoice: isPoor || isVeryPoor || isSevere ? 'Indoor yoga / core workout' : 'Outdoor walk / jog',
      whyItMatters: isPoor || isVeryPoor || isSevere ? 'Peak winter smog inversion occurs at dawn' : 'Air quality is clear for cardio',
      aqiContext: `Current AQI: ${aqi} (${category})`,
      status: isPoor || isVeryPoor || isSevere ? 'avoid' : 'recommended',
      iconName: 'Dumbbell',
    },
    {
      time: '08:30 AM',
      title: 'Morning Transit / Commute',
      activityType: 'commute',
      recommendedChoice: isSevere
        ? 'Delhi Metro with N95 mask / Work from home'
        : isSoloCar
        ? 'Public Metro / Carpool'
        : 'Standard clean transit',
      whyItMatters: `Saves ~${tripImpact.recommendedOption.co2AvoidedKg} kg CO₂ and ₹${tripImpact.recommendedOption.monetarySavingsINR}`,
      aqiContext: `Roadside PM2.5 is elevated by peak vehicular exhaust`,
      status: isSevere ? 'caution' : 'recommended',
      iconName: 'Train',
    },
    {
      time: '01:30 PM',
      title: 'Midday Ventilation Assessment',
      activityType: 'ventilation',
      recommendedChoice: isSevere ? 'Keep windows sealed shut' : 'Brief 15-min air exchange if outdoor sun is bright',
      whyItMatters: 'Thermal mixing peaks in the early afternoon, reducing ground PM2.5 to daily minimum',
      aqiContext: isSevere ? 'Outdoor smog remains hazardous throughout' : 'Best diurnal opportunity for fresh air exchange',
      status: isSevere ? 'avoid' : 'recommended',
      iconName: 'Wind',
    },
    {
      time: '06:30 PM',
      title: 'Evening Return Commute',
      activityType: 'commute',
      recommendedChoice: 'Enclosed metro or bus; avoid open-air waiting at traffic choke points',
      whyItMatters: 'Evening rush-hour combined with falling ambient temperatures compresses exhaust layer',
      aqiContext: `Evening temperature inversion beginning`,
      status: 'caution',
      iconName: 'Car',
    },
    {
      time: '09:30 PM',
      title: 'Night Indoor Air Preparation',
      activityType: 'indoor',
      recommendedChoice: profile.hasAirPurifier ? 'Run HEPA purifier on quiet night mode in closed bedroom' : 'Keep doors closed, wet mop floor',
      whyItMatters: '8 hours of continuous sleep exposure to high PM2.5 triggers nighttime systemic inflammation and airway constriction',
      aqiContext: 'Outdoor AQI typically spikes after 10 PM',
      status: 'recommended',
      iconName: 'Moon',
    }
  );

  const headline = isSevere
    ? `EMERGENCY ALERT: Severe air quality (${aqi} AQI). Enforce high-efficiency indoor protection and switch off personal vehicular emissions.`
    : isVeryPoor
    ? `Very Poor Air Quality (${aqi} AQI). Reduce outdoor exposure and adopt low-emission shared transit today.`
    : `Air Quality is ${category} (${aqi} AQI). Follow tailored clean-air routines to protect health and minimize emissions.`;

  return {
    generatedAt: new Date().toISOString(),
    aqiAtGeneration: aqi,
    aqiCategory: category,
    headlineSummary: headline,
    actions,
    timeline,
    severeModeActive: isSevere,
  };
}
