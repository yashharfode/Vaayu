export type AgeGroup = 'child' | 'young_adult' | 'adult' | 'senior';

export type OccupationType = 
  | 'student' 
  | 'office_worker' 
  | 'outdoor_worker' 
  | 'homemaker' 
  | 'senior_retired' 
  | 'other';

export type TransportMode = 
  | 'petrol_car'
  | 'diesel_car'
  | 'petrol_bike'
  | 'metro'
  | 'bus'
  | 'ev_scooter'
  | 'ev_car'
  | 'walking_cycling';

export type OutdoorExerciseHabit = 'early_morning' | 'evening' | 'indoor_gym' | 'none';

export type HomeType = 'apartment' | 'independent_house' | 'dense_settlement';

export interface UserProfile {
  id?: string;
  name?: string;
  city: string;
  locality?: string;
  ageGroup: AgeGroup;
  householdSize: number;
  hasChildren: boolean;
  hasElderly: boolean;
  hasAsthmaOrRespiratoryCondition: boolean;
  isDailyCommuter: boolean;
  occupation: OccupationType;
  primaryTransportMode: TransportMode;
  commuteDistanceKm: number;
  commuteDurationMins: number;
  outdoorExercise: OutdoorExerciseHabit;
  hasAirPurifier: boolean;
  hasIndoorSensor: boolean;
  homeType: HomeType;
  priorityPreference: 'lowest_emissions' | 'lowest_cost' | 'fastest' | 'balanced';
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  city: 'Delhi',
  locality: 'Anand Vihar',
  ageGroup: 'young_adult',
  householdSize: 4,
  hasChildren: true,
  hasElderly: true,
  hasAsthmaOrRespiratoryCondition: false,
  isDailyCommuter: true,
  occupation: 'office_worker',
  primaryTransportMode: 'petrol_car',
  commuteDistanceKm: 12,
  commuteDurationMins: 45,
  outdoorExercise: 'early_morning',
  hasAirPurifier: true,
  hasIndoorSensor: false,
  homeType: 'apartment',
  priorityPreference: 'balanced',
};
