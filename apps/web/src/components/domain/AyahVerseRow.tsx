"use client";

import { Bookmark, Play } from "lucide-react";
import type React from "react";
import { Badge } from "../primitives/Badge";
import { cx } from "../shared/classNames";
import { ArabicScriptureBlock } from "./ArabicScriptureBlock";
import styles from "./domain.module.css";

export interface AyahVerseRowProps {
  readonly surahLabel: string;
  readonly citationKey: string;
  readonly arabicText: string;
  readonly ayahMarker: string;
  readonly translationText?: string | undefined;
  readonly translationLang?: "en" | "bn" | "ar" | undefined;
  readonly active?: boolean | undefined;
  readonly bookmarked?: boolean | undefined;
  readonly arabicFontSize?: number | undefined;
  readonly onPlayPress?: (() => void) | undefined;
  readonly onBookmarkPress?: (() => void) | undefined;
  readonly testID?: string | undefined;
}

export function AyahVerseRow({
  surahLabel,
  citationKey,
  arabicText,
  ayahMarker,
  translationText,
  translationLang = "en",
  active = false,
  bookmarked = false,
  arabicFontSize = 28,
  onPlayPress,
  onBookmarkPress,
  testID,
}: AyahVerseRowProps): React.JSX.Element {
  return (
    <article
      data-testid={testID}
      data-active={active ? "true" : "false"}
      className={cx(styles.ayahRow, active ? styles.ayahRowActive : undefined)}
    >
      <div className={styles.ayahHeader}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
          <bdi>{surahLabel}</bdi>
          <Badge label={citationKey} tone={active ? "accent" : "neutral"} showDefaultIcon={false} />
        </span>
        <div className={styles.ayahActions}>
          {onPlayPress ? (
            <button
              type="button"
              className={styles.ayahActionPill}
              aria-label={`Play verse ${citationKey}`}
              onClick={onPlayPress}
            >
              <Play size={16} aria-hidden="true" />
            </button>
          ) : null}
          {onBookmarkPress ? (
            <button
              type="button"
              className={styles.ayahActionPill}
              aria-pressed={bookmarked}
              aria-label={`Bookmark verse ${citationKey}`}
              onClick={onBookmarkPress}
            >
              <Bookmark
                size={16}
                fill={bookmarked ? "currentColor" : "none"}
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>
      </div>

      <ArabicScriptureBlock
        text={arabicText}
        ayahMarker={ayahMarker}
        fontSize={arabicFontSize}
        testID={testID ? `${testID}-arabic` : undefined}
      />

      {translationText ? (
        <p lang={translationLang} className={styles.ayahTranslation}>
          {translationText}
        </p>
      ) : null}
    </article>
  );
}
