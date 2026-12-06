import type React from "react";
import styles from "./domain.module.css";

export interface PrayerHeroStripItem {
  readonly id: string;
  readonly name: string;
  readonly timeLabel: string;
  readonly isNext?: boolean | undefined;
}

export interface PrayerCountdownHeroProps {
  readonly nextPrayerName: string;
  readonly countdownText: string;
  readonly locationLabel?: string | undefined;
  readonly eyebrowLabel?: string | undefined;
  readonly statusAnnouncement?: string | undefined;
  readonly prayers?: readonly PrayerHeroStripItem[] | undefined;
  readonly testID?: string | undefined;
}

export function PrayerCountdownHero({
  nextPrayerName,
  countdownText,
  locationLabel,
  eyebrowLabel = "NEXT PRAYER",
  statusAnnouncement,
  prayers = [],
  testID,
}: PrayerCountdownHeroProps): React.JSX.Element {
  return (
    <section
      aria-label={`${nextPrayerName} countdown`}
      data-testid={testID}
      className={styles.prayerHero}
    >
      <div className={styles.heroHeader}>
        <p className={styles.heroEyebrow}>{eyebrowLabel}</p>
        {locationLabel ? <p className={styles.heroLocation}>{locationLabel}</p> : null}
      </div>
      <h2 className={styles.heroTitle}>{nextPrayerName}</h2>
      <p
        aria-live="off"
        data-testid={testID ? `${testID}-timer` : undefined}
        className={styles.heroCountdown}
      >
        {countdownText}
      </p>
      {statusAnnouncement ? (
        <p aria-live="polite" style={{ margin: 0, fontSize: "13px", opacity: 0.9 }}>
          {statusAnnouncement}
        </p>
      ) : null}
      {prayers.length > 0 ? (
        <div className={styles.heroStrip}>
          {prayers.map((item) => (
            <span key={item.id} className={styles.heroStripPill}>
              <strong>{item.name}</strong>
              <span>{item.timeLabel}</span>
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}
