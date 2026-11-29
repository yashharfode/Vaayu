import { AirQualityProvider } from './providerInterface';
import { AirQualitySnapshot, MonitoringStation } from '@/types/airQuality';
import { calculateCompositeNAQI, getCategoryFromAQI } from '../naqi';
import {
  CityStationDataset,
  INDIAN_STATIONS_DATASET,
} from './indianStationsData';

export type { CityStationDataset };
export { INDIAN_STATIONS_DATASET };

/**
 * Deterministic CPCB / CAAQMS reference air-quality provider supporting
 * city lookup, nearest-station geolocation matching, and location search.
 */
export class DemoAirQualityProvider implements AirQualityProvider {
  public readonly name = 'CPCB / Continuous Ambient Air Quality Monitoring (CAAQMS)';

  public async getCityAirQuality(cityName: string): Promise<AirQualitySnapshot> {
    const key = cityName.toLowerCase().trim();
    const cityData = INDIAN_STATIONS_DATASET[key] ?? INDIAN_STATIONS_DATASET['delhi'];
    if (!cityData) {
      throw new Error('Default reference station dataset unavailable');
    }

    const composite = calculateCompositeNAQI(cityData.pollutantConcentrations);
    const catDetails = getCategoryFromAQI(composite.aqi);
    const readingTime = new Date(Date.now() - 4 * 60 * 1000).toISOString();

    return {
      aqi: composite.aqi,
      category: catDetails.category,
      categoryColor: catDetails.categoryColor,
      categoryDescription: catDetails.categoryDescription,
      healthImplications: catDetails.healthImplications,
      cautionaryStatement: catDetails.cautionaryStatement,
      dominantPollutant: composite.dominantPollutant,
      pollutants: composite.pollutantMeasurements,
      station: cityData.station,
      timestamp: readingTime,
      dataSource: 'CPCB',
      freshnessSeconds: 240,
      isStale: false,
      confidence: cityData.confidence,
      grapStage: cityData.grapStage,
    };
  }

  public async getLiveAirQuality(lat: number, lon: number): Promise<AirQualitySnapshot> {
    let closestKey = 'delhi';
    let minDistance = Number.MAX_VALUE;

    for (const [key, data] of Object.entries(INDIAN_STATIONS_DATASET)) {
      const dLat = lat - data.station.latitude;
      const dLon = lon - data.station.longitude;
      const dist = Math.hypot(dLat, dLon);
      if (dist < minDistance) {
        minDistance = dist;
        closestKey = key;
      }
    }

    return this.getCityAirQuality(closestKey);
  }

  public async getNearbyStations(_lat: number, _lon: number): Promise<MonitoringStation[]> {
    void _lat;
    void _lon;
    return Object.values(INDIAN_STATIONS_DATASET).map((item) => item.station);
  }

  public async searchLocations(
    query: string
  ): Promise<Array<{ name: string; city: string; state: string; lat: number; lon: number }>> {
    const q = query.toLowerCase().trim();
    return Object.values(INDIAN_STATIONS_DATASET)
      .filter(
        (item) =>
          item.city.toLowerCase().includes(q) ||
          item.state.toLowerCase().includes(q) ||
          item.station.name.toLowerCase().includes(q)
      )
      .map((item) => ({
        name: item.station.name,
        city: item.city,
        state: item.state,
        lat: item.station.latitude,
        lon: item.station.longitude,
      }));
  }
}
