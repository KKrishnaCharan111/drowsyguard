export type EyeState = "open" | "closed";

export type SystemState = "Normal" | "Drowsy" | "Alarm";

export type CameraPermission = "pending" | "granted" | "denied";

export interface SimulatorState {
  eyeState: EyeState;
  currentSpeed: number;
  targetSpeed: number;
  alarmActive: boolean;
  systemState: SystemState;
  alarmDismissed: boolean;
  cameraMode: boolean;
}

export interface SimulatorActions {
  setEyeState: (state: EyeState) => void;
  setTargetSpeed: (speed: number) => void;
  dismissAlarm: () => void;
  reset: () => void;
  setCurrentSpeed: (speed: number) => void;
  setAlarmActive: (active: boolean) => void;
  setSystemState: (state: SystemState) => void;
  setCameraMode: (active: boolean) => void;
}

export type SimulatorStore = SimulatorState & SimulatorActions;

export interface FlowNode {
  id: string;
  label: string;
  sublabel: string;
  state: SystemState;
}

export interface EyeDetectionResult {
  eyeState: EyeState;
  isDetecting: boolean;
  cameraPermission: CameraPermission;
  detectionConfidence: number;
  earValue: number;
  faceDetected: boolean;
}
