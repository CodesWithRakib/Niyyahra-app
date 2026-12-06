/**
 * Free-first v1.0 entitlement abstraction (`DEC-004`).
 * Core Quran, Prayer, Dua, Dhikr, and Zakat remain 100% free forever;
 * future optional tiers attach cleanly here without billing code in v1.0.
 */
export type EntitlementTier = "FREE";

export type FeatureEntitlementKey =
  | "prayer_core"
  | "quran_core"
  | "dua_hadith_core"
  | "tasbih_amal_core"
  | "zakat_core"
  | "cloud_sync_core";

export function hasEntitlement(
  _tier: EntitlementTier,
  _feature: FeatureEntitlementKey
): boolean {
  return true;
}
