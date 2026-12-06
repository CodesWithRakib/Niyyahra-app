"use client";

import { calculateDailyPrayerTimes, calculateQiblaBearing, gregorianToHijri } from "@niyyahra/domain";
import { formatLocaleNumber } from "@niyyahra/i18n";
import Link from "next/link";
import type React from "react";
import { useMemo, useState } from "react";
import { useWebFoundation } from "../../context/AppFoundationContext";
import { createWebApiClient } from "../../services/api";
import styles from "../page.module.css";

export default function WebProbePage(): React.JSX.Element {
  const { preferences, dictionary, pendingOutboxCount, enqueueProbeMutation } = useWebFoundation();
  const [healthResult, setHealthResult] = useState("Not checked (offline-first ready)");

  const domainSample = useMemo(() => {
    const now = new Date();
    const times = calculateDailyPrayerTimes(now, {
      latitude: 23.8103,
      longitude: 90.4125,
      calcMethod: "KARACHI",
      madhhab: "HANAFI",
      highLatitudeRule: "MIDDLE_OF_THE_NIGHT",
    });
    const qibla = calculateQiblaBearing(23.8103, 90.4125);
    const hijri = gregorianToHijri(now, 0);
    return {
      fajrIso: times.fajr.toISOString(),
      qiblaDegrees: formatLocaleNumber(Math.round(qibla.bearingDegrees), preferences.uiLocale),
      hijriLabel: `${String(hijri.year)}-${String(hijri.month)}-${String(hijri.day)}`,
    };
  }, [preferences.uiLocale]);

  const probeBackendHealth = async (): Promise<void> => {
    try {
      const client = createWebApiClient({ mode: "cookie" });
      const health = await client.health.ready();
      setHealthResult(`Backend ${health.status} (DB: ${health.database})`);
    } catch (err) {
      setHealthResult(err instanceof Error ? err.message : "Backend offline or CORS blocked");
    }
  };

  return (
    <main className={styles.pageShell}>
      <div className={styles.pillRow}>
        <Link href="/" className={styles.pillSelector}>
          {dictionary.common.back}
        </Link>
      </div>

      <header className={styles.headerGroup}>
        <span className={styles.badgePill}>App Router Secondary Route</span>
        <h1 className={styles.editorialTitle}>Domain, IndexedDB &amp; Cookie API Probe</h1>
      </header>

      <section className={styles.editorialSurface}>
        <h2 className={styles.sectionTitle}>@niyyahra/domain Calculation (Dhaka)</h2>
        <p className={styles.mutedBody}>
          Qibla: {domainSample.qiblaDegrees}° • Hijri: {domainSample.hijriLabel}
        </p>
        <p className={styles.mutedBody}>Fajr UTC: {domainSample.fajrIso}</p>
      </section>

      <section className={styles.editorialSurface}>
        <h2 className={styles.sectionTitle}>IndexedDB Outbox &amp; WebCookieAuthAdapter</h2>
        <p className={styles.mutedBody}>Pending local mutations: {pendingOutboxCount}</p>
        <p className={styles.mutedBody}>API /health check: {healthResult}</p>
        <div className={styles.pillRow}>
          <button
            type="button"
            className={styles.primaryPillCta}
            onClick={() => void enqueueProbeMutation()}
          >
            Queue probe mutation
          </button>
          <button
            type="button"
            className={styles.pillSelector}
            onClick={() => void probeBackendHealth()}
          >
            Probe /health
          </button>
          <Link href="/components-preview" className={styles.pillSelector}>
            Component Playground
          </Link>
        </div>
      </section>
    </main>
  );
}
