# Axiom Real-Time Analytics Dashboard

A production-style React and TypeScript dashboard that simulates a live monitoring terminal for infrastructure, cybersecurity, telemetry, and traffic analytics.

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:4001`.

For a production build:

```bash
npm run build
```

## Architecture

- `src/stream/streamSimulator.ts` owns the mock live stream, reconnection behavior, batched emissions, and cleanup.
- `src/store/dashboardStore.ts` centralizes bounded metric/event history with Zustand.
- `src/utils/validation.ts` validates and sanitizes incoming payloads before they reach UI state.
- `src/components/*` contains reusable chart, metric, control, feed, and insight components.
- `src/styles.css` contains the responsive monitoring UI system.

## State Management Strategy

Zustand keeps the streaming state small and focused: metrics, events, regional aggregates, connection status, pause state, and dashboard filters. The store clamps historical arrays so memory stays bounded during continuous streaming.

## Rendering Optimization Decisions

- Streaming emits batches instead of single-field updates to reduce render churn.
- Metric and event history is capped with `MAX_POINTS` and `MAX_EVENTS`.
- Chart input data is derived with `useMemo`.
- High-frequency visual components are wrapped in `memo`.
- Recharts animations are disabled on live series to avoid flicker and dropped frames.
- The activity feed renders only the newest matching window rather than the full event buffer.
- Stream timers and reconnect timers are cleaned up on unmount.

## Data Streaming Approach

The app uses a mocked real-time generator to simulate WebSocket/SSE behavior. It emits metric batches every 500ms, occasionally sends multiple points per tick, produces live events with severity, and simulates transient connection degradation with exponential backoff-style reconnect timing.

## Resilience and Security

Incoming metrics and events pass through payload validation. Text fields are sanitized to avoid unsafe markup, numeric fields are clamped, malformed payloads are discarded, and reconnect state is surfaced in the UI. No unsafe DOM injection is used.

## Trade-Offs

The stream is local and deterministic enough for evaluation, so it does not require a backend. A real deployment would replace `RealtimeStream` with a WebSocket/SSE adapter while keeping the same validated `StreamBatch` contract and store ingestion path.
