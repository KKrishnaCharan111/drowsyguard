import type { EyeState, SystemState } from "@/types/simulator";

interface SystemFlowDiagramProps {
  eyeState: EyeState;
  systemState: SystemState;
  alarmActive: boolean;
}

const SAFE_GREEN = "oklch(0.72 0.18 142)";
const WARN_YELLOW = "oklch(0.82 0.20 86)";
const ALARM_RED = "oklch(0.55 0.22 25)";
const LOGIC_BLUE = "oklch(0.52 0.20 262)";

/** Maps a raw oklch color string to the appropriate status-* CSS class */
function colorToStatusClass(color: string): string {
  if (color === SAFE_GREEN) return "status-safe";
  if (color === WARN_YELLOW) return "status-warning";
  if (color === ALARM_RED) return "status-alarm";
  // logic-blue: use a primary-tinted class; fall back to primary text
  return "text-primary";
}

export function SystemFlowDiagram({
  eyeState,
  systemState,
  alarmActive,
}: SystemFlowDiagramProps) {
  const isNormal = systemState === "Normal";
  const isDrowsy = systemState === "Drowsy";
  const isAlarm = systemState === "Alarm";

  const eyeNodeColor =
    eyeState === "open" ? SAFE_GREEN : isDrowsy ? WARN_YELLOW : ALARM_RED;
  const logicNodeColor = isAlarm
    ? ALARM_RED
    : isDrowsy
      ? WARN_YELLOW
      : LOGIC_BLUE;
  const actuatorNodeColor = isAlarm
    ? ALARM_RED
    : isDrowsy
      ? WARN_YELLOW
      : SAFE_GREEN;

  const arrowColor = isAlarm
    ? ALARM_RED
    : isDrowsy
      ? WARN_YELLOW
      : "oklch(0.45 0 0)";
  const flowStrength = isAlarm ? 1 : isDrowsy ? 0.75 : 0.35;
  const arrowAnimated1 = !isNormal; // eyes→logic always active when not normal
  const arrowAnimated2 = isAlarm; // logic→actuator only on alarm

  const badgeLabel = isAlarm ? "ALARM" : isDrowsy ? "WARN" : "Safe";
  const badgeFill = isAlarm
    ? "oklch(0.55 0.22 25 / 0.25)"
    : isDrowsy
      ? "oklch(0.82 0.20 86 / 0.20)"
      : "oklch(0.72 0.18 142 / 0.18)";

  return (
    <div
      data-ocid="flow.diagram.panel"
      className="p-5 flex flex-col gap-4 h-full"
    >
      <p className="text-xs text-muted-foreground leading-relaxed">
        Real-time signal path: camera sensor → detection algorithm → safety
        actuators.
      </p>

      {/* SVG Flow */}
      <div className="flex-1 flex items-center justify-center">
        <svg
          viewBox="0 0 380 260"
          className="w-full"
          role="img"
          aria-label="System flow: Eye sensor feeds logic gate which controls buzzer and brake actuator"
        >
          <title>
            System flow diagram — eye sensor through logic to actuator
          </title>

          {/* Legend */}
          <g transform="translate(8, 8)">
            <LegendDot color={SAFE_GREEN} label="Safe" x={0} />
            <LegendDot color={WARN_YELLOW} label="Warning" x={68} />
            <LegendDot color={ALARM_RED} label="Alarm" x={158} />
          </g>

          {/* ── Node 1: Eye Sensor ── */}
          <NodeBox
            x={10}
            y={70}
            width={98}
            height={78}
            label="EYE SENSOR"
            sublabel="Camera"
            stateText={eyeState === "open" ? "DETECTING" : "CLOSED"}
            nodeColor={eyeNodeColor}
            badgeFill={badgeFill}
            badgeLabel={badgeLabel}
            badgeColor={eyeNodeColor}
            pulsing={!isNormal}
            dataOcid="flow.eyes.node"
          />

          {/* Arrow 1 */}
          <FlowArrow
            x1={108}
            y1={109}
            x2={148}
            y2={109}
            color={arrowColor}
            animated={arrowAnimated1}
            strength={flowStrength}
            markerId="arrow-1"
          />

          {/* ── Node 2: Logic Module ── */}
          <NodeBox
            x={148}
            y={70}
            width={100}
            height={78}
            label="LOGIC MODULE"
            sublabel="Detection"
            stateText={
              isAlarm ? "TRIGGERED" : isDrowsy ? "DETECTING" : "MONITORING"
            }
            nodeColor={logicNodeColor}
            badgeFill={badgeFill}
            badgeLabel={badgeLabel}
            badgeColor={logicNodeColor}
            pulsing={isDrowsy || isAlarm}
            dataOcid="flow.logic.node"
          />

          {/* Arrow 2 */}
          <FlowArrow
            x1={248}
            y1={109}
            x2={288}
            y2={109}
            color={arrowColor}
            animated={arrowAnimated2}
            strength={flowStrength}
            markerId="arrow-2"
          />

          {/* ── Node 3: Buzzer/Brake ── */}
          <NodeBox
            x={288}
            y={70}
            width={82}
            height={78}
            label="BUZZER/BRAKE"
            sublabel="Actuator"
            stateText={alarmActive ? "ACTIVE" : "STANDBY"}
            nodeColor={actuatorNodeColor}
            badgeFill={badgeFill}
            badgeLabel={badgeLabel}
            badgeColor={actuatorNodeColor}
            pulsing={isAlarm}
            dataOcid="flow.actuator.node"
          />

          {/* Feedback loop arc when alarm */}
          <g
            opacity={isAlarm ? 1 : 0.25}
            style={{ transition: "opacity 0.5s ease" }}
          >
            <path
              d="M370 148 Q370 215 199 225 Q60 225 10 148"
              fill="none"
              stroke={ALARM_RED}
              strokeWidth="1.5"
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
            <polygon points="10,148 4,143 4,153" fill={ALARM_RED} />
            <text
              x="190"
              y="244"
              textAnchor="middle"
              fill={ALARM_RED}
              fontSize="8.5"
              fontFamily="monospace"
              opacity={isAlarm ? 0.9 : 0.5}
            >
              ↩ Feedback: Wake-up Alert
            </text>
          </g>
        </svg>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        <FlowStat
          label="Eye State"
          value={eyeState === "open" ? "OPEN" : "CLOSED"}
          color={eyeNodeColor}
          ocid="flow.eye_state.stat"
        />
        <FlowStat
          label="Detection"
          value={systemState.toUpperCase()}
          color={logicNodeColor}
          ocid="flow.detection.stat"
        />
        <FlowStat
          label="Actuator"
          value={alarmActive ? "ACTIVE" : "IDLE"}
          color={actuatorNodeColor}
          ocid="flow.actuator.stat"
        />
      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────

interface NodeBoxProps {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  sublabel: string;
  stateText: string;
  nodeColor: string;
  badgeFill: string;
  badgeLabel: string;
  badgeColor: string;
  pulsing: boolean;
  dataOcid: string;
}

function NodeBox({
  x,
  y,
  width,
  height,
  label,
  sublabel,
  stateText,
  nodeColor,
  badgeFill,
  badgeLabel,
  badgeColor,
  pulsing,
  dataOcid,
}: NodeBoxProps) {
  const cx = x + width / 2;
  return (
    <g data-ocid={dataOcid}>
      {/* Outer glow when pulsing */}
      {pulsing && (
        <rect
          x={x - 4}
          y={y - 4}
          width={width + 8}
          height={height + 8}
          rx="12"
          fill="none"
          stroke={nodeColor}
          strokeWidth="2"
          strokeOpacity="0.35"
          style={{ animation: "flow-pulse 1.1s ease-in-out infinite" }}
        />
      )}
      {/* Card body */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="9"
        fill="oklch(0.16 0 0)"
        stroke={nodeColor}
        strokeWidth="1.5"
        strokeOpacity="0.65"
      />
      {/* Status badge on top */}
      <rect
        x={cx - 22}
        y={y - 11}
        width={44}
        height={16}
        rx="8"
        fill={badgeFill}
        stroke={badgeColor}
        strokeWidth="1"
        strokeOpacity="0.5"
      />
      <text
        x={cx}
        y={y - 0.5}
        textAnchor="middle"
        fill={badgeColor}
        fontSize="7.5"
        fontFamily="monospace"
        fontWeight="bold"
        letterSpacing="0.04em"
      >
        {badgeLabel}
      </text>
      {/* Main label */}
      <text
        x={cx}
        y={y + 26}
        textAnchor="middle"
        fill="oklch(0.92 0 0)"
        fontSize="9.5"
        fontFamily="monospace"
        fontWeight="bold"
        letterSpacing="0.05em"
      >
        {label}
      </text>
      {/* Sub-label */}
      <text
        x={cx}
        y={y + 41}
        textAnchor="middle"
        fill="oklch(0.52 0 0)"
        fontSize="8"
        fontFamily="monospace"
      >
        ({sublabel})
      </text>
      {/* State text */}
      <text
        x={cx}
        y={y + 58}
        textAnchor="middle"
        fill={nodeColor}
        fontSize="8"
        fontFamily="monospace"
        fontWeight="600"
        opacity="0.85"
      >
        {stateText}
      </text>
    </g>
  );
}

interface FlowArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  animated: boolean;
  strength: number;
  markerId: string;
}

function FlowArrow({
  x1,
  y1,
  x2,
  y2,
  color,
  animated,
  strength,
  markerId,
}: FlowArrowProps) {
  return (
    <g opacity={0.25 + strength * 0.75}>
      <defs>
        <marker
          id={markerId}
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L0,6 L8,3 z" fill={color} />
        </marker>
      </defs>
      <line
        x1={x1}
        y1={y1}
        x2={x2 - 8}
        y2={y2}
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        markerEnd={`url(#${markerId})`}
        strokeDasharray={animated ? "6 3" : undefined}
        style={
          animated ? { animation: "dash-move 0.7s linear infinite" } : undefined
        }
      />
    </g>
  );
}

function LegendDot({
  color,
  label,
  x,
}: { color: string; label: string; x: number }) {
  return (
    <g transform={`translate(${x}, 0)`}>
      <circle cx="5" cy="5" r="3.5" fill={color} opacity="0.9" />
      <text
        x="14"
        y="9"
        fill="oklch(0.52 0 0)"
        fontSize="8.5"
        fontFamily="monospace"
      >
        {label}
      </text>
    </g>
  );
}

function FlowStat({
  label,
  value,
  color,
  ocid,
}: { label: string; value: string; color: string; ocid: string }) {
  return (
    <div
      data-ocid={ocid}
      className="bg-muted/40 rounded-lg p-2.5 text-center border border-border/50"
    >
      <div className="text-xs text-muted-foreground font-mono mb-1 truncate">
        {label}
      </div>
      <div
        className={`text-xs font-bold font-mono transition-smooth truncate ${colorToStatusClass(color)}`}
      >
        {value}
      </div>
    </div>
  );
}
