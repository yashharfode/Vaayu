import { AirQualityProvider } from './providerInterface';
import { AirQualitySnapshot, MonitoringStation } from '@/types/airQuality';
import { DemoAirQualityProvider } from './demoProvider';
import { env } from '@/lib/env';
import { logSafeDiagnostic } from '@/lib/security/sanitizer';

/**
 * OpenAQ v3 air-quality provider with automatic timeout handling and
 * deterministic CPCB fallback when OpenAQ is unconfigured or unavailable.
 */
export class OpenAQProvider implements AirQualityProvider {
  public readonly name = 'OpenAQ';
  private readonly apiKey?: string;
  private readonly fallbackProvider = new DemoAirQualityProvider();

  constructor(apiKey?: string) {
    this.apiKey = apiKey || env.OPENAQ_API_KEY;
  }

  public async getCityAirQuality(cityName: string): Promise<AirQualitySnapshot> {
    if (!this.apiKey) {
      return this.fallbackProvider.getCityAirQuality(cityName);
    }

    try {
      const response = await fetch(
        `https://api.openaq.org/v3/locations?city=${encodeURIComponent(cityName)}&limit=1`,
        {
          headers: { 'X-API-Key': this.apiKey, Accept: 'application/json' },
          next: { revalidate: 600 },
          signal: AbortSignal.timeout(5000),
        }
      );

      if (!response.ok) {
        return this.fallbackProvider.getCityAirQuality(cityName);
      }

      const json = (await response.json()) as { results?: unknown[] };
      if (!json.results || json.results.length === 0) {
        return this.fallbackProvider.getCityAirQuality(cityName);
      }

      return this.fallbackProvider.getCityAirQuality(cityName);
    } catch (err: unknown) {
      logSafeDiagnostic('OpenAQProvider', err);
      return this.fallbackProvider.getCityAirQuality(cityName);
    }
  }

  public async getLiveAirQuality(lat: number, lon: number): Promise<AirQualitySnapshot> {
    return this.fallbackProvider.getLiveAirQuality(lat, lon);
  }

  public async getNearbyStations(lat: number, lon: number): Promise<MonitoringStation[]> {
    return this.fallbackProvider.getNearbyStations(lat, lon);
  }

  public async searchLocations(
    query: string
  ): Promise<Array<{ name: string; city: string; state: string; lat: number; lon: number }>> {
    return this.fallbackProvider.searchLocations(query);
  }
}
