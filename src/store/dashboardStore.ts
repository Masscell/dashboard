import { create } from "zustand";
import { MAX_EVENTS, MAX_POINTS } from "../data/constants";
import { generateRegionMetrics, seedEvents, seedMetrics } from "../stream/streamSimulator";
import type { DashboardFilters, RegionMetric, StreamBatch, StreamEvent, MetricPoint, StreamStatus } from "../types/stream";

interface DashboardState {
  metrics: MetricPoint[];
  events: StreamEvent[];
  regions: RegionMetric[];
  status: StreamStatus;
  paused: boolean;
  filters: DashboardFilters;
  ingest: (batch: StreamBatch) => void;
  setStatus: (status: StreamStatus) => void;
  setPaused: (paused: boolean) => void;
  setSeverity: (severity: DashboardFilters["severity"]) => void;
  setQuery: (query: string) => void;
  setTimeRange: (timeRange: DashboardFilters["timeRange"]) => void;
  toggleSeries: (series: keyof DashboardFilters["visibleSeries"]) => void;
  setChartMode: (mode: DashboardFilters["chartMode"]) => void;
}

const initialFilters: DashboardFilters = {
  severity: "all",
  query: "",
  timeRange: 180,
  chartMode: "line",
  visibleSeries: {
    cpu: true,
    memory: true,
    latency: true,
    rps: false,
  },
};

export const useDashboardStore = create<DashboardState>((set) => ({
  metrics: seedMetrics(),
  events: seedEvents(),
  regions: generateRegionMetrics(),
  status: "connecting",
  paused: false,
  filters: initialFilters,
  ingest: (batch) =>
    set((state) => ({
      metrics: clampTail([...state.metrics, ...batch.metrics], MAX_POINTS),
      events: clampHead([...batch.events, ...state.events], MAX_EVENTS),
      regions: batch.regions ?? state.regions,
    })),
  setStatus: (status) => set({ status }),
  setPaused: (paused) => set({ paused }),
  setSeverity: (severity) => set((state) => ({ filters: { ...state.filters, severity } })),
  setQuery: (query) => set((state) => ({ filters: { ...state.filters, query } })),
  setTimeRange: (timeRange) => set((state) => ({ filters: { ...state.filters, timeRange } })),
  toggleSeries: (series) =>
    set((state) => ({
      filters: {
        ...state.filters,
        visibleSeries: {
          ...state.filters.visibleSeries,
          [series]: !state.filters.visibleSeries[series],
        },
      },
    })),
  setChartMode: (chartMode) => set((state) => ({ filters: { ...state.filters, chartMode } })),
}));

function clampTail<T>(items: T[], max: number) {
  return items.length > max ? items.slice(items.length - max) : items;
}

function clampHead<T>(items: T[], max: number) {
  return items.length > max ? items.slice(0, max) : items;
}
