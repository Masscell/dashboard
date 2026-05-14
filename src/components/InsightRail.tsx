import { memo, useMemo } from "react";
import { AlertOctagon, Gauge, RadioTower, ServerCog } from "lucide-react";
import { SEVERITIES } from "../data/constants";
import type { MetricPoint, StreamEvent } from "../types/stream";
import { formatNumber } from "../utils/format";

interface Props {
  metrics: MetricPoint[];
  events: StreamEvent[];
}

export const InsightRail = memo(function InsightRail({ metrics, events }: Props) {
  const latest = metrics.at(-1);
  const previous = metrics.at(-30);
  const counts = useMemo(
    () =>
      SEVERITIES.reduce(
        (acc, severity) => {
          acc[severity] = events.filter((event) => event.severity === severity).length;
          return acc;
        },
        {} as Record<(typeof SEVERITIES)[number], number>,
      ),
    [events],
  );

  const latencyTrend = latest && previous ? latest.latency - previous.latency : 0;

  return (
    <aside className="insight-rail">
      <article>
        <Gauge size={18} />
        <div>
          <span>Health score</span>
          <strong>{latest ? Math.max(0, Math.round(100 - latest.cpu * 0.28 - latest.memory * 0.22 - counts.critical * 1.8)) : 0}</strong>
        </div>
      </article>
      <article>
        <RadioTower size={18} />
        <div>
          <span>Ingress</span>
          <strong>{formatNumber(latest?.ingress ?? 0)} mb/s</strong>
        </div>
      </article>
      <article>
        <ServerCog size={18} />
        <div>
          <span>Latency drift</span>
          <strong className={latencyTrend > 0 ? "risk" : "good"}>{latencyTrend > 0 ? "+" : ""}{latencyTrend.toFixed(1)} ms</strong>
        </div>
      </article>
      <article>
        <AlertOctagon size={18} />
        <div>
          <span>Critical alerts</span>
          <strong className={counts.critical ? "risk" : "good"}>{counts.critical}</strong>
        </div>
      </article>
    </aside>
  );
});
