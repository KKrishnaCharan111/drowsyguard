import type { CameraPermission, EyeState } from "@/types/simulator";
import { useCallback, useEffect, useRef, useState } from "react";

// Eye Aspect Ratio threshold — below this value = closed
const EAR_CLOSED_THRESHOLD = 0.25;
// Blink debounce: eyes must be closed for this long before counting as "closed"
const BLINK_DEBOUNCE_MS = 500;

// MediaPipe FaceMesh landmark indices for left and right eyes
// Left eye (from viewer perspective): 362, 385, 387, 263, 373, 380
// Right eye (from viewer perspective): 33, 160, 158, 133, 153, 144
const LEFT_EYE_INDICES = [362, 385, 387, 263, 373, 380];
const RIGHT_EYE_INDICES = [33, 160, 158, 133, 153, 144];

function euclidean(
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

// Eye Aspect Ratio: (|p2-p6| + |p3-p5|) / (2 * |p1-p4|)
function calcEAR(
  pts: Array<{ x: number; y: number }>,
  indices: number[],
): number {
  const [p1, p2, p3, p4, p5, p6] = indices.map((i) => pts[i]);
  if (!p1 || !p2 || !p3 || !p4 || !p5 || !p6) return 1;
  const vert1 = euclidean(p2, p6);
  const vert2 = euclidean(p3, p5);
  const horiz = euclidean(p1, p4);
  if (horiz === 0) return 1;
  return (vert1 + vert2) / (2 * horiz);
}

// Declare MediaPipe types (loaded via CDN)
declare global {
  interface Window {
    FaceMesh: new (config: {
      locateFile: (f: string) => string;
    }) => FaceMeshInstance;
    Camera: new (
      video: HTMLVideoElement,
      config: {
        onFrame: () => Promise<void>;
        width: number;
        height: number;
      },
    ) => { start: () => void; stop: () => void };
  }
}

interface FaceMeshResults {
  multiFaceLandmarks?: Array<Array<{ x: number; y: number; z: number }>>;
  image?: CanvasImageSource;
}

interface FaceMeshInstance {
  setOptions: (opts: {
    maxNumFaces: number;
    refineLandmarks: boolean;
    minDetectionConfidence: number;
    minTrackingConfidence: number;
  }) => Promise<void>;
  onResults: (cb: (results: FaceMeshResults) => void) => void;
  send: (input: { image: HTMLVideoElement }) => Promise<void>;
  close: () => void;
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.crossOrigin = "anonymous";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

export interface UseEyeDetectionReturn {
  eyeState: EyeState;
  isDetecting: boolean;
  cameraPermission: CameraPermission;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  detectionConfidence: number;
  earValue: number;
  faceDetected: boolean;
  statusText: string;
}

export function useEyeDetection(): UseEyeDetectionReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const faceMeshRef = useRef<FaceMeshInstance | null>(null);
  const cameraInstanceRef = useRef<{
    start: () => void;
    stop: () => void;
  } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const closedSinceRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const [eyeState, setEyeState] = useState<EyeState>("open");
  const [isDetecting, setIsDetecting] = useState(false);
  const [cameraPermission, setCameraPermission] =
    useState<CameraPermission>("pending");
  const [detectionConfidence, setDetectionConfidence] = useState(0);
  const [earValue, setEarValue] = useState(1);
  const [faceDetected, setFaceDetected] = useState(false);
  const [statusText, setStatusText] = useState("Initializing...");

  const drawLandmarks = useCallback(
    (
      landmarks: Array<{ x: number; y: number; z: number }>,
      width: number,
      height: number,
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = width;
      canvas.height = height;
      ctx.clearRect(0, 0, width, height);

      // Draw face mesh connections (simplified — eyes, mouth outline, face oval)
      const eyeConnections = [
        ...LEFT_EYE_INDICES.map(
          (i, j) =>
            [i, LEFT_EYE_INDICES[(j + 1) % LEFT_EYE_INDICES.length]] as [
              number,
              number,
            ],
        ),
        ...RIGHT_EYE_INDICES.map(
          (i, j) =>
            [i, RIGHT_EYE_INDICES[(j + 1) % RIGHT_EYE_INDICES.length]] as [
              number,
              number,
            ],
        ),
      ];

      ctx.strokeStyle = "oklch(0.72 0.18 142)";
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.85;

      for (const [a, b] of eyeConnections) {
        const ptA = landmarks[a];
        const ptB = landmarks[b];
        if (!ptA || !ptB) continue;
        ctx.beginPath();
        ctx.moveTo(ptA.x * width, ptA.y * height);
        ctx.lineTo(ptB.x * width, ptB.y * height);
        ctx.stroke();
      }

      // Draw dots on eye landmarks
      ctx.fillStyle = "oklch(0.72 0.18 142)";
      ctx.globalAlpha = 1;
      for (const idx of [...LEFT_EYE_INDICES, ...RIGHT_EYE_INDICES]) {
        const pt = landmarks[idx];
        if (!pt) continue;
        ctx.beginPath();
        ctx.arc(pt.x * width, pt.y * height, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    [],
  );

  const handleResults = useCallback(
    (results: FaceMeshResults) => {
      if (!mountedRef.current) return;

      const landmarks = results.multiFaceLandmarks?.[0];

      if (!landmarks || landmarks.length === 0) {
        setFaceDetected(false);
        setStatusText("No Face Detected");
        setDetectionConfidence(0);
        closedSinceRef.current = null;
        setEyeState("open");
        // Clear canvas
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext("2d");
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
        return;
      }

      setFaceDetected(true);
      setStatusText("Analyzing...");

      const video = videoRef.current;
      const w = video?.videoWidth ?? 320;
      const h = video?.videoHeight ?? 240;

      drawLandmarks(landmarks, w, h);

      const leftEAR = calcEAR(landmarks, LEFT_EYE_INDICES);
      const rightEAR = calcEAR(landmarks, RIGHT_EYE_INDICES);
      const avgEAR = (leftEAR + rightEAR) / 2;

      setEarValue(Number(avgEAR.toFixed(3)));
      setDetectionConfidence(
        Math.min(1, Math.max(0, (avgEAR / EAR_CLOSED_THRESHOLD) * 0.5)),
      );

      const now = performance.now();

      if (avgEAR < EAR_CLOSED_THRESHOLD) {
        // Eyes appear closed
        if (closedSinceRef.current === null) {
          closedSinceRef.current = now;
        }
        const closedFor = now - closedSinceRef.current;
        if (closedFor >= BLINK_DEBOUNCE_MS) {
          setEyeState("closed");
          setStatusText("Eyes Closed ⚠");
        }
      } else {
        // Eyes open — reset
        closedSinceRef.current = null;
        setEyeState("open");
        setStatusText("Camera Active");
      }
    },
    [drawLandmarks],
  );

  const startCamera = useCallback(async () => {
    try {
      // Request camera permission first
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.playsInline = true;
        await videoRef.current.play();
      }

      setCameraPermission("granted");
      setStatusText("Loading AI model...");

      // Load MediaPipe scripts from CDN
      await loadScript(
        "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh.js",
      );
      await loadScript(
        "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3.1640029074/camera_utils.js",
      );

      if (!mountedRef.current) return;

      const faceMesh = new window.FaceMesh({
        locateFile: (file: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/${file}`,
      });

      await faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      faceMesh.onResults(handleResults);
      faceMeshRef.current = faceMesh;

      if (!mountedRef.current || !videoRef.current) return;

      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          if (videoRef.current && faceMeshRef.current) {
            await faceMeshRef.current.send({ image: videoRef.current });
          }
        },
        width: 320,
        height: 240,
      });

      cameraInstanceRef.current = camera;
      camera.start();
      setIsDetecting(true);
      setStatusText("Camera Active");
    } catch (err) {
      if (!mountedRef.current) return;
      const error = err as Error;
      if (
        error.name === "NotAllowedError" ||
        error.name === "PermissionDeniedError"
      ) {
        setCameraPermission("denied");
        setStatusText("Camera Denied");
      } else {
        setStatusText("Camera Error");
        console.error("Eye detection error:", error);
      }
    }
  }, [handleResults]);

  useEffect(() => {
    mountedRef.current = true;
    startCamera();

    return () => {
      mountedRef.current = false;
      // Stop MediaPipe camera
      if (cameraInstanceRef.current) {
        try {
          cameraInstanceRef.current.stop();
        } catch {
          // ignore
        }
        cameraInstanceRef.current = null;
      }
      // Stop video stream tracks
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
        streamRef.current = null;
      }
      // Close FaceMesh
      if (faceMeshRef.current) {
        try {
          faceMeshRef.current.close();
        } catch {
          // ignore
        }
        faceMeshRef.current = null;
      }
    };
  }, [startCamera]);

  return {
    eyeState,
    isDetecting,
    cameraPermission,
    videoRef,
    canvasRef,
    detectionConfidence,
    earValue,
    faceDetected,
    statusText,
  };
}
