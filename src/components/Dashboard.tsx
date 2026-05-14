import { useEffect, useMemo, useRef } from "react";
import { Cpu, Database, Gauge, Network, Radio, ShieldCheck } from "lucide-react";
import { useDashboardStore } from "../store/dashboardStore";
import { RealtimeStream } from "../stream/streamSimulator";
import { ActivityFeed } from "./ActivityFeed";
import { ConnectionStatus } from "./ConnectionStatus";
import { DashboardControls } from "./DashboardControls";
import { InsightRail } from "./InsightRail";
import { MetricsChart, RegionChart, ThroughputChart } from "./LiveCharts";
import { MetricCard } from "./MetricCard";

const metricSelectors = [
  { label: "Active Users", key: "activeUsers", unit: undefined, color: "#38bdf8", icon: Radio },
  { label: "CPU Load", key: "cpu", unit: "%", color: "#a78bfa", icon: Cpu },
  { label: "Memory", key: "memory", unit: "%", color: "#22d3ee", icon: Database },
  { label: "Requests/s", key: "rps", unit: undefined, color: "#34d399", icon: Network },
  { label: "Latency", key: "latency", unit: "ms", color: "#f59e0b", icon: Gauge },
  { label: "Errors", key: "errors", unit: undefined, color: "#fb7185", icon: ShieldCheck },
] as const;

export function Dashboard() {
  const metrics = useDashboardStore((state) => state.metrics);
  const events = useDashboardStore((state) => state.events);
  const regions = useDashboardStore((state) => state.regions);
  const status = useDashboardStore((state) => state.status);
  const paused = useDashboardStore((state) => state.paused);
  const filters = useDashboardStore((state) => state.filters);
  const ingest = useDashboardStore((state) => state.ingest);
  const setStatus = useDashboardStore((state) => state.setStatus);
  const setPaused = useDashboardStore((state) => state.setPaused);
  const streamRef = useRef<RealtimeStream | null>(null);

  useEffect(() => {
    const stream = new RealtimeStream();
    streamRef.current = stream;
    const unsubscribeData = stream.subscribe(ingest);
    const unsubscribeStatus = stream.onStatus(setStatus);
    stream.start();

    return () => {
      unsubscribeData();
      unsubscribeStatus();
      stream.stop();
      streamRef.current = null;
    };
  }, [ingest, setStatus]);

  const visiblePoints = useMemo(() => metrics.slice(-filters.timeRange), [metrics, filters.timeRange]);
  const latest = metrics.at(-1);
  const previous = metrics.at(-16);
  const samples = useMemo(
    () =>
      metricSelectors.reduce(
        (acc, item) => {
          acc[item.key] = metrics.slice(-32).map((metric) => metric[item.key]);
          return acc;
        },
        {} as Record<(typeof metricSelectors)[number]["key"], number[]>,
      ),
    [metrics],
  );

  const toggleStream = () => {
    if (!streamRef.current) return;
    if (paused) {
      setPaused(false);
      streamRef.current.resume();
      return;
    }
    setPaused(true);
    streamRef.current.pause();
  };

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Axiom Monitor</p>
          <h1>Real-Time Analytics Command Center</h1>
        </div>
        <ConnectionStatus status={status} paused={paused} onToggle={toggleStream} />
      </header>

      <DashboardControls
        filters={filters}
        onSeverity={useDashboardStore.getState().setSeverity}
        onQuery={useDashboardStore.getState().setQuery}
        onTimeRange={useDashboardStore.getState().setTimeRange}
        onToggleSeries={useDashboardStore.getState().toggleSeries}
        onChartMode={useDashboardStore.getState().setChartMode}
      />

      <section className="metric-grid">
        {latest
          ? metricSelectors.map((item) => (
              <MetricCard
                color={item.color}
                icon={item.icon}
                key={item.key}
                label={item.label}
                previous={previous?.[item.key]}
                samples={samples[item.key]}
                unit={item.unit}
                value={latest[item.key]}
              />
            ))
          : null}
      </section>

      <section className="dashboard-grid">
        <div className="main-column">
          <MetricsChart filters={filters} points={visiblePoints} />
          <div className="split-grid">
            <ThroughputChart points={visiblePoints} />
            <RegionChart regions={regions} />
          </div>
          <ActivityFeed events={events} filters={filters} />
        </div>
        <InsightRail events={events} metrics={visiblePoints} />
      </section>
    </main>
  );
}
