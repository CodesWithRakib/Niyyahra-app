export type KhatamUnitType = "pages" | "juz" | "ayahs";

export interface KhatamPaceInput {
  readonly unitType: KhatamUnitType;
  readonly completedUnits: number;
  readonly startDateIso: string;
  readonly targetDateIso: string;
  readonly todayIso: string;
}

export interface KhatamPaceResult {
  readonly totalUnits: number;
  readonly completedUnits: number;
  readonly remainingUnits: number;
  readonly daysRemaining: number;
  readonly dailyTarget: number;
  readonly completionPercent: number;
  readonly isBehindOriginalPace: boolean;
}

const UNIT_TOTALS: Record<KhatamUnitType, number> = {
  pages: 604,
  juz: 30,
  ayahs: 6236,
};

function parseUtcDayMs(iso: string): number {
  const [y, m, d] = iso.split("-").map((part) => parseInt(part, 10));
  return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/**
 * Calculates non-judgmental daily Khatam pacing and gentle rebalancing (`SCR-30`).
 */
export function calculateKhatamPace(input: KhatamPaceInput): KhatamPaceResult {
  const totalUnits = UNIT_TOTALS[input.unitType];
  const completedUnits = Math.max(0, Math.min(totalUnits, Math.trunc(input.completedUnits)));
  const remainingUnits = totalUnits - completedUnits;

  const startMs = parseUtcDayMs(input.startDateIso);
  const targetMs = parseUtcDayMs(input.targetDateIso);
  const todayMs = parseUtcDayMs(input.todayIso);

  const msPerDay = 24 * 60 * 60 * 1000;
  const totalPlanDays = Math.max(1, Math.round((targetMs - startMs) / msPerDay) + 1);
  const daysRemaining = Math.max(1, Math.round((targetMs - todayMs) / msPerDay) + 1);
  const elapsedDays = Math.max(0, Math.min(totalPlanDays, Math.round((todayMs - startMs) / msPerDay)));

  const dailyTarget =
    remainingUnits === 0 ? 0 : Math.ceil(remainingUnits / daysRemaining);
  const expectedByNow = (totalUnits / totalPlanDays) * elapsedDays;

  return {
    totalUnits,
    completedUnits,
    remainingUnits,
    daysRemaining,
    dailyTarget,
    completionPercent: Number(((completedUnits / totalUnits) * 100).toFixed(1)),
    isBehindOriginalPace: completedUnits + 0.001 < expectedByNow && remainingUnits > 0,
  };
}
