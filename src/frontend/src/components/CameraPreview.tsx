import type { CameraPermission, EyeState } from "@/types/simulator";
import type { RefObject } from "react";

interface CameraPreviewProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  eyeState: EyeState;
  isDetecting: boolean;
  cameraPermission: CameraPermission;
  faceDetected: boolean;
  earValue: number;
  statusText: string;
  onManualToggle?: () => void;
}

export function CameraPreview({
  videoRef,
  canvasRef,
  eyeState,
  isDetecting,
  cameraPermission,
  faceDetected,
  earValue,
  statusText,
  onManualToggle,
}: CameraPreviewProps) {
  const eyeOpen = eyeState === "open";

  return (
    <div
      data-ocid="camera.preview.panel"
      className="rounded-xl border border-border bg-card overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full transition-smooth ${
              cameraPermission === "denied"
                ? "bg-[oklch(0.55_0.22_25)]"
                : isDetecting
                  ? "bg-[oklch(0.72_0.18_142)] animate-pulse"
                  : "bg-[oklch(0.82_0.20_86)]"
            }`}
          />
          <span className="text-sm font-display font-semibold text-foreground">
            Eye Detection Camera
          </span>
        </div>
        <span className="text-xs font-mono text-muted-foreground">
          {cameraPermission === "granted" ? "LIVE" : "OFF"}
        </span>
      </div>

      {/* Video area */}
      <div className="relative flex-1 bg-[oklch(0.10_0_0)] flex items-center justify-center overflow-hidden min-h-[180px]">
        {cameraPermission === "denied" ? (
          /* Permission denied state */
          <div
            data-ocid="camera.denied_state"
            className="flex flex-col items-center gap-3 p-6 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-[oklch(0.55_0.22_25/0.15)] flex items-center justify-center">
              <span className="text-2xl">🚫</span>
            </div>
            <p className="text-sm font-medium text-foreground">Camera Denied</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Camera access was denied. <br />
              Using manual toggle as fallback.
            </p>
            {onManualToggle && (
              <button
                type="button"
                data-ocid="camera.manual_fallback.toggle"
                onClick={onManualToggle}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg font-display font-semibold text-sm
                  border-2 transition-smooth cursor-pointer
                  ${
                    eyeOpen
                      ? "bg-[oklch(0.72_0.18_142/0.12)] border-[oklch(0.72_0.18_142/0.6)] text-[oklch(0.72_0.18_142)]"
                      : "bg-[oklch(0.55_0.22_25/0.14)] border-[oklch(0.55_0.22_25/0.7)] text-[oklch(0.55_0.22_25)]"
                  }
                `}
                aria-pressed={eyeOpen}
                aria-label={`Eye state is ${eyeState}. Click to toggle.`}
              >
                <span aria-hidden="true">{eyeOpen ? "👁" : "😴"}</span>
                {eyeOpen ? "EYES OPEN" : "EYES CLOSED"}
              </button>
            )}
            <p className="text-xs text-muted-foreground font-mono">
              Camera unavailable — manual mode
            </p>
          </div>
        ) : (
          /* Live video feed */
          <>
            <video
              ref={videoRef}
              data-ocid="camera.video_feed"
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
              aria-label="Live camera feed for eye detection"
            />
            {/* Canvas overlay for landmarks */}
            <canvas
              ref={canvasRef}
              data-ocid="camera.landmark_canvas"
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ mixBlendMode: "screen" }}
            />

            {/* Status overlay — top bar */}
            <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-2 py-1.5 bg-[oklch(0_0_0/0.6)] backdrop-blur-sm">
              <span className="text-xs font-mono text-foreground/80 flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full inline-block ${
                    isDetecting && faceDetected
                      ? "bg-[oklch(0.72_0.18_142)] animate-pulse"
                      : isDetecting
                        ? "bg-[oklch(0.82_0.20_86)]"
                        : "bg-[oklch(0.55_0.22_25)]"
                  }`}
                />
                {statusText}
              </span>
              {faceDetected && (
                <span className="text-xs font-mono text-muted-foreground">
                  EAR: {earValue.toFixed(3)}
                </span>
              )}
            </div>

            {/* Eye state badge — bottom */}
            {isDetecting && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                <div
                  data-ocid={`camera.eye_state_badge.${eyeState}`}
                  className={`px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider border transition-smooth ${
                    eyeOpen
                      ? "bg-[oklch(0.72_0.18_142/0.20)] border-[oklch(0.72_0.18_142/0.5)] text-[oklch(0.72_0.18_142)]"
                      : "bg-[oklch(0.55_0.22_25/0.25)] border-[oklch(0.55_0.22_25/0.6)] text-[oklch(0.55_0.22_25)] animate-pulse"
                  }`}
                >
                  {eyeOpen ? "● OPEN" : "● CLOSED"}
                </div>
              </div>
            )}

            {/* Loading overlay */}
            {!isDetecting && cameraPermission === "pending" && (
              <div
                data-ocid="camera.loading_state"
                className="absolute inset-0 flex items-center justify-center bg-[oklch(0.10_0_0/0.7)] backdrop-blur-sm"
              >
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-mono text-muted-foreground">
                    {statusText}
                  </span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer stats */}
      {cameraPermission === "granted" && isDetecting && (
        <div className="px-4 py-2 border-t border-border flex items-center justify-between bg-muted/20 flex-shrink-0">
          <span className="text-xs font-mono text-muted-foreground">
            {faceDetected ? "Face Tracked" : "Searching..."}
          </span>
          <span className="text-xs font-mono text-muted-foreground">
            MediaPipe FaceMesh
          </span>
        </div>
      )}
    </div>
  );
}
