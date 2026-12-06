import type { AyahRange, QazaEvent, QazaPrayer } from "@niyyahra/validation";

/**
 * Merges Ayah reading intervals deterministically via sorted interval union (`ARCH-011`).
 * Example: `[[1, 15], [10, 25], [26, 30]] -> [[1, 30]]`
 */
export function mergeAyahRanges(
  left: readonly AyahRange[],
  right: readonly AyahRange[]
): AyahRange[] {
  const combined = [...left, ...right]
    .map(([start, end]): AyahRange => [Math.min(start, end), Math.max(start, end)])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  if (combined.length === 0) {
    return [];
  }

  const merged: AyahRange[] = [];
  for (const [start, end] of combined) {
    const last = merged[merged.length - 1];
    if (!last || start > last[1] + 1) {
      merged.push([start, end]);
    } else {
      merged[merged.length - 1] = [last[0], Math.max(last[1], end)];
    }
  }

  return merged;
}

/**
 * Sums unique Qaza events into per-prayer remaining balances clamped `>= 0`.
 */
export function computeQazaBalances(
  events: readonly QazaEvent[]
): Record<QazaPrayer, number> {
  const seenIds = new Set<string>();
  const totals: Record<QazaPrayer, number> = {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
    witr: 0,
  };

  for (const evt of events) {
    if (seenIds.has(evt.id)) {
      continue;
    }
    seenIds.add(evt.id);
    totals[evt.prayer] += evt.delta;
  }

  return {
    fajr: Math.max(0, totals.fajr),
    dhuhr: Math.max(0, totals.dhuhr),
    asr: Math.max(0, totals.asr),
    maghrib: Math.max(0, totals.maghrib),
    isha: Math.max(0, totals.isha),
    witr: Math.max(0, totals.witr),
  };
}

/**
 * Preserves conflicting offline Quran reflection edits non-destructively (`ARCH-011`).
 */
export function mergeNoteWithConflictPreservation(
  localBody: string,
  remoteBody: string,
  localUpdatedAt: string,
  remoteUpdatedAt: string,
  conflictLabel = "Conflicting offline revision"
): string {
  const localTrimmed = localBody.trim();
  const remoteTrimmed = remoteBody.trim();
  if (localTrimmed === remoteTrimmed) {
    return localTrimmed;
  }
  const localNewer = Date.parse(localUpdatedAt) >= Date.parse(remoteUpdatedAt);
  const primary = localNewer ? localTrimmed : remoteTrimmed;
  const secondary = localNewer ? remoteTrimmed : localTrimmed;
  const secondaryDate = (localNewer ? remoteUpdatedAt : localUpdatedAt).slice(0, 10);

  return `${primary}\n\n--- ${conflictLabel} (${secondaryDate}) ---\n${secondary}`;
}
