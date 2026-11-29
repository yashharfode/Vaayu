import { IndoorAirAssessment, IndoorRoomGuidance } from '@/types/indoorAir';
import { UserProfile } from '@/types/userProfile';
import { INDOOR_INFILTRATION_CONSTANTS } from '@/constants/airQualityPhysics';

/**
 * Evaluates indoor particulate infiltration and produces room-specific air quality
 * guidance, ventilation windows, and evidence-backed source-control actions.
 */
export function assessIndoorAir(
  outdoorAQI: number,
  profile: Pick<UserProfile, 'homeType' | 'hasAirPurifier' | 'hasIndoorSensor'> & {
    hasAC?: boolean;
    hasKitchenExhaust?: boolean;
  }
): IndoorAirAssessment {
  const safeOutdoorAQI = Number.isFinite(outdoorAQI) ? Math.max(0, outdoorAQI) : 0;
  const hasPurifier = profile.hasAirPurifier;
  const hasAC = profile.hasAC ?? true;
  const hasExhaust = profile.hasKitchenExhaust ?? true;

  const infiltrationCoeff = hasPurifier
    ? INDOOR_INFILTRATION_CONSTANTS.HEPA_INFILTRATION_COEFF
    : INDOOR_INFILTRATION_CONSTANTS.NATURAL_INFILTRATION_COEFF;

  const estimatedIndoorAQI = Math.max(
    INDOOR_INFILTRATION_CONSTANTS.MIN_INDOOR_AQI_FLOOR,
    Math.round(safeOutdoorAQI * infiltrationCoeff)
  );

  const isSevere = safeOutdoorAQI >= INDOOR_INFILTRATION_CONSTANTS.SEVERE_SEAL_OUTDOOR_MIN_AQI;
  const isSafeToVentilate =
    safeOutdoorAQI <= INDOOR_INFILTRATION_CONSTANTS.SAFE_VENTILATION_OUTDOOR_MAX_AQI;

  const roomGuidelines: IndoorRoomGuidance[] = [
    {
      room: 'bedroom',
      title: 'Master Bedroom',
      purifierRecommendation: hasPurifier
        ? 'Run HEPA purifier 30 mins before sleeping, then keep on low/night mode with door closed.'
        : 'Keep doors and windows firmly closed. Place a rolled damp towel along bottom door draft gap.',
      ventilationStatus: isSafeToVentilate ? 'controlled_window_burst' : 'keep_sealed',
      moppingAdvice:
        'Wipe flat surfaces with micro-fiber damp cloth. Avoid vacuuming without a HEPA exhaust filter.',
      sourceControlWarning: 'Zero synthetic air fresheners or scented candles while sleeping.',
    },
    {
      room: 'living_room',
      title: 'Living & Dining Area',
      purifierRecommendation: hasPurifier
        ? 'Position purifier in central area away from curtains or walls to optimize clean air delivery rate (CADR).'
        : 'Limit external front-door opening frequency. Maintain weatherstripping on balcony doors.',
      ventilationStatus: isSevere
        ? 'keep_sealed'
        : isSafeToVentilate
        ? 'controlled_window_burst'
        : 'keep_sealed',
      moppingAdvice:
        'Damp-mop floors twice daily. Strictly avoid dry broom sweeping which suspends PM10 dust for hours.',
      sourceControlWarning: 'Do NOT burn incense sticks (agarbatti) or dhoop during pollution season.',
    },
    {
      room: 'kitchen',
      title: 'Kitchen & Cooking Zone',
      purifierRecommendation:
        'Keep kitchen door closed to separate cooking aerosol fumes from bedrooms.',
      ventilationStatus: 'controlled_window_burst',
      moppingAdvice: 'Clean grease residues immediately to prevent VOC off-gassing.',
      sourceControlWarning:
        'Always turn on exhaust chimney BEFORE heating oil for tadka or deep frying. Frying creates severe ultra-fine particle spikes.',
    },
    {
      room: 'study_kids_room',
      title: 'Kids & Study Room',
      purifierRecommendation: hasPurifier
        ? 'Priority zone: Maintain under 35 µg/m³ PM2.5. Child lungs are developing and absorb higher particle doses.'
        : 'Seal windows with weather-stripping foam tape. Keep children away from exterior balconies during rush hours.',
      ventilationStatus: 'keep_sealed',
      moppingAdvice:
        'Wet wipe desks and bookshelves daily to reduce lead and particulate contact.',
      sourceControlWarning:
        'Avoid mosquito coils indoors; one coil emits PM2.5 equivalent to 75-100 cigarettes.',
    },
  ];

  const actionableHacks = [
    {
      title: 'Damp-Towel Door Draft Sealing',
      description:
        'Place a rolled damp cotton towel or silicon weatherstrip at the bottom gap of main exterior doors and balcony sliders. Cuts outdoor smog infiltration by up to 35%.',
      evidenceContext:
        'Evaluated by building physics research: ground gaps account for substantial convective drafts.',
      type: 'seal' as const,
    },
    {
      title: 'Wet Mopping vs. Dry Sweeping (Resuspension Control)',
      description:
        'Always use a moist microfiber mop. Never use a dry grass broom (jhadu), which re-suspends coarse PM10 dust into breathing zones for up to 6 hours.',
      evidenceContext:
        'CPCB indoor aerosol studies show dry sweeping elevates indoor PM10 by 300% within 15 minutes.',
      type: 'clean' as const,
    },
    {
      title: 'Pre-Tadka Exhaust Hood Protocol',
      description:
        'Turn on kitchen chimney or exhaust fan 2 minutes prior to pouring oil and keep running for 5 minutes after cooking. Indian tadka (tempering) generates ultrafine PM2.5 exceeding 600 µg/m³.',
      evidenceContext:
        'Indoor air monitoring confirms culinary emissions are the #1 domestic PM2.5 generator in Indian homes.',
      type: 'source_control' as const,
    },
    {
      title: 'True HEPA vs. DIY Purifier Strategy',
      description:
        'If commercial HEPA purifiers are unaffordable, a high-CFM box fan fitted with a sealed H13 HEPA or MERV-13 filter achieves 80-90% particulate filtration at one-fourth the price.',
      evidenceContext:
        'The Corsi-Rosenthal box and similar configurations are validated by EPA and aerosol scientists worldwide.',
      type: 'filter' as const,
    },
  ];

  const scientificMythBusters = [
    {
      myth: 'Houseplants can replace an air purifier during winter smog.',
      fact: 'Scientific reality: NASA Clean Air study was conducted in miniature, hermetically sealed 1-cubic-meter chambers testing VOC gas removal over days. To purify particulate matter (PM2.5) in a standard 500 sq ft Indian living room, you would need between 10 to 1,000 plants per square meter. Plants do NOT filter aerosol particulate smog at real-world air exchange rates. True HEPA filtration is necessary.',
      scientificCitation:
        'Cummings & Waring, Journal of Exposure Science & Environmental Epidemiology (Nature Publishing Group, 2020)',
    },
    {
      myth: 'Split ACs clean and filter the outdoor pollution out of the room.',
      fact: 'Most domestic split ACs only recirculate indoor air through a coarse 100-micron nylon mesh designed solely to protect the evaporator coils from hair and lint. Fine toxic PM2.5 (under 2.5 microns) passes through standard AC filters completely unimpeded.',
      scientificCitation: 'ASHRAE Standard 52.2 & ISHRAE Guidelines on Residential Air Conditioning',
    },
    {
      myth: 'Burning camphor, dhoop, or incense purifies toxic ambient air.',
      fact: 'Combustion of any organic or aromatic matter releases copious carbon monoxide, volatile organic compounds (benzene, toluene), and dense fine particulate matter. Burning a single stick of incense indoors can spike PM2.5 above 500 µg/m³.',
      scientificCitation: 'Environmental Health Perspectives & AIIMS Pulmonary Medicine Department',
    },
  ];

  return {
    homeType: profile.homeType,
    hasPurifier,
    hasAC,
    hasKitchenExhaust: hasExhaust,
    hasIndoorSensor: profile.hasIndoorSensor,
    outdoorAQI: safeOutdoorAQI,
    estimatedIndoorAQI,
    ventilationSafeWindow: {
      isSafeNow: isSafeToVentilate,
      recommendedTimeSlot: isSafeToVentilate ? '13:00 - 15:00' : 'Keep windows closed today',
      rationale: isSafeToVentilate
        ? 'Solar radiation during 1:00 PM - 3:00 PM creates atmospheric thermal lift, resulting in the day’s lowest surface PM2.5.'
        : 'Ambient outdoor pollution is too high. Opening windows will flood indoor spaces with toxic fine particulates.',
    },
    roomGuidelines,
    actionableHacks,
    scientificMythBusters,
  };
}
