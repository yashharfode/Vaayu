import { z } from 'zod';

export const LocationSearchQuerySchema = z.object({
  q: z.string().min(1, 'Query must not be empty').max(100, 'Query too long').trim(),
});

export const AirQualityQuerySchema = z.object({
  city: z.string().min(1).max(100).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
  provider: z.enum(['cpcb', 'openaq', 'demo']).optional(),
  scenarioId: z.string().optional(),
});

export const ImpactCalculateSchema = z.object({
  distanceKm: z.number().min(0.1).max(200),
  baselineMode: z.enum([
    'petrol_car',
    'diesel_car',
    'petrol_bike',
    'metro',
    'bus',
    'ev_scooter',
    'ev_car',
    'walking_cycling',
  ]),
  currentAQI: z.number().min(0).max(1000).optional().default(300),
});

export const UserProfileSchema = z.object({
  city: z.string().min(1).max(100),
  locality: z.string().max(100).optional(),
  ageGroup: z.enum(['child', 'young_adult', 'adult', 'senior']),
  householdSize: z.number().int().min(1).max(20),
  hasChildren: z.boolean(),
  hasElderly: z.boolean(),
  hasAsthmaOrRespiratoryCondition: z.boolean(),
  isDailyCommuter: z.boolean(),
  occupation: z.enum(['student', 'office_worker', 'outdoor_worker', 'homemaker', 'senior_retired', 'other']),
  primaryTransportMode: z.enum([
    'petrol_car',
    'diesel_car',
    'petrol_bike',
    'metro',
    'bus',
    'ev_scooter',
    'ev_car',
    'walking_cycling',
  ]),
  commuteDistanceKm: z.number().min(0).max(200),
  commuteDurationMins: z.number().min(0).max(300),
  outdoorExercise: z.enum(['early_morning', 'evening', 'indoor_gym', 'none']),
  hasAirPurifier: z.boolean(),
  hasIndoorSensor: z.boolean(),
  homeType: z.enum(['apartment', 'independent_house', 'dense_settlement']),
  priorityPreference: z.enum(['lowest_emissions', 'lowest_cost', 'fastest', 'balanced']),
});

export const AssistantQuerySchema = z.object({
  userMessage: z.string().min(1).max(1000),
  context: z.object({
    city: z.string().default('Delhi'),
    aqi: z.number().min(0).max(1000).default(300),
    category: z.string().default('Poor'),
    dominantPollutant: z.string().default('pm25'),
    userProfile: z.object({
      occupation: z.string().default('office_worker'),
      primaryTransportMode: z.string().default('petrol_car'),
      commuteDistanceKm: z.number().default(12),
      hasChildren: z.boolean().default(false),
      hasElderly: z.boolean().default(false),
      hasAirPurifier: z.boolean().default(true),
      outdoorExercise: z.string().default('early_morning'),
    }),
  }),
});

export const AssistantStructuredOutputSchema = z.object({
  summary: z.string(),
  directRecommendation: z.string(),
  whyItMatters: z.string(),
  sustainableAlternative: z.string(),
  quantifiedImpactGrounded: z.object({
    co2DifferenceKg: z.number().optional(),
    costDifferenceINR: z.number().optional(),
    travelTimeDifferenceMins: z.number().optional(),
    exposureBenefit: z.string().optional(),
  }),
  recommendedActions: z.array(
    z.object({
      title: z.string(),
      reason: z.string(),
      priority: z.enum(['high', 'medium', 'low']),
    })
  ),
  officialGuidanceDisclaimer: z.string(),
});
