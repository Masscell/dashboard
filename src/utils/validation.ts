import { SEVERITIES } from "../data/constants";
import type { MetricPoint, Severity, StreamBatch, StreamEvent } from "../types/stream";

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const cleanText = (value: unknown, fallback: string) =>
  String(value ?? fallback).replace(/[<>]/g, "").slice(0, 140);

export function validateMetricPoint(value: unknown): MetricPoint | null {
  const item = value as Partial<MetricPoint>;
  if (!item || !isNumber(item.ts) || !isNumber(item.cpu) || !isNumber(item.memory)) return null;
  const ts = item.ts;
  const cpu = item.cpu;
  const memory = item.memory;

  return {
    ts,
    cpu: clamp(cpu, 0, 100),
    memory: clamp(memory, 0, 100),
    rps: clamp(item.rps ?? 0, 0, 50_000),
    latency: clamp(item.latency ?? 0, 0, 5_000),
    throughput: clamp(item.throughput ?? 0, 0, 50_000),
    errors: clamp(item.errors ?? 0, 0, 10_000),
    activeUsers: clamp(item.activeUsers ?? 0, 0, 1_000_000),
    transactions: clamp(item.transactions ?? 0, 0, 100_000),
    ingress: clamp(item.ingress ?? 0, 0, 100_000),
    egress: clamp(item.egress ?? 0, 0, 100_000),
  };
}

export function validateStreamEvent(value: unknown): StreamEvent | null {
  const item = value as Partial<StreamEvent>;
  if (!item || !item.id || !isNumber(item.timestamp)) return null;
  const timestamp = item.timestamp;
  const severity: Severity = SEVERITIES.includes(item.severity as Severity) ? (item.severity as Severity) : "low";

  return {
    id: cleanText(item.id, "event"),
    type: cleanText(item.type, "unknown"),
    severity,
    service: cleanText(item.service, "unknown"),
    region: cleanText(item.region, "global"),
    timestamp,
    message: cleanText(item.message, "Telemetry event received"),
    duration: clamp(item.duration ?? 0, 0, 30_000),
  };
}

export function validateBatch(batch: StreamBatch): StreamBatch {
  return {
    metrics: batch.metrics.map(validateMetricPoint).filter(Boolean) as MetricPoint[],
    events: batch.events.map(validateStreamEvent).filter(Boolean) as StreamEvent[],
    regions: batch.regions,
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
