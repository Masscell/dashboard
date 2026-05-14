import { memo } from "react";
import { Activity, CirclePause, RefreshCw, WifiOff } from "lucide-react";
import type { StreamStatus } from "../types/stream";

interface Props {
  status: StreamStatus;
  paused: boolean;
  onToggle: () => void;
}

const labelByStatus: Record<StreamStatus, string> = {
  connecting: "Connecting",
  live: "Live stream",
  paused: "Paused",
  degraded: "Reconnecting",
  offline: "Offline",
};

export const ConnectionStatus = memo(function ConnectionStatus({ status, paused, onToggle }: Props) {
  const Icon = status === "degraded" ? RefreshCw : status === "offline" ? WifiOff : paused ? CirclePause : Activity;

  return (
    <div className="connection">
      <div className={`connection__badge connection__badge--${status}`}>
        <Icon size={15} />
        <span>{labelByStatus[status]}</span>
      </div>
      <button className="button button--primary" onClick={onToggle} type="button">
        {paused ? "Resume" : "Pause"}
      </button>
    </div>
  );
});
