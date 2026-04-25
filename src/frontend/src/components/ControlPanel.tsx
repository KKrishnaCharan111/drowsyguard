import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import type { EyeState, SystemState } from "@/types/simulator";

interface ControlPanelProps {
  eyeState: EyeState;
  targetSpeed: number;
  alarmActive: boolean;
  systemState: SystemState;
  cameraMode?: boolean;
  cameraPermission?: "pending" | "granted" | "denied";
  onEyeStateChange: (state: EyeState) => void;
  onTargetSpeedChange: (speed: number) => void;
  onDismissAlarm: () => void;
  onReset: () => void;
}

export function ControlPanel({
  eyeState,
  targetSpeed,
  alarmActive,
  systemState,
  cameraMode = false,
  cameraPermission = "pending",
  onEyeStateChange,
  onTargetSpeedChange,
  onDismissAlarm,
  onReset,
}: ControlPanelProps) {
  const eyeOpen = eyeState === "open";
  const isAlarm = systemState === "Alarm";
  const isDrowsy = systemState === "Drowsy";
  const cameraActive = cameraMode && cameraPermission === "granted";
  const cameraDenied = cameraMode && cameraPermission === "denied";

  return (
    <div
      data-ocid="control.panel"
      className="rounded-xl border border-border bg-card p-4 lg:p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
          Control Panel
        </span>
        <div className="flex-1 h-px bg-border" />
        {/* System state badges */}
        <div className="flex items-center gap-2">
          {(["Normal", "Drowsy", "Alarm"] as SystemState[]).map((s) => (
            <div
              key={s}
              data-ocid={`control.state_indicator.${s.toLowerCase()}`}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono transition-smooth ${
                systemState === s
                  ? s === "Normal"
                    ? "bg-status-safe status-safe font-bold"
                    : s === "Drowsy"
                      ? "bg-status-warning status-warning font-bold"
                      : "bg-status-alarm status-alarm font-bold animate-pulse"
                  : "text-muted-foreground"
              }`}
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  systemState === s
                    ? s === "Normal"
                      ? "bg-[oklch(0.72_0.18_142)]"
                      : s === "Drowsy"
                        ? "bg-[oklch(0.82_0.20_86)]"
                        : "bg-[oklch(0.55_0.22_25)]"
                    : "bg-muted-foreground"
                }`}
              />
              {s}
            </div>
          ))}
        </div>
      </div>

      {/* Main controls row */}
      <div className="flex flex-wrap items-center gap-5 lg:gap-8">
        {/* ── Eye State Toggle ── */}
        <div className="flex flex-col gap-2">
          <Label className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
            Eye State
          </Label>

          {cameraActive ? (
            /* Camera active — show status indicator, not manual toggle */
            <div
              data-ocid="control.camera_active_indicator"
              className="flex items-center gap-3 px-5 py-3 rounded-xl font-display font-bold text-base border-2 min-w-[160px] bg-[oklch(0.52_0.2_262/0.1)] border-[oklch(0.52_0.2_262/0.5)] text-[oklch(0.52_0.2_262)]"
            >
              <span className="text-xl leading-none" aria-hidden="true">
                📷
              </span>
              <span className="leading-tight">Camera Active</span>
            </div>
          ) : (
            /* Manual toggle — shown when camera denied or in manual mode */
            <button
              type="button"
              data-ocid="control.eye_state.toggle"
              onClick={() => onEyeStateChange(eyeOpen ? "closed" : "open")}
              aria-pressed={eyeOpen}
              aria-label={`Eye state is ${eyeState}. Click to toggle.`}
              className={`
                relative flex items-center gap-3 px-5 py-3 rounded-xl font-display font-bold text-base
                border-2 transition-smooth cursor-pointer select-none min-w-[160px]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                ${
                  eyeOpen
                    ? "bg-[oklch(0.72_0.18_142/0.12)] border-[oklch(0.72_0.18_142/0.6)] text-[oklch(0.72_0.18_142)] hover:bg-[oklch(0.72_0.18_142/0.20)]"
                    : "bg-[oklch(0.55_0.22_25/0.14)] border-[oklch(0.55_0.22_25/0.7)] text-[oklch(0.55_0.22_25)] hover:bg-[oklch(0.55_0.22_25/0.22)]"
                }
              `}
            >
              <span className="text-xl leading-none" aria-hidden="true">
                {eyeOpen ? "👁" : "😴"}
              </span>
              <span className="leading-tight">
                {eyeOpen ? "EYES OPEN" : "EYES CLOSED"}
              </span>
            </button>
          )}

          <p className="text-xs text-muted-foreground font-mono">
            {cameraActive
              ? "Controlled by live camera"
              : cameraDenied
                ? "Camera unavailable — manual mode"
                : eyeOpen
                  ? "Click to simulate closure"
                  : "Alarm triggers at 3s"}
          </p>
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-16 bg-border flex-shrink-0" />

        {/* ── Speed Slider ── */}
        <div className="flex flex-col gap-2 flex-1 min-w-[200px]">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="speed-slider"
              className="text-xs font-mono text-muted-foreground uppercase tracking-widest"
            >
              Simulated Speed
            </Label>
            <span
              data-ocid="control.speed.display"
              className="text-sm font-bold font-mono text-foreground bg-muted px-2.5 py-0.5 rounded-md tabular-nums"
            >
              {targetSpeed} km/h
            </span>
          </div>
          <Slider
            id="speed-slider"
            data-ocid="control.speed.slider"
            min={0}
            max={120}
            step={5}
            value={[targetSpeed]}
            onValueChange={([val]) => onTargetSpeedChange(val)}
            className="w-full"
            aria-label="Target speed in km/h"
          />
          <div className="flex justify-between text-xs text-muted-foreground font-mono">
            <span>0</span>
            <span>60</span>
            <span>120 km/h</span>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-16 bg-border flex-shrink-0" />

        {/* ── Action Buttons ── */}
        <div className="flex flex-col gap-2 min-w-[140px]">
          {alarmActive && (
            <Button
              data-ocid="control.alarm_dismiss.button"
              onClick={onDismissAlarm}
              className="font-display font-semibold bg-[oklch(0.55_0.22_25)] hover:bg-[oklch(0.50_0.22_25)] text-white border-0 transition-smooth"
              aria-label="Dismiss drowsiness alarm"
            >
              ⚠ Dismiss Alarm
            </Button>
          )}
          <Button
            data-ocid="control.reset.button"
            variant="outline"
            onClick={onReset}
            className="font-display font-medium border-border hover:border-primary transition-smooth"
            aria-label="Reset simulator to initial state"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Alarm warning banner */}
      {alarmActive && (
        <div
          data-ocid="control.alarm_banner"
          className="mt-4 rounded-xl px-4 py-3 flex items-center gap-3 bg-status-alarm border border-[oklch(0.55_0.22_25/0.5)]"
          role="alert"
          aria-live="assertive"
          style={{
            animation: "alarm-flash 0.5s ease-in-out infinite alternate",
          }}
        >
          <div className="indicator-alarm flex-shrink-0" />
          <span className="text-sm font-semibold status-alarm leading-snug">
            ⚠ DROWSINESS ALARM — Eyes closed &gt;3 seconds. Braking initiated.
          </span>
          <button
            type="button"
            data-ocid="control.alarm_dismiss_inline.button"
            onClick={onDismissAlarm}
            className="ml-auto text-sm text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-muted/40 flex-shrink-0"
            aria-label="Dismiss alarm"
          >
            ✕
          </button>
        </div>
      )}

      {/* Hint when drowsy but not yet alarm */}
      {isDrowsy && !isAlarm && (
        <output
          data-ocid="control.drowsy_hint"
          className="mt-3 rounded-lg px-4 py-2.5 flex items-center gap-2 bg-status-warning border border-[oklch(0.82_0.20_86/0.4)]"
          aria-live="polite"
        >
          <div className="indicator-warning flex-shrink-0" />
          <span className="text-sm font-medium status-warning">
            {cameraActive
              ? "Drowsiness detected via camera — alarm triggers in 1s"
              : "Drowsiness detected — keep eyes closed to trigger alarm sequence"}
          </span>
        </output>
      )}
    </div>
  );
}
