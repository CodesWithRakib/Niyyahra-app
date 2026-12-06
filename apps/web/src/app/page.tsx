"use client";

import type { Locale, ThemeMode } from "@niyyahra/validation";
import Link from "next/link";
import type React from "react";
import { useEffect, useState } from "react";
import { useWebFoundation } from "../context/AppFoundationContext";
import type { WebCacheFixtureItem } from "../db/repositories";
import styles from "./page.module.css";

const THEME_MODES: readonly ThemeMode[] = ["system", "light", "dark"];
const LOCALES: readonly { readonly code: Locale; readonly label: string }[] = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
  { code: "ar", label: "العربية" },
];

export default function WebFoundationPage(): React.JSX.Element {
  const {
    dbReady,
    dbDegradedReason,
    dbVersion,
    preferences,
    resolvedTheme,
    direction,
    dictionary,
    pendingOutboxCount,
    setThemePreference,
    setLocalePreference,
    searchFixtures,
  } = useWebFoundation();

  const [query, setQuery] = useState("STRUCTURAL_TEST_FIXTURE");
  const [fixtures, setFixtures] = useState<WebCacheFixtureItem[]>([]);

  useEffect(() => {
    let active = true;
    void searchFixtures(query).then((rows) => {
      if (active) {
        setFixtures(rows);
      }
    });
    return () => {
      active = false;
    };
  }, [query, searchFixtures]);

  return (
    <main className={styles.pageShell}>
      <header className={styles.headerGroup}>
        <span className={styles.badgePill}>
          TASK-10 WEB FOUNDATION • IndexedDB v{dbVersion} ({dbReady ? "ready" : "initializing"})
        </span>
        <h1 className={styles.editorialTitle}>{dictionary.brand.name}</h1>
        <p className={styles.editorialSubtitle}>{dictionary.brand.tagline}</p>
        {dbDegradedReason ? (
          <p className={styles.mutedBody}>Offline cache note: {dbDegradedReason}</p>
        ) : null}
      </header>

      <section className={styles.editorialSurface}>
        <h2 className={styles.sectionTitle}>Theme Tokens ({resolvedTheme})</h2>
        <div className={styles.pillRow}>
          {THEME_MODES.map((mode) => {
            const active = preferences.themeMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                className={[styles.pillSelector, active ? styles.pillSelectorActive : undefined]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => void setThemePreference(mode)}
              >
                {mode}
              </button>
            );
          })}
        </div>

        <h2 className={styles.sectionTitle}>
          Language &amp; Document Direction ({preferences.uiLocale.toUpperCase()} •{" "}
          {direction.toUpperCase()})
        </h2>
        <div className={styles.pillRow}>
          {LOCALES.map((item) => {
            const active = preferences.uiLocale === item.code;
            return (
              <button
                key={item.code}
                type="button"
                aria-pressed={active}
                className={[styles.pillSelector, active ? styles.pillSelectorActive : undefined]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => void setLocalePreference(item.code)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className={styles.editorialSurface}>
        <h2 className={styles.sectionTitle}>IndexedDB Offline Fixture Search</h2>
        <input
          type="search"
          aria-label="Search cached web fixtures"
          className={styles.searchInput}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
          }}
          placeholder={dictionary.common.search}
        />
        <p className={styles.mutedBody}>
          {fixtures.length} cached matches • Queued outbox mutations: {pendingOutboxCount}
        </p>
        <div className={styles.fixtureList}>
          {fixtures.map((item) => (
            <article key={item.itemId} className={styles.fixtureItem}>
              <h3 className={styles.fixtureTitle}>{item.title}</h3>
              <p className={styles.mutedBody}>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <Link href="/probe" className={styles.primaryPillCta}>
        {dictionary.common.continue}: Domain, Sync &amp; API Probe
      </Link>
    </main>
  );
}
