import { CameraPreview } from "@/components/CameraPreview";
import { ControlPanel } from "@/components/ControlPanel";
import { DriverVisualization } from "@/components/DriverVisualization";
import { StatusBar } from "@/components/StatusBar";
import { SystemFlowDiagram } from "@/components/SystemFlowDiagram";
import { useEyeDetection } from "@/hooks/useEyeDetection";
import { useSimulator } from "@/hooks/useSimulator";
import { useEffect, useRef } from "react";

export default function SimulatorPage() {
  // Camera-based eye detection
  const eyeDetection = useEyeDetection();

  // Pass camera eye state to simulator when camera is active
  const externalEyeState =
    eyeDetection.cameraPermission === "granted"
      ? eyeDetection.eyeState
      : undefined;

  const simulator = useSimulator({ externalEyeState });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Web Audio API buzzer — start when alarm triggers, stop when dismissed
  useEffect(() => {
    if (simulator.alarmActive) {
      if (oscillatorRef.current) return; // already playing

      const ctx = new AudioContext();
      audioCtxRef.current = ctx;

      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.type = "square";
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      oscillator.frequency.setValueAtTime(660, ctx.currentTime + 0.2);
      oscillator.frequency.setValueAtTime(880, ctx.currentTime + 0.4);
      oscillator.frequency.setValueAtTime(660, ctx.currentTime + 0.6);
      oscillator.frequency.setValueAtTime(880, ctx.currentTime + 0.8);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.05);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();

      oscillatorRef.current = oscillator;
      gainRef.current = gain;
    } else {
      if (oscillatorRef.current) {
        try {
          gainRef.current?.gain.linearRampToValueAtTime(
            0,
            audioCtxRef.current!.currentTime + 0.1,
          );
          oscillatorRef.current.stop(audioCtxRef.current!.currentTime + 0.15);
        } catch {
          // ignore if already stopped
        }
        oscillatorRef.current = null;
        gainRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    }
  }, [simulator.alarmActive]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (oscillatorRef.current) {
        try {
          oscillatorRef.current.stop();
        } catch {
          // ignore
        }
        oscillatorRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const headerDotColor =
    simulator.systemState === "Normal"
      ? "bg-[oklch(0.72_0.18_142)] animate-pulse"
      : simulator.systemState === "Drowsy"
        ? "bg-[oklch(0.82_0.20_86)]"
        : "bg-[oklch(0.55_0.22_25)] animate-pulse";

  const cameraGranted = eyeDetection.cameraPermission === "granted";

  // Manual eye toggle handler (fallback when camera is denied)
  const handleManualEyeToggle = () => {
    const current = simulator.eyeState === "open" ? "closed" : "open";
    simulator.setEyeState(current);
  };

  return (
    <div
      data-ocid="simulator.page"
      className="p-4 lg:p-6 flex flex-col gap-4 min-h-full"
    >
      {/* Top row: Driver feed + System flow + Camera */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px_280px] gap-4">
        {/* Left: Driver Visualization + Status Bar */}
        <div className="rounded-xl border border-border overflow-hidden bg-card flex flex-col">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full transition-smooth ${headerDotColor}`}
              />
              <span className="text-sm font-display font-semibold text-foreground">
                Live Driver Feed
              </span>
            </div>
            <span className="text-xs font-mono text-muted-foreground">
              CAM·01
            </span>
          </div>
          <div className="flex-1">
            <DriverVisualization
              eyeState={simulator.eyeState}
              systemState={simulator.systemState}
              currentSpeed={simulator.currentSpeed}
              alarmActive={simulator.alarmActive}
            />
          </div>
          <StatusBar
            systemState={simulator.systemState}
            currentSpeed={simulator.currentSpeed}
            eyeState={simulator.eyeState}
            alarmActive={simulator.alarmActive}
          />
        </div>

        {/* Middle: System Flow Diagram */}
        <div className="rounded-xl border border-border bg-card overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-border flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full transition-smooth ${
                simulator.systemState === "Normal"
                  ? "bg-[oklch(0.72_0.18_142)]"
                  : simulator.systemState === "Drowsy"
                    ? "bg-[oklch(0.82_0.20_86)]"
                    : "bg-[oklch(0.55_0.22_25)] animate-pulse"
              }`}
            />
            <span className="text-sm font-display font-semibold text-foreground">
              System Flow
            </span>
          </div>
          <div className="flex-1">
            <SystemFlowDiagram
              eyeState={simulator.eyeState}
              systemState={simulator.systemState}
              alarmActive={simulator.alarmActive}
            />
          </div>
        </div>

        {/* Right: Camera Preview */}
        <CameraPreview
          videoRef={eyeDetection.videoRef}
          canvasRef={eyeDetection.canvasRef}
          eyeState={cameraGranted ? eyeDetection.eyeState : simulator.eyeState}
          isDetecting={eyeDetection.isDetecting}
          cameraPermission={eyeDetection.cameraPermission}
          faceDetected={eyeDetection.faceDetected}
          earValue={eyeDetection.earValue}
          statusText={eyeDetection.statusText}
          onManualToggle={handleManualEyeToggle}
        />
      </div>

      {/* Control panel */}
      <ControlPanel
        eyeState={simulator.eyeState}
        targetSpeed={simulator.targetSpeed}
        alarmActive={simulator.alarmActive}
        systemState={simulator.systemState}
        cameraMode={true}
        cameraPermission={eyeDetection.cameraPermission}
        onEyeStateChange={simulator.setEyeState}
        onTargetSpeedChange={simulator.setTargetSpeed}
        onDismissAlarm={simulator.dismissAlarm}
        onReset={simulator.reset}
      />
    </div>
  );
}
