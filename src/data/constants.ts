import type { Severity } from "../types/stream";

export const MAX_POINTS = 720;
export const MAX_EVENTS = 600;
export const STREAM_INTERVAL_MS = 500;

export const SEVERITIES: Severity[] = ["low", "medium", "high", "critical"];

export const SEVERITY_COLORS: Record<Severity, string> = {
  low: "#22c55e",
  medium: "#f59e0b",
  high: "#fb7185",
  critical: "#ef4444",
};

export const EVENT_TYPES = [
  "auth_attempt",
  "api_request",
  "db_query",
  "cache_miss",
  "deploy",
  "rate_limit",
  "anomaly",
  "health_check",
  "edge_waf",
  "iot_packet",
];

export const SERVICES = [
  "api-gateway",
  "auth-service",
  "stream-router",
  "ml-inference",
  "cdn-edge",
  "db-primary",
  "cache-cluster",
  "worker-pool",
  "telemetry-hub",
];

export const REGIONS = ["us-east-1", "us-west-2", "eu-west-1", "ap-southeast-1", "sa-east-1"];
