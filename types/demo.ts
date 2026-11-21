import { AirQualitySnapshot } from './airQuality';
import { UserProfile } from './userProfile';

export interface DemoScenario {
  id: string;
  name: string;
  description: string;
  category: 'aqi_levels' | 'edge_cases' | 'user_personas';
  airQualitySnapshot: AirQualitySnapshot;
  profileOverride?: Partial<UserProfile>;
  isApiErrorSimulation?: boolean;
  missingPollutants?: string[];
}
