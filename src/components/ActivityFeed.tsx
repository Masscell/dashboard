import { memo, useMemo } from "react";
import type { CSSProperties } from "react";
import { AlertTriangle, Info, ShieldAlert, Zap } from "lucide-react";
import { SEVERITY_COLORS } from "../data/constants";
import type { DashboardFilters, StreamEvent } from "../types/stream";
import { formatTime } from "../utils/format";

interface Props {
  events: StreamEvent[];
  filters: DashboardFilters;
}

export const ActivityFeed = memo(function ActivityFeed({ events, filters }: Props) {
  const filteredEvents = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return events.filter((event) => {
      const severityMatch = filters.severity === "all" || event.severity === filters.severity;
      if (!severityMatch) return false;
      if (!query) return true;
      return `${event.message} ${event.service} ${event.region} ${event.type}`.toLowerCase().includes(query);
    });
  }, [events, filters.query, filters.severity]);

  const visibleEvents = filteredEvents.slice(0, 90);

  return (
    <section className="panel feed-panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Activity</p>
          <h2>Event Stream</h2>
        </div>
        <span className="panel__meta">{filteredEvents.length} matching</span>
      </div>
      <div className="feed-table" role="table">
        <div className="feed-table__head" role="row">
          <span>Time</span>
          <span>Severity</span>
          <span>Message</span>
          <span>Service</span>
          <span>Duration</span>
        </div>
        <div className="feed-table__body">
          {visibleEvents.map((event) => (
            <EventRow event={event} key={event.id} />
          ))}
          {!visibleEvents.length ? <div className="empty-state">No events match the current filters.</div> : null}
        </div>
      </div>
    </section>
  );
});

const EventRow = memo(function EventRow({ event }: { event: StreamEvent }) {
  const Icon = event.severity === "critical" ? ShieldAlert : event.severity === "high" ? AlertTriangle : event.severity === "medium" ? Zap : Info;

  return (
    <div className="feed-row" role="row">
      <span className="feed-row__time">{formatTime(event.timestamp)}</span>
      <span className="severity-pill" style={{ "--severity": SEVERITY_COLORS[event.severity] } as CSSProperties}>
        <Icon size={13} />
        {event.severity}
      </span>
      <span className="feed-row__message">{event.message}</span>
      <span className="feed-row__muted">{event.service}</span>
      <span className="feed-row__duration">{event.duration}ms</span>
    </div>
  );
});
