import type { EyeState, SystemState } from "@/types/simulator";
import { useEffect, useRef, useState } from "react";

interface StatusBarProps {
  systemState: SystemState;
  currentSpeed: number;
  eyeState: EyeState;
  alarmActive: boolean;
}

export function StatusBar({
  systemState,
  currentSpeed,
  eyeState,
  alarmActive,
}: StatusBarProps) {
  const [closedSeconds, setClosedSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef<number | null>(null);

  // Track how long eyes have been closed
  useEffect(() => {
    if (eyeState === "closed") {
      if (!startRef.current) {
        startRef.current = Date.now();
      }
      intervalRef.current = setInterval(() => {
        setClosedSeconds(
          Math.round((Date.now() - startRef.current!) / 100) / 10,
        );
      }, 100);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      startRef.current = null;
      setClosedSeconds(0);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [eyeState]);

  const stateColor =
    systemState === "Normal"
      ? "status-safe"
      : systemState === "Drowsy"
        ? "status-warning"
        : "status-alarm";

  const bgClass =
    systemState === "Normal"
      ? "bg-status-safe"
      : systemState === "Drowsy"
        ? "bg-status-warning"
        : "bg-status-alarm";

  const dotClass =
    systemState === "Normal"
      ? "indicator-safe"
      : systemState === "Drowsy"
        ? "indicator-warning"
        : "indicator-alarm";

  const stateLabel =
    systemState === "Normal"
      ? "NORMAL"
      : systemState === "Drowsy"
        ? "DROWSY DETECTED"
        : "⚠ ALARM";

  return (
    <div
      data-ocid="driver.status_bar"
      className={`px-4 py-3 border-t border-border flex flex-wrap items-center justify-between gap-3 transition-smooth ${bgClass}`}
    >
      {/* State */}
      <div className="flex items-center gap-2 min-w-0">
        <div className={`flex-shrink-0 ${dotClass}`} />
        <span className="text-xs text-muted-foreground font-mono">STATE</span>
        <span className={`text-sm font-bold font-display ${stateColor}`}>
          {stateLabel}
        </span>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-5 text-xs font-mono text-muted-foreground flex-wrap">
        <span data-ocid="status.speed">
          Speed{" "}
          <span className="text-foreground font-bold">
            {Math.round(currentSpeed)} km/h
          </span>
        </span>

        <span data-ocid="status.eye_state">
          Eyes{" "}
          <span
            className={`font-bold ${
              eyeState === "open" ? "status-safe" : "status-alarm"
            }`}
          >
            {eyeState === "open" ? "OPEN" : "CLOSED"}
          </span>
        </span>

        {eyeState === "closed" && closedSeconds > 0 && (
          <span
            data-ocid="status.closed_timer"
            className={`font-bold ${closedSeconds >= 3 ? "status-alarm" : closedSeconds >= 1 ? "status-warning" : "text-foreground"}`}
          >
            Closed {closedSeconds.toFixed(1)}s
          </span>
        )}

        <span data-ocid="status.alarm">
          Alarm{" "}
          <span
            className={`font-bold ${alarmActive ? "status-alarm" : "status-safe"}`}
          >
            {alarmActive ? "YES" : "No"}
          </span>
        </span>
      </div>
    </div>
  );
}
