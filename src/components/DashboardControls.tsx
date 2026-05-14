import { memo } from "react";
import { AreaChart, BarChart3, LineChart, Moon, Search } from "lucide-react";
import { SEVERITIES, SEVERITY_COLORS } from "../data/constants";
import type { DashboardFilters } from "../types/stream";

interface Props {
  filters: DashboardFilters;
  onSeverity: (severity: DashboardFilters["severity"]) => void;
  onQuery: (query: string) => void;
  onTimeRange: (range: DashboardFilters["timeRange"]) => void;
  onToggleSeries: (series: keyof DashboardFilters["visibleSeries"]) => void;
  onChartMode: (mode: DashboardFilters["chartMode"]) => void;
}

export const DashboardControls = memo(function DashboardControls({
  filters,
  onSeverity,
  onQuery,
  onTimeRange,
  onToggleSeries,
  onChartMode,
}: Props) {
  return (
    <section className="controls">
      <label className="search">
        <Search size={16} />
        <input value={filters.query} onChange={(event) => onQuery(event.target.value)} placeholder="Search events, services, regions" />
      </label>

      <div className="segmented" aria-label="Time range">
        {[
          [60, "1m"],
          [180, "3m"],
          [600, "10m"],
        ].map(([range, label]) => (
          <button className={filters.timeRange === range ? "is-active" : ""} key={range} onClick={() => onTimeRange(range as DashboardFilters["timeRange"])} type="button">
            {label}
          </button>
        ))}
      </div>

      <div className="segmented" aria-label="Chart mode">
        <button className={filters.chartMode === "line" ? "is-active" : ""} onClick={() => onChartMode("line")} title="Line chart" type="button">
          <LineChart size={15} />
        </button>
        <button className={filters.chartMode === "area" ? "is-active" : ""} onClick={() => onChartMode("area")} title="Area chart" type="button">
          <AreaChart size={15} />
        </button>
      </div>

      <div className="series-toggles">
        {Object.entries(filters.visibleSeries).map(([key, enabled]) => (
          <button className={enabled ? "is-active" : ""} key={key} onClick={() => onToggleSeries(key as keyof DashboardFilters["visibleSeries"])} type="button">
            <BarChart3 size={14} />
            {key}
          </button>
        ))}
      </div>

      <select value={filters.severity} onChange={(event) => onSeverity(event.target.value as DashboardFilters["severity"])}>
        <option value="all">All severity</option>
        {SEVERITIES.map((severity) => (
          <option key={severity} value={severity} style={{ color: SEVERITY_COLORS[severity] }}>
            {severity}
          </option>
        ))}
      </select>

      <button className="icon-button" title="Theme is optimized for low-light monitoring" type="button">
        <Moon size={16} />
      </button>
    </section>
  );
});
