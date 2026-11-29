import { MonitoringStation, PollutantType } from '@/types/airQuality';

export interface CityStationDataset {
  city: string;
  state: string;
  station: MonitoringStation;
  pollutantConcentrations: Record<PollutantType, number>;
  confidence: 'High' | 'Medium' | 'Low';
  grapStage?: 0 | 1 | 2 | 3 | 4;
}

/**
 * Curated Indian CPCB / State PCB CAAQMS reference station dataset.
 */
export const INDIAN_STATIONS_DATASET: Record<string, CityStationDataset> = {
  delhi: {
    city: 'Delhi',
    state: 'Delhi',
    station: {
      id: 'del-cpcb-01',
      name: 'Anand Vihar CAAQMS Station',
      city: 'Delhi',
      state: 'Delhi',
      latitude: 28.6508,
      longitude: 77.3152,
      distanceKm: 2.1,
      isNearestStation: true,
    },
    pollutantConcentrations: { pm25: 285.4, pm10: 415.8, no2: 88.5, so2: 24.2, co: 3.2, o3: 42.0 },
    confidence: 'High',
    grapStage: 4,
  },
  mumbai: {
    city: 'Mumbai',
    state: 'Maharashtra',
    station: {
      id: 'mum-mpcb-03',
      name: 'Bandra Kurla Complex (BKC) CAAQMS',
      city: 'Mumbai',
      state: 'Maharashtra',
      latitude: 19.0657,
      longitude: 72.8687,
      distanceKm: 1.8,
      isNearestStation: true,
    },
    pollutantConcentrations: { pm25: 112.0, pm10: 198.4, no2: 64.0, so2: 18.5, co: 1.6, o3: 38.0 },
    confidence: 'High',
    grapStage: 0,
  },
  bengaluru: {
    city: 'Bengaluru',
    state: 'Karnataka',
    station: {
      id: 'blr-kspcb-02',
      name: 'Central Silk Board Junction CAAQMS',
      city: 'Bengaluru',
      state: 'Karnataka',
      latitude: 12.9176,
      longitude: 77.6238,
      distanceKm: 3.4,
      isNearestStation: true,
    },
    pollutantConcentrations: { pm25: 48.0, pm10: 82.0, no2: 32.5, so2: 12.0, co: 1.1, o3: 35.0 },
    confidence: 'High',
    grapStage: 0,
  },
  kolkata: {
    city: 'Kolkata',
    state: 'West Bengal',
    station: {
      id: 'kol-wbpcb-01',
      name: 'Victoria Memorial CAAQMS',
      city: 'Kolkata',
      state: 'West Bengal',
      latitude: 22.5448,
      longitude: 88.3426,
      distanceKm: 1.2,
      isNearestStation: true,
    },
    pollutantConcentrations: { pm25: 174.0, pm10: 248.0, no2: 58.2, so2: 21.0, co: 2.4, o3: 40.0 },
    confidence: 'High',
    grapStage: 0,
  },
  lucknow: {
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    station: {
      id: 'lko-uppcb-01',
      name: 'Lalbagh Municipal CAAQMS',
      city: 'Lucknow',
      state: 'Uttar Pradesh',
      latitude: 26.8467,
      longitude: 80.9462,
      distanceKm: 2.8,
      isNearestStation: true,
    },
    pollutantConcentrations: { pm25: 230.0, pm10: 340.0, no2: 72.0, so2: 22.0, co: 2.8, o3: 44.0 },
    confidence: 'High',
    grapStage: 0,
  },
  pune: {
    city: 'Pune',
    state: 'Maharashtra',
    station: {
      id: 'pun-mpcb-01',
      name: 'Shivajinagar CAAQMS',
      city: 'Pune',
      state: 'Maharashtra',
      latitude: 18.5308,
      longitude: 73.8475,
      distanceKm: 2.0,
      isNearestStation: true,
    },
    pollutantConcentrations: { pm25: 72.0, pm10: 128.0, no2: 45.0, so2: 14.0, co: 1.4, o3: 31.0 },
    confidence: 'High',
    grapStage: 0,
  },
  chennai: {
    city: 'Chennai',
    state: 'Tamil Nadu',
    station: {
      id: 'chn-tnpcb-01',
      name: 'Alandur CAAQMS',
      city: 'Chennai',
      state: 'Tamil Nadu',
      latitude: 13.0034,
      longitude: 80.2015,
      distanceKm: 4.1,
      isNearestStation: true,
    },
    pollutantConcentrations: { pm25: 38.0, pm10: 64.0, no2: 24.0, so2: 9.0, co: 0.9, o3: 28.0 },
    confidence: 'High',
    grapStage: 0,
  },
  hyderabad: {
    city: 'Hyderabad',
    state: 'Telangana',
    station: {
      id: 'hyd-tspcb-01',
      name: 'Sanathnagar CAAQMS',
      city: 'Hyderabad',
      state: 'Telangana',
      latitude: 17.4563,
      longitude: 78.4439,
      distanceKm: 2.5,
      isNearestStation: true,
    },
    pollutantConcentrations: { pm25: 64.0, pm10: 110.0, no2: 38.0, so2: 11.0, co: 1.2, o3: 32.0 },
    confidence: 'High',
    grapStage: 0,
  },
};
