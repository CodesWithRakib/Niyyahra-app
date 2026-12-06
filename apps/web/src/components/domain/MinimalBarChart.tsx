import type React from "react";
import styles from "./domain.module.css";

export interface MinimalBarDatum {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly valueText?: string | undefined;
}

export interface MinimalBarChartProps {
  readonly title?: string | undefined;
  readonly data: readonly MinimalBarDatum[];
  readonly maxValue?: number | undefined;
  readonly height?: number | undefined;
  readonly testID?: string | undefined;
}

export function MinimalBarChart({
  title,
  data,
  maxValue,
  height = 120,
  testID,
}: MinimalBarChartProps): React.JSX.Element {
  const computedMax = Math.max(
    1,
    maxValue ?? data.reduce((acc, item) => Math.max(acc, item.value), 1)
  );
  const count = Math.max(1, data.length);
  const svgWidth = count * 40;
  const barWidth = 16;

  return (
    <figure
      aria-label={title ?? "Progress chart"}
      data-testid={testID}
      style={{ margin: 0 }}
      className={styles.barChartWrapper}
    >
      {title ? (
        <figcaption
          style={{
            fontSize: "15px",
            fontWeight: 600,
            color: "var(--ny-text-primary)",
          }}
        >
          {title}
        </figcaption>
      ) : null}

      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${String(svgWidth)} ${String(height)}`}
        role="img"
        aria-label={data.map((d) => `${d.label}: ${d.valueText ?? String(d.value)}`).join(", ")}
      >
        {data.map((item, idx) => {
          const x = idx * 40 + (40 - barWidth) / 2;
          const clamped = Math.min(computedMax, Math.max(0, item.value));
          const fillHeight = Math.round((clamped / computedMax) * (height - 8));
          const y = height - fillHeight;
          const capRadius = barWidth / 2;

          return (
            <g key={item.id}>
              <rect
                x={x}
                y={0}
                width={barWidth}
                height={height}
                rx={capRadius}
                fill="var(--ny-surface-subtle)"
              />
              {fillHeight > 0 ? (
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={fillHeight}
                  rx={capRadius}
                  fill="var(--ny-brand-primary)"
                />
              ) : null}
            </g>
          );
        })}
      </svg>

      <div
        className={styles.barChartLabels}
        style={{ gridTemplateColumns: `repeat(${String(count)}, minmax(0, 1fr))` }}
      >
        {data.map((item) => (
          <div key={item.id}>
            <div className={styles.barValueText}>{item.valueText ?? item.value}</div>
            <div className={styles.barLabelText}>{item.label}</div>
          </div>
        ))}
      </div>
    </figure>
  );
}
