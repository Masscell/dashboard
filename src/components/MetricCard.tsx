import { memo, useMemo } from "react";
import type { CSSProperties } from "react";
import { ArrowDownRight, ArrowUpRight, LucideIcon } from "lucide-react";
import { formatDelta, formatNumber } from "../utils/format";

interface Props {
  label: string;
  value: number;
  unit?: string;
  previous?: number;
  color: string;
  samples: number[];
  icon: LucideIcon;
}

export const MetricCard = memo(function MetricCard({ label, value, unit, previous, color, samples, icon: Icon }: Props) {
  const delta = formatDelta(value, previous);
  const positive = delta >= 0;
  const sparkline = useMemo(() => buildSparkline(samples, 120, 34), [samples]);

  return (
    <article className="metric-card" style={{ "--accent": color } as CSSProperties}>
      <div className="metric-card__top">
        <span>{label}</span>
        <Icon size={18} />
      </div>
      <div className="metric-card__value">
        {formatNumber(value)}
        {unit ? <small>{unit}</small> : null}
      </div>
      <div className="metric-card__bottom">
        <span className={positive ? "delta delta--up" : "delta delta--down"}>
          {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(delta).toFixed(1)}%
        </span>
        <svg className="sparkline" viewBox="0 0 120 34" aria-hidden="true">
          <path d={`${sparkline.area} L 120 34 L 0 34 Z`} fill={color} opacity="0.14" />
          <path d={sparkline.line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </article>
  );
});

function buildSparkline(samples: number[], width: number, height: number) {
  if (samples.length < 2) return { line: "", area: "" };
  const min = Math.min(...samples);
  const max = Math.max(...samples);
  const range = max - min || 1;
  const points = samples.map((sample, index) => {
    const x = (index / (samples.length - 1)) * width;
    const y = height - ((sample - min) / range) * (height - 5) - 2;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return {
    line: `M ${points.join(" L ")}`,
    area: `M ${points.join(" L ")}`,
  };
}
