export interface HijriDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly monthNameEn: string;
  readonly isWhiteDay: boolean;
  readonly isSunnahFastWeekday: boolean;
}

const HIJRI_MONTHS_EN: readonly string[] = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Thani",
  "Jumada al-Ula",
  "Jumada al-Akhirah",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhul Qi'dah",
  "Dhul Hijjah",
];

/**
 * Converts a Gregorian Date to an astronomical Umm al-Qura Hijri date
 * with explicit user moon-sighting offset (`-2..+2` days, `SCR-28`).
 */
export function gregorianToHijri(
  date: Date,
  offsetDays = 0
): HijriDate {
  const clampedOffset = Math.max(-2, Math.min(2, Math.trunc(offsetDays)));
  const adjusted = new Date(date.getTime() + clampedOffset * 24 * 60 * 60 * 1000);

  const formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });
  const parts = formatter.formatToParts(adjusted);

  const getNum = (type: Intl.DateTimeFormatPartTypes): number => {
    const part = parts.find((p) => p.type === type)?.value ?? "0";
    const numeric = parseInt(part.replace(/[^\d]/g, ""), 10);
    return Number.isNaN(numeric) ? 0 : numeric;
  };

  const year = getNum("year");
  const month = getNum("month");
  const day = getNum("day");
  const weekday = date.getUTCDay();

  return {
    year,
    month,
    day,
    monthNameEn: HIJRI_MONTHS_EN[month - 1] ?? `Month ${String(month)}`,
    isWhiteDay: day === 13 || day === 14 || day === 15,
    isSunnahFastWeekday: weekday === 1 || weekday === 4, // Monday or Thursday
  };
}
