import { DayPlanSlot } from '@/types/recommendation';
import { UserProfile } from '@/types/userProfile';
import { ModeComparison } from '@/types/impact';

export interface TimelineBuildContext {
  aqi: number;
  category: string;
  isPoorOrWorse: boolean;
  isSevere: boolean;
  isSoloCar: boolean;
  profile: UserProfile;
  recommendedTrip: ModeComparison;
}

function resolveMorningCommuteChoice(isSevere: boolean, isSoloCar: boolean): string {
  if (isSevere) return 'Delhi Metro with N95 mask / Work from home';
  if (isSoloCar) return 'Public Metro / Carpool';
  return 'Standard clean transit';
}

/**
 * Generates the 24-hour diurnal clean-air schedule adapted to winter smog
 * temperature inversion cycles, transit options, and bedroom filtration.
 */
export function buildDailyTimeline(ctx: TimelineBuildContext): DayPlanSlot[] {
  const { aqi, category, isPoorOrWorse, isSevere, isSoloCar, profile, recommendedTrip } = ctx;

  const morningCommuteChoice = resolveMorningCommuteChoice(isSevere, isSoloCar);
  const nightIndoorChoice = profile.hasAirPurifier
    ? 'Run HEPA purifier on quiet night mode in closed bedroom'
    : 'Keep doors closed, wet mop floor';

  return [
    {
      time: '06:00 AM',
      title: 'Morning Routine & Fitness',
      activityType: 'workout',
      recommendedChoice: isPoorOrWorse ? 'Indoor yoga / core workout' : 'Outdoor walk / jog',
      whyItMatters: isPoorOrWorse
        ? 'Peak winter smog inversion occurs at dawn'
        : 'Air quality is clear for cardio',
      aqiContext: `Current AQI: ${aqi} (${category})`,
      status: isPoorOrWorse ? 'avoid' : 'recommended',
      iconName: 'Dumbbell',
    },
    {
      time: '08:30 AM',
      title: 'Morning Transit / Commute',
      activityType: 'commute',
      recommendedChoice: morningCommuteChoice,
      whyItMatters: `Saves ~${recommendedTrip.co2AvoidedKg} kg CO₂ and ₹${recommendedTrip.monetarySavingsINR}`,
      aqiContext: 'Roadside PM2.5 is elevated by peak vehicular exhaust',
      status: isSevere ? 'caution' : 'recommended',
      iconName: 'Train',
    },
    {
      time: '01:30 PM',
      title: 'Midday Ventilation Assessment',
      activityType: 'ventilation',
      recommendedChoice: isSevere
        ? 'Keep windows sealed shut'
        : 'Brief 15-min air exchange if outdoor sun is bright',
      whyItMatters: 'Thermal mixing peaks in the early afternoon, reducing ground PM2.5 to daily minimum',
      aqiContext: isSevere
        ? 'Outdoor smog remains hazardous throughout'
        : 'Best diurnal opportunity for fresh air exchange',
      status: isSevere ? 'avoid' : 'recommended',
      iconName: 'Wind',
    },
    {
      time: '06:30 PM',
      title: 'Evening Return Commute',
      activityType: 'commute',
      recommendedChoice: 'Enclosed metro or bus; avoid open-air waiting at traffic choke points',
      whyItMatters:
        'Evening rush-hour combined with falling ambient temperatures compresses exhaust layer',
      aqiContext: 'Evening temperature inversion beginning',
      status: 'caution',
      iconName: 'Car',
    },
    {
      time: '09:30 PM',
      title: 'Night Indoor Air Preparation',
      activityType: 'indoor',
      recommendedChoice: nightIndoorChoice,
      whyItMatters:
        '8 hours of continuous sleep exposure to high PM2.5 triggers nighttime systemic inflammation and airway constriction',
      aqiContext: 'Outdoor AQI typically spikes after 10 PM',
      status: 'recommended',
      iconName: 'Moon',
    },
  ];
}
