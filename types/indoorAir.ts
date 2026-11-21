import { HomeType } from './userProfile';

export interface IndoorRoomGuidance {
  room: 'living_room' | 'bedroom' | 'kitchen' | 'study_kids_room';
  title: string;
  purifierRecommendation: string;
  ventilationStatus: 'keep_sealed' | 'controlled_window_burst' | 'safe_to_ventilate';
  moppingAdvice: string;
  sourceControlWarning: string;
}

export interface IndoorAirAssessment {
  homeType: HomeType;
  hasPurifier: boolean;
  hasAC: boolean;
  hasKitchenExhaust: boolean;
  hasIndoorSensor: boolean;
  outdoorAQI: number;
  estimatedIndoorAQI: number; // calculated via infiltration coefficient (0.6 - 0.8 without purifier, 0.2 - 0.3 with HEPA)
  ventilationSafeWindow: {
    isSafeNow: boolean;
    recommendedTimeSlot: string;
    rationale: string;
  };
  roomGuidelines: IndoorRoomGuidance[];
  actionableHacks: {
    title: string;
    description: string;
    evidenceContext: string;
    type: 'seal' | 'filter' | 'ventilate' | 'clean' | 'source_control';
  }[];
  scientificMythBusters: {
    myth: string;
    fact: string;
    scientificCitation: string;
  }[];
}
