import type { SimulatorStore } from "@/types/simulator";
import { create } from "zustand";

const INITIAL_SPEED = 70;

export const useSimulatorStore = create<SimulatorStore>((set) => ({
  eyeState: "open",
  currentSpeed: INITIAL_SPEED,
  targetSpeed: INITIAL_SPEED,
  alarmActive: false,
  systemState: "Normal",
  alarmDismissed: false,
  cameraMode: false,

  setEyeState: (state) =>
    set((prev) => {
      if (state === "open") {
        return {
          eyeState: state,
          alarmActive: false,
          alarmDismissed: false,
          systemState: "Normal",
          targetSpeed: prev.targetSpeed,
        };
      }
      return { eyeState: state };
    }),

  setTargetSpeed: (speed) => set({ targetSpeed: speed }),

  setCurrentSpeed: (speed) => set({ currentSpeed: speed }),

  setAlarmActive: (active) => set({ alarmActive: active }),

  setSystemState: (state) => set({ systemState: state }),

  setCameraMode: (active) => set({ cameraMode: active }),

  dismissAlarm: () =>
    set({
      alarmActive: false,
      alarmDismissed: true,
      systemState: "Normal",
    }),

  reset: () =>
    set({
      eyeState: "open",
      currentSpeed: INITIAL_SPEED,
      targetSpeed: INITIAL_SPEED,
      alarmActive: false,
      systemState: "Normal",
      alarmDismissed: false,
    }),
}));
