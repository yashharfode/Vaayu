import { UserProfile } from '@/types/userProfile';

export type PersonaPresetId = 'family' | 'student' | 'office' | 'outdoor';

export interface PersonaPreset {
  id: PersonaPresetId;
  shortLabel: string;
  modalLabel: string;
  matches: (profile: UserProfile) => boolean;
  apply: (profile: UserProfile) => UserProfile;
}

/**
 * Shared household and commuter persona presets consumed by both the
 * dashboard quick-bar and the full profile customization dialog.
 */
export const PERSONA_PRESETS: ReadonlyArray<PersonaPreset> = [
  {
    id: 'family',
    shortLabel: 'Family',
    modalLabel: '👨‍👩‍👧‍👦 Family',
    matches: (p) =>
      p.occupation === 'homemaker' || (p.hasChildren && p.hasElderly && !p.hasAirPurifier),
    apply: (p) => ({
      ...p,
      occupation: 'homemaker',
      householdSize: 5,
      hasChildren: true,
      hasElderly: true,
      primaryTransportMode: 'bus',
      commuteDistanceKm: 6,
      outdoorExercise: 'none',
    }),
  },
  {
    id: 'student',
    shortLabel: 'Student Commuter',
    modalLabel: '🎓 Student',
    matches: (p) => p.occupation === 'student',
    apply: (p) => ({
      ...p,
      occupation: 'student',
      householdSize: 2,
      hasChildren: false,
      hasElderly: false,
      primaryTransportMode: 'petrol_car',
      commuteDistanceKm: 10,
      outdoorExercise: 'early_morning',
    }),
  },
  {
    id: 'office',
    shortLabel: 'Office',
    modalLabel: '💼 Office Commuter',
    matches: (p) => p.occupation === 'office_worker',
    apply: (p) => ({
      ...p,
      occupation: 'office_worker',
      householdSize: 4,
      hasChildren: true,
      hasElderly: true,
      primaryTransportMode: 'petrol_car',
      commuteDistanceKm: 12,
      outdoorExercise: 'early_morning',
    }),
  },
  {
    id: 'outdoor',
    shortLabel: 'Outdoor Worker',
    modalLabel: '🛵 Delivery Worker',
    matches: (p) => p.occupation === 'outdoor_worker',
    apply: (p) => ({
      ...p,
      occupation: 'outdoor_worker',
      householdSize: 3,
      hasChildren: true,
      hasElderly: false,
      primaryTransportMode: 'petrol_bike',
      commuteDistanceKm: 30,
      outdoorExercise: 'none',
    }),
  },
];
