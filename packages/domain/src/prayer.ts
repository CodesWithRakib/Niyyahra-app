import {
  CalculationMethod as AdhanCalculationMethod,
  CalculationParameters,
  Coordinates,
  HighLatitudeRule as AdhanHighLatitudeRule,
  Madhab as AdhanMadhab,
  Prayer,
  PrayerTimes,
  SunnahTimes,
} from "adhan";
import type {
  CalculationMethod,
  HighLatitudeRule,
  Madhhab,
  ObligatoryPrayer,
  PrayerOffsets,
} from "@niyyahra/validation";

export interface PrayerScheduleConfig {
  readonly latitude: number;
  readonly longitude: number;
  readonly calcMethod: CalculationMethod;
  readonly madhhab: Madhhab;
  readonly highLatitudeRule: HighLatitudeRule;
  readonly offsets?: Partial<PrayerOffsets>;
}

export interface DailyPrayerSchedule {
  readonly fajr: Date;
  readonly sunrise: Date;
  readonly dhuhr: Date;
  readonly asr: Date;
  readonly maghrib: Date;
  readonly isha: Date;
  readonly lastThirdOfNight: Date;
  readonly middleOfTheNight: Date;
}

export interface NextPrayerInfo {
  readonly prayer: ObligatoryPrayer;
  readonly time: Date;
  readonly remainingMs: number;
}

function buildCalculationParams(config: PrayerScheduleConfig): CalculationParameters {
  let params: CalculationParameters;

  switch (config.calcMethod) {
    case "MUSLIM_WORLD_LEAGUE":
      params = AdhanCalculationMethod.MuslimWorldLeague();
      break;
    case "ISNA":
      params = AdhanCalculationMethod.NorthAmerica();
      break;
    case "EGYPTIAN":
      params = AdhanCalculationMethod.Egyptian();
      break;
    case "UMM_AL_QURA":
      params = AdhanCalculationMethod.UmmAlQura();
      break;
    case "KARACHI":
      params = AdhanCalculationMethod.Karachi();
      break;
    case "ISLAMIC_FOUNDATION_BD":
      // 18 deg Fajr / 18 deg Isha astronomical baseline aligned with Bangladesh standards
      params = new CalculationParameters("Other", 18, 18);
      break;
    case "TEHRAN":
      params = AdhanCalculationMethod.Tehran();
      break;
    case "SINGAPORE":
      params = AdhanCalculationMethod.Singapore();
      break;
    case "TURKEY":
      params = AdhanCalculationMethod.Turkey();
      break;
  }

  params.madhab =
    config.madhhab === "HANAFI" ? AdhanMadhab.Hanafi : AdhanMadhab.Shafi;

  switch (config.highLatitudeRule) {
    case "MIDDLE_OF_THE_NIGHT":
      params.highLatitudeRule = AdhanHighLatitudeRule.MiddleOfTheNight;
      break;
    case "SEVENTH_OF_THE_NIGHT":
      params.highLatitudeRule = AdhanHighLatitudeRule.SeventhOfTheNight;
      break;
    case "TWILIGHT_ANGLE":
      params.highLatitudeRule = AdhanHighLatitudeRule.TwilightAngle;
      break;
  }

  if (config.offsets) {
    params.adjustments.fajr = config.offsets.fajr ?? 0;
    params.adjustments.sunrise = config.offsets.sunrise ?? 0;
    params.adjustments.dhuhr = config.offsets.dhuhr ?? 0;
    params.adjustments.asr = config.offsets.asr ?? 0;
    params.adjustments.maghrib = config.offsets.maghrib ?? 0;
    params.adjustments.isha = config.offsets.isha ?? 0;
  }

  return params;
}

/**
 * Deterministically computes daily prayer & sunnah times offline via `adhan` (MIT).
 */
export function calculateDailyPrayerTimes(
  date: Date,
  config: PrayerScheduleConfig
): DailyPrayerSchedule {
  const coordinates = new Coordinates(config.latitude, config.longitude);
  const params = buildCalculationParams(config);
  const times = new PrayerTimes(coordinates, date, params);
  const sunnah = new SunnahTimes(times);

  return {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
    lastThirdOfNight: sunnah.lastThirdOfTheNight,
    middleOfTheNight: sunnah.middleOfTheNight,
  };
}

/**
 * Resolves the next upcoming obligatory prayer and exact remaining milliseconds.
 * Automatically rolls over to tomorrow's Fajr once today's Isha has passed.
 */
export function getNextPrayer(
  now: Date,
  config: PrayerScheduleConfig
): NextPrayerInfo {
  const coordinates = new Coordinates(config.latitude, config.longitude);
  const params = buildCalculationParams(config);
  const todayTimes = new PrayerTimes(coordinates, now, params);
  const next = todayTimes.nextPrayer(now);

  if (next === Prayer.None) {
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
    return {
      prayer: "fajr",
      time: tomorrowTimes.fajr,
      remainingMs: Math.max(0, tomorrowTimes.fajr.getTime() - now.getTime()),
    };
  }

  const mapPrayer = (p: (typeof Prayer)[keyof typeof Prayer]): ObligatoryPrayer => {
    switch (p) {
      case Prayer.Fajr:
      case Prayer.Sunrise:
        return p === Prayer.Sunrise ? "dhuhr" : "fajr";
      case Prayer.Dhuhr:
        return "dhuhr";
      case Prayer.Asr:
        return "asr";
      case Prayer.Maghrib:
        return "maghrib";
      case Prayer.Isha:
        return "isha";
      default:
        return "fajr";
    }
  };

  // If next astronomical event is Sunrise, the next obligatory Salah is Dhuhr
  const resolvedPrayer = mapPrayer(next);
  const targetTime =
    next === Prayer.Sunrise ? todayTimes.dhuhr : todayTimes.timeForPrayer(next);
  const time = targetTime ?? todayTimes.dhuhr;

  return {
    prayer: resolvedPrayer,
    time,
    remainingMs: Math.max(0, time.getTime() - now.getTime()),
  };
}

/**
 * Suggests regional calculation method and Madhhab defaults for onboarding (`SCR-05`).
 */
export function suggestPrayerDefaultsForCountry(countryCode: string | null): {
  readonly calcMethod: CalculationMethod;
  readonly madhhab: Madhhab;
} {
  const code = (countryCode ?? "").toUpperCase();
  if (code === "BD") {
    return { calcMethod: "ISLAMIC_FOUNDATION_BD", madhhab: "HANAFI" };
  }
  if (code === "PK" || code === "IN") {
    return { calcMethod: "KARACHI", madhhab: "HANAFI" };
  }
  if (code === "US" || code === "CA") {
    return { calcMethod: "ISNA", madhhab: "STANDARD" };
  }
  if (code === "SA") {
    return { calcMethod: "UMM_AL_QURA", madhhab: "STANDARD" };
  }
  if (code === "EG") {
    return { calcMethod: "EGYPTIAN", madhhab: "STANDARD" };
  }
  if (code === "SG" || code === "MY" || code === "ID") {
    return { calcMethod: "SINGAPORE", madhhab: "STANDARD" };
  }
  if (code === "TR") {
    return { calcMethod: "TURKEY", madhhab: "HANAFI" };
  }
  return { calcMethod: "MUSLIM_WORLD_LEAGUE", madhhab: "STANDARD" };
}
