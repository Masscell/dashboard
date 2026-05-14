import { memo, useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardFilters, MetricPoint, RegionMetric } from "../types/stream";
import { formatNumber, formatTime } from "../utils/format";

interface MetricsChartProps {
  points: MetricPoint[];
  filters: DashboardFilters;
}

interface RegionChartProps {
  regions: RegionMetric[];
}

export const MetricsChart = memo(function MetricsChart({ points, filters }: MetricsChartProps) {
  const data = useMemo(
    () =>
      points.map((point) => ({
        ts: point.ts,
        CPU: Number(point.cpu.toFixed(1)),
        Memory: Number(point.memory.toFixed(1)),
        Latency: Number(point.latency.toFixed(1)),
        "Req/s": Number((point.rps / 100).toFixed(1)),
      })),
    [points],
  );

  const Chart = filters.chartMode === "area" ? AreaChart : LineChart;
  const Series = filters.chartMode === "area" ? Area : Line;

  return (
    <section className="panel panel--wide">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Live telemetry</p>
          <h2>System Signal</h2>
        </div>
        <span className="panel__meta">{data.length} retained points</span>
      </div>
      <div className="chart-frame">
        <ResponsiveContainer width="100%" height="100%">
          <Chart data={data} margin={{ top: 12, right: 18, left: -18, bottom: 0 }}>
            <defs>
              {seriesConfig.map((item) => (
                <linearGradient id={`fill-${item.key}`} x1="0" x2="0" y1="0" y2="1" key={item.key}>
                  <stop offset="5%" stopColor={item.color} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={item.color} stopOpacity={0.02} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke="#223047" strokeDasharray="4 6" vertical={false} />
            <XAxis dataKey="ts" tickFormatter={(value) => formatTime(Number(value)).slice(3)} tickLine={false} axisLine={false} tick={{ fill: "#718096", fontSize: 11 }} minTickGap={24} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: "#718096", fontSize: 11 }} width={42} />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#64748b", strokeDasharray: "4 4" }} />
            {seriesConfig.map((item) =>
              filters.visibleSeries[item.id] ? (
                <Series
                  key={item.key}
                  type="monotone"
                  dataKey={item.key}
                  name={item.key}
                  stroke={item.color}
                  fill={`url(#fill-${item.key})`}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                />
              ) : null,
            )}
          </Chart>
        </ResponsiveContainer>
      </div>
    </section>
  );
});

export const ThroughputChart = memo(function ThroughputChart({ points }: { points: MetricPoint[] }) {
  const data = useMemo(
    () =>
      points.map((point) => ({
        ts: point.ts,
        Ingress: Math.round(point.ingress),
        Egress: Math.round(point.egress),
        Throughput: Math.round(point.throughput),
      })),
    [points],
  );

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Transport</p>
          <h2>Network Flow</h2>
        </div>
      </div>
      <div className="chart-frame chart-frame--short">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="ingress" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="egress" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#223047" strokeDasharray="4 6" vertical={false} />
            <XAxis dataKey="ts" tickFormatter={(value) => formatTime(Number(value)).slice(3)} tickLine={false} axisLine={false} tick={{ fill: "#718096", fontSize: 11 }} minTickGap={30} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: "#718096", fontSize: 11 }} tickFormatter={(value) => formatNumber(Number(value))} width={44} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="Ingress" stroke="#14b8a6" fill="url(#ingress)" strokeWidth={2} dot={false} isAnimationActive={false} />
            <Area type="monotone" dataKey="Egress" stroke="#f97316" fill="url(#egress)" strokeWidth={2} dot={false} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
});

export const RegionChart = memo(function RegionChart({ regions }: RegionChartProps) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Regions</p>
          <h2>Request Load</h2>
        </div>
      </div>
      <div className="chart-frame chart-frame--short">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={regions} layout="vertical" margin={{ top: 8, right: 14, left: 2, bottom: 0 }}>
            <CartesianGrid stroke="#223047" strokeDasharray="4 6" horizontal={false} />
            <XAxis type="number" tickFormatter={(value) => formatNumber(Number(value))} tickLine={false} axisLine={false} tick={{ fill: "#718096", fontSize: 11 }} />
            <YAxis dataKey="name" type="category" width={92} tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="requests" fill="#38bdf8" radius={[0, 5, 5, 0]} maxBarSize={16} isAnimationActive={false} />
            <Bar dataKey="errors" fill="#ef4444" radius={[0, 5, 5, 0]} maxBarSize={16} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
});

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ color?: string; name?: string; value?: number }>; label?: number }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tooltip">
      {label ? <strong>{formatTime(label)}</strong> : null}
      {payload.map((item) => (
        <span key={item.name} style={{ color: item.color }}>
          {item.name}: {formatNumber(Number(item.value ?? 0))}
        </span>
      ))}
    </div>
  );
}

const seriesConfig = [
  { id: "cpu", key: "CPU", color: "#a78bfa" },
  { id: "memory", key: "Memory", color: "#22d3ee" },
  { id: "latency", key: "Latency", color: "#f59e0b" },
  { id: "rps", key: "Req/s", color: "#34d399" },
] as const;
