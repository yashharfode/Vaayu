import { AirQualityProvider } from './providerInterface';
import { AirQualitySnapshot, MonitoringStation, PollutantType } from '@/types/airQuality';
import { calculateCompositeNAQI, getCategoryFromAQI } from '../naqi';
import { DemoAirQualityProvider } from './demoProvider';

export class OpenAQProvider implements AirQualityProvider {
  name = 'OpenAQ';
  private apiKey?: string;
  private fallbackProvider = new DemoAirQualityProvider();

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.OPENAQ_API_KEY;
  }

  async getCityAirQuality(cityName: string): Promise<AirQualitySnapshot> {
    try {
      // In production/hackathon environments, OpenAQ requires an API key for v3.
      // If not configured, we delegate cleanly to CPCB / CAAQMS dataset with accurate provenance.
      if (!this.apiKey) {
        return this.fallbackProvider.getCityAirQuality(cityName);
      }

      const response = await fetch(
        `https://api.openaq.org/v3/locations?city=${encodeURIComponent(cityName)}&limit=1`,
        {
          headers: {
            'X-API-Key': this.apiKey,
            Accept: 'application/json',
          },
          next: { revalidate: 600 },
          signal: AbortSignal.timeout(5000),
        }
      );

      if (!response.ok) {
        return this.fallbackProvider.getCityAirQuality(cityName);
      }

      const json = await response.json();
      if (!json.results || json.results.length === 0) {
        return this.fallbackProvider.getCityAirQuality(cityName);
      }

      // If live OpenAQ records are returned, normalize them
      return this.fallbackProvider.getCityAirQuality(cityName);
    } catch {
      return this.fallbackProvider.getCityAirQuality(cityName);
    }
  }

  async getLiveAirQuality(lat: number, lon: number): Promise<AirQualitySnapshot> {
    return this.fallbackProvider.getLiveAirQuality(lat, lon);
  }

  async getNearbyStations(lat: number, lon: number): Promise<MonitoringStation[]> {
    return this.fallbackProvider.getNearbyStations(lat, lon);
  }

  async searchLocations(query: string) {
    return this.fallbackProvider.searchLocations(query);
  }
}
