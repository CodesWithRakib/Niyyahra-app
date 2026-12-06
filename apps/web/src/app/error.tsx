"use client";

import type React from "react";
import styles from "./page.module.css";

export default function GlobalSegmentError({
  error,
  reset,
}: {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}): React.JSX.Element {
  return (
    <main className={styles.pageShell}>
      <section className={styles.editorialSurface}>
        <span className={styles.badgePill}>Foundation Recovery</span>
        <h1 className={styles.sectionTitle}>Unable to display this route</h1>
        <p className={styles.mutedBody}>{error.message}</p>
        <button type="button" className={styles.primaryPillCta} onClick={reset}>
          Retry
        </button>
      </section>
    </main>
  );
}
