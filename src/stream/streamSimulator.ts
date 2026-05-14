import { EVENT_TYPES, REGIONS, SERVICES, SEVERITIES, STREAM_INTERVAL_MS } from "../data/constants";
import type { MetricPoint, RegionMetric, Severity, StreamBatch, StreamStatus } from "../types/stream";
import { validateBatch } from "../utils/validation";

type Listener = (batch: StreamBatch) => void;
type StatusListener = (status: StreamStatus) => void;

let eventId = 0;

export class RealtimeStream {
  private batchTimer: number | undefined;
  private reconnectTimer: number | undefined;
  private listeners = new Set<Listener>();
  private statusListeners = new Set<StatusListener>();
  private lastPoint: MetricPoint = generateMetricPoint();
  private reconnectAttempt = 0;
  private paused = false;

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  onStatus(listener: StatusListener) {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  start() {
    this.paused = false;
    this.setStatus("connecting");
    window.setTimeout(() => {
      if (this.paused) return;
      this.setStatus("live");
      this.loop();
    }, 350);
  }

  pause() {
    this.paused = true;
    window.clearInterval(this.batchTimer);
    window.clearTimeout(this.reconnectTimer);
    this.setStatus("paused");
  }

  stop() {
    this.pause();
    this.listeners.clear();
    this.statusListeners.clear();
  }

  resume() {
    this.start();
  }

  private loop() {
    window.clearInterval(this.batchTimer);
    this.batchTimer = window.setInterval(() => {
      if (Math.random() < 0.018) {
        this.simulateConnectionDrop();
        return;
      }

      const metrics = Array.from({ length: Math.random() > 0.76 ? 2 : 1 }, () => {
        this.lastPoint = generateMetricPoint(this.lastPoint);
        return this.lastPoint;
      });

      const events = Array.from({ length: Math.floor(Math.random() * 4) }, generateEvent);
      const regions = Math.random() > 0.82 ? generateRegionMetrics() : undefined;
      this.emit(validateBatch({ metrics, events, regions }));
    }, STREAM_INTERVAL_MS);
  }

  private simulateConnectionDrop() {
    window.clearInterval(this.batchTimer);
    this.setStatus("degraded");
    const delay = Math.min(6_000, 800 * 2 ** this.reconnectAttempt);
    this.reconnectAttempt += 1;

    this.reconnectTimer = window.setTimeout(() => {
      if (this.paused) return;
      this.reconnectAttempt = 0;
      this.setStatus("live");
      this.loop();
    }, delay);
  }

  private emit(batch: StreamBatch) {
    if (!batch.metrics.length && !batch.events.length) return;
    this.listeners.forEach((listener) => listener(batch));
  }

  private setStatus(status: StreamStatus) {
    this.statusListeners.forEach((listener) => listener(status));
  }
}

export function seedMetrics(count = 160) {
  let previous = generateMetricPoint();
  return Array.from({ length: count }, (_, index) => {
    previous = generateMetricPoint(previous, Date.now() - (count - index) * STREAM_INTERVAL_MS);
    return previous;
  });
}

export function seedEvents(count = 90) {
  return Array.from({ length: count }, generateEvent).sort((a, b) => b.timestamp - a.timestamp);
}

export function generateRegionMetrics(): RegionMetric[] {
  return REGIONS.map((region) => {
    const requests = Math.round(2_000 + Math.random() * 7_000);
    const errors = Math.round(Math.random() * 280);
    return {
      name: region,
      requests,
      errors,
      saturation: Math.round((requests / 9_000) * 100),
    };
  });
}

function generateMetricPoint(previous?: MetricPoint, ts = Date.now()): MetricPoint {
  const jitter = (base: number, range: number, min = 0, max = Number.MAX_SAFE_INTEGER) =>
    Math.min(max, Math.max(min, base + (Math.random() - 0.48) * range));

  return {
    ts,
    cpu: jitter(previous?.cpu ?? 48, 13, 4, 98),
    memory: jitter(previous?.memory ?? 61, 8, 12, 96),
    rps: jitter(previous?.rps ?? 4_200, 900, 80, 20_000),
    latency: jitter(previous?.latency ?? 58, 28, 8, 600),
    throughput: jitter(previous?.throughput ?? 1_100, 240, 40, 8_000),
    errors: Math.round(jitter(previous?.errors ?? 8, 8, 0, 600)),
    activeUsers: Math.round(jitter(previous?.activeUsers ?? 9_800, 560, 10, 200_000)),
    transactions: Math.round(jitter(previous?.transactions ?? 760, 130, 10, 20_000)),
    ingress: jitter(previous?.ingress ?? 720, 210, 10, 12_000),
    egress: jitter(previous?.egress ?? 540, 180, 10, 12_000),
  };
}

function generateEvent() {
  const severity = weightedSeverity();
  return {
    id: `evt-${++eventId}-${Math.random().toString(36).slice(2, 7)}`,
    type: pick(EVENT_TYPES),
    severity,
    service: pick(SERVICES),
    region: pick(REGIONS),
    timestamp: Date.now(),
    message: generateMessage(severity),
    duration: Math.round(Math.random() * (severity === "critical" ? 1_900 : 520)) + 8,
  };
}

function weightedSeverity(): Severity {
  const roll = Math.random();
  if (roll > 0.965) return "critical";
  if (roll > 0.88) return "high";
  if (roll > 0.58) return "medium";
  return "low";
}

function generateMessage(severity: Severity) {
  const messages: Record<Severity, string[]> = {
    low: ["Health check passed", "Trace sampled", "Cache warmed", "Telemetry window rotated"],
    medium: ["Queue depth elevated", "Cache miss ratio rising", "P95 latency over baseline", "Packet loss detected"],
    high: ["Auth failures increasing", "DB pool saturation", "WAF anomaly cluster found", "CPU throttling active"],
    critical: ["Service unreachable", "Data pipeline halted", "Credential stuffing surge", "Primary shard unavailable"],
  };
  return pick(messages[severity]);
}

function pick<T>(items: readonly T[]) {
  return items[Math.floor(Math.random() * items.length)];
}
