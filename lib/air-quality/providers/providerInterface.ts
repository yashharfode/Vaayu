import { AirQualitySnapshot, MonitoringStation } from '@/types/airQuality';

export interface AirQualityProvider {
  name: string;
  getLiveAirQuality(lat: number, lon: number): Promise<AirQualitySnapshot>;
  getCityAirQuality(cityName: string, locality?: string): Promise<AirQualitySnapshot>;
  getNearbyStations(lat: number, lon: number): Promise<MonitoringStation[]>;
  searchLocations(query: string): Promise<{ name: string; city: string; state: string; lat: number; lon: number }[]>;
}
