/**
 * Single Source of Truth barrel exporting NAQI standards, transport emission factors,
 * and indoor infiltration physics constants.
 */
export type { NAQIBreakpoint } from './naqiStandards';
export {
  CPCB_NAQI_BREAKPOINTS,
  POLLUTANT_STANDARD_LIMITS,
  AQI_THRESHOLDS,
} from './naqiStandards';
export {
  TRANSPORT_EMISSION_FACTORS,
  TRIP_BOUNDS,
  INDOOR_INFILTRATION_CONSTANTS,
} from './transportAndIndoor';
