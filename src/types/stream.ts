export type Severity = "low" | "medium" | "high" | "critical";
export type StreamStatus = "connecting" | "live" | "paused" | "degraded" | "offline";
export type ChartMode = "line" | "area";
export type TimeRange = 60 | 180 | 600;

export interface MetricPoint {
  ts: number;
  cpu: number;
  memory: number;
  rps: number;
  latency: number;
  throughput: number;
  errors: number;
  activeUsers: number;
  transactions: number;
  ingress: number;
  egress: number;
}

export interface StreamEvent {
  id: string;
  type: string;
  severity: Severity;
  service: string;
  region: string;
  timestamp: number;
  message: string;
  duration: number;
}

export interface RegionMetric {
  name: string;
  requests: number;
  errors: number;
  saturation: number;
}

export interface StreamBatch {
  metrics: MetricPoint[];
  events: StreamEvent[];
  regions?: RegionMetric[];
}

export interface DashboardFilters {
  severity: Severity | "all";
  query: string;
  timeRange: TimeRange;
  visibleSeries: Record<"cpu" | "memory" | "latency" | "rps", boolean>;
  chartMode: ChartMode;
}
