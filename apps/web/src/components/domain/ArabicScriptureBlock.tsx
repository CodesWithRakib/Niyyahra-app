import type React from "react";
import styles from "./domain.module.css";

export interface ArabicScriptureBlockProps {
  readonly text: string;
  readonly ayahMarker?: string | undefined;
  readonly fontSize?: number | undefined;
  readonly align?: "right" | "center" | undefined;
  readonly testID?: string | undefined;
}

export function ArabicScriptureBlock({
  text,
  ayahMarker,
  fontSize = 28,
  align = "right",
  testID,
}: ArabicScriptureBlockProps): React.JSX.Element {
  const safeFontSize = Math.max(20, fontSize);
  const lineHeight = Math.round(safeFontSize * 2);

  return (
    <p
      dir="rtl"
      lang="ar"
      data-testid={testID}
      className={styles.arabicBlock}
      style={{
        fontSize: `${String(safeFontSize)}px`,
        lineHeight: `${String(lineHeight)}px`,
        letterSpacing: 0,
        textAlign: align,
      }}
    >
      {text}
      {ayahMarker ? `\u00A0${ayahMarker}` : null}
    </p>
  );
}
