export type PollutantType = 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3';

export type AQICategory = 
  | 'Good'          // 0 - 50
  | 'Satisfactory'  // 51 - 100
  | 'Moderate'      // 101 - 200
  | 'Poor'          // 201 - 300
  | 'Very Poor'     // 301 - 400
  | 'Severe';       // 401 - 500+

export interface PollutantMeasurement {
  code: PollutantType;
  name: string;
  unit: string; // e.g. "µg/m³" or "mg/m³"
  value: number;
  subIndex: number;
  indianStandardLimit: number; // 24hr standard
  whoGuidelineLimit: number; // WHO 24hr guideline
}

export interface MonitoringStation {
  id: string;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  distanceKm?: number;
  isNearestStation?: boolean;
}

export interface AirQualitySnapshot {
  aqi: number;
  category: AQICategory;
  categoryColor: string; // semantic token / hex
  categoryDescription: string;
  healthImplications: string;
  cautionaryStatement: string;
  dominantPollutant: PollutantType;
  pollutants: Record<PollutantType, PollutantMeasurement>;
  station: MonitoringStation;
  timestamp: string; // ISO string
  dataSource: 'CPCB' | 'OpenAQ' | 'Demo Scenario' | 'Simulated CAAQMS';
  freshnessSeconds: number;
  isStale: boolean;
  confidence: 'High' | 'Medium' | 'Low';
  grapStage?: 0 | 1 | 2 | 3 | 4; // Graded Response Action Plan (Delhi-NCR)
}

export interface AirQualityHistoryPoint {
  time: string; // e.g. "06:00", "09:00"
  aqi: number;
  pm25: number;
}
