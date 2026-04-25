import { useSimulatorStore } from "@/store/simulatorStore";
import type { EyeState } from "@/types/simulator";
import { useCallback, useEffect, useRef } from "react";

const ALARM_THRESHOLD_MS = 3000;
const SPEED_DECREASE_RATE = 2; // km/h per second when eyes closed
const SPEED_APPROACH_RATE = 0.1; // lerp factor for speed recovery

interface UseSimulatorOptions {
  /** When provided, overrides auto-blink with the external eye state from camera. */
  externalEyeState?: EyeState;
}

export function useSimulator(options: UseSimulatorOptions = {}) {
  const store = useSimulatorStore();
  const { externalEyeState } = options;
  const cameraMode = !!externalEyeState;

  const closedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blinkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(performance.now());
  const closedDurationRef = useRef<number>(0);
  const blinkIdRef = useRef<number>(0);

  // Schedule next auto-blink (random 3–5s interval) — only used in manual mode
  const scheduleNextBlink = useCallback(() => {
    if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current);
    const delay = 3000 + Math.random() * 2000;
    blinkTimerRef.current = setTimeout(() => {
      const { eyeState, setEyeState } = useSimulatorStore.getState();
      if (eyeState === "open") {
        blinkIdRef.current += 1;
        const thisBlink = blinkIdRef.current;
        setEyeState("closed");
        setTimeout(() => {
          if (blinkIdRef.current !== thisBlink) return;
          const current = useSimulatorStore.getState();
          if (current.eyeState === "closed") {
            current.setEyeState("open");
            scheduleNextBlink();
          }
        }, 150);
      }
    }, delay);
  }, []);

  // Sync external eye state from camera into the store
  useEffect(() => {
    if (!cameraMode || externalEyeState === undefined) return;
    const current = useSimulatorStore.getState();
    if (current.eyeState !== externalEyeState) {
      current.setEyeState(externalEyeState);
    }
  }, [externalEyeState, cameraMode]);

  // Main simulation tick
  const tick = useCallback((now: number) => {
    const dt = (now - lastTickRef.current) / 1000; // seconds
    lastTickRef.current = now;

    const {
      eyeState,
      currentSpeed,
      targetSpeed,
      alarmDismissed,
      alarmActive,
      setCurrentSpeed,
      setAlarmActive,
      setSystemState,
    } = useSimulatorStore.getState();

    if (eyeState === "closed") {
      closedDurationRef.current += dt;

      // Gradually reduce speed
      const newSpeed = Math.max(0, currentSpeed - SPEED_DECREASE_RATE * dt);
      setCurrentSpeed(newSpeed);

      // Update system state based on closed duration
      if (closedDurationRef.current >= ALARM_THRESHOLD_MS / 1000) {
        if (!alarmActive && !alarmDismissed) {
          setAlarmActive(true);
          setSystemState("Alarm");
        }
      } else if (closedDurationRef.current >= 1.0) {
        setSystemState("Drowsy");
      }
    } else {
      // Eyes open — reset closed duration counter
      closedDurationRef.current = 0;

      if (!alarmActive) {
        // Recover speed smoothly toward target
        const diff = targetSpeed - currentSpeed;
        if (Math.abs(diff) > 0.5) {
          const newSpeed = currentSpeed + diff * SPEED_APPROACH_RATE;
          setCurrentSpeed(newSpeed);
        } else {
          setCurrentSpeed(targetSpeed);
        }
      }
    }

    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  // Start/stop rAF loop
  useEffect(() => {
    lastTickRef.current = performance.now();
    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [tick]);

  // Auto-blink scheduling — only active in manual mode
  useEffect(() => {
    if (cameraMode) {
      // Camera is driving eye state — cancel any pending auto-blinks
      if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current);
      return;
    }
    if (store.eyeState === "open") {
      scheduleNextBlink();
    } else {
      if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current);
    }
    return () => {
      if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current);
    };
  }, [store.eyeState, scheduleNextBlink, cameraMode]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (closedTimerRef.current) clearTimeout(closedTimerRef.current);
      if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current);
    };
  }, []);

  return store;
}
