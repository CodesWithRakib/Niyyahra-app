import type { ZakatInput } from "@niyyahra/validation";

export interface ZakatCalculationResult {
  readonly totalAssetsMinor: number;
  readonly netWealthMinor: number;
  readonly nisabThresholdMinor: number;
  readonly isAboveNisab: boolean;
  readonly zakatDueMinor: number;
}

/**
 * Pure integer-safe Zakat arithmetic (`SCR-31`).
 * Operates exclusively in minor currency units (e.g., paisa/cents) and basis points
 * (`250` bps = `2.5%`) to eliminate IEEE-754 floating-point drift.
 */
export function calculateZakat(input: ZakatInput): ZakatCalculationResult {
  const grams =
    input.nisabBasis === "silver"
      ? input.silverGramsStandard
      : input.goldGramsStandard;

  const nisabThresholdMinor = Math.round(grams * input.metalPricePerGramMinor);
  const totalAssetsMinor =
    input.cashMinor +
    input.goldSilverMinor +
    input.investmentsMinor +
    input.businessInventoryMinor +
    input.receivablesMinor;

  const netWealthMinor = totalAssetsMinor - input.liabilitiesMinor;
  const isAboveNisab = netWealthMinor > 0 && netWealthMinor >= nisabThresholdMinor;
  const zakatDueMinor = isAboveNisab
    ? Math.round((netWealthMinor * input.rateBasisPoints) / 10000)
    : 0;

  return {
    totalAssetsMinor,
    netWealthMinor,
    nisabThresholdMinor,
    isAboveNisab,
    zakatDueMinor,
  };
}
