import type { EyeState, SystemState } from "@/types/simulator";

interface DriverVisualizationProps {
  eyeState: EyeState;
  systemState: SystemState;
  currentSpeed: number;
  alarmActive: boolean;
}

export function DriverVisualization({
  eyeState,
  systemState,
  currentSpeed,
  alarmActive,
}: DriverVisualizationProps) {
  const eyeOpen = eyeState === "open";
  const isAlarm = systemState === "Alarm";
  const isDrowsy = systemState === "Drowsy";
  const isDrowsyOrAlarm = isDrowsy || isAlarm;

  // Scan ring color shifts with state
  const scanStroke = isAlarm
    ? "oklch(0.55 0.22 25)"
    : isDrowsy
      ? "oklch(0.82 0.20 86)"
      : "oklch(0.72 0.18 142)";

  // Speed color: green → yellow → red
  const speedNorm = Math.min(currentSpeed / 120, 1);
  const speedColor =
    speedNorm > 0.6
      ? "oklch(0.72 0.18 142)"
      : speedNorm > 0.3
        ? "oklch(0.82 0.20 86)"
        : "oklch(0.55 0.22 25)";

  return (
    <div
      data-ocid="driver.visualization.panel"
      className="relative flex items-center justify-center p-4 transition-smooth"
      style={{ minHeight: 340 }}
    >
      {/* Alarm flash overlay */}
      {alarmActive && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            animation: "alarm-flash 0.5s ease-in-out infinite alternate",
            background: "oklch(0.55 0.22 25 / 0.07)",
          }}
          aria-hidden="true"
        />
      )}

      <svg
        viewBox="0 0 300 340"
        className={`w-full max-w-xs transition-smooth ${alarmActive ? "car-shake" : ""}`}
        aria-label={`Animated driver, eyes ${eyeState}, system state ${systemState}`}
        role="img"
      >
        <title>{`Driver visualization — eyes ${eyeState}, state ${systemState}`}</title>

        {/* ── Car Interior ── */}
        {/* Main cabin dark background */}
        <rect
          x="10"
          y="55"
          width="280"
          height="275"
          rx="14"
          fill="oklch(0.10 0 0)"
        />
        {/* Upper headliner */}
        <rect
          x="10"
          y="55"
          width="280"
          height="75"
          rx="14"
          fill="oklch(0.13 0.01 220)"
        />
        {/* Windshield reflection */}
        <ellipse
          cx="150"
          cy="78"
          rx="115"
          ry="26"
          fill="oklch(0.22 0.04 220 / 0.25)"
        />
        {/* A-pillar left */}
        <path d="M10 55 L10 130 L30 110 L30 55 Z" fill="oklch(0.14 0 0)" />
        {/* A-pillar right */}
        <path d="M290 55 L290 130 L270 110 L270 55 Z" fill="oklch(0.14 0 0)" />

        {/* Dashboard */}
        <rect
          x="10"
          y="285"
          width="280"
          height="45"
          rx="8"
          fill="oklch(0.12 0 0)"
        />
        {/* Dash accent strip */}
        <rect
          x="10"
          y="283"
          width="280"
          height="4"
          rx="0"
          fill="oklch(0.20 0.04 262 / 0.6)"
        />

        {/* Steering wheel */}
        <circle
          cx="150"
          cy="316"
          r="36"
          fill="none"
          stroke="oklch(0.28 0 0)"
          strokeWidth="10"
        />
        <circle cx="150" cy="316" r="11" fill="oklch(0.22 0 0)" />
        <line
          x1="150"
          y1="280"
          x2="150"
          y2="305"
          stroke="oklch(0.28 0 0)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <line
          x1="114"
          y1="316"
          x2="139"
          y2="316"
          stroke="oklch(0.28 0 0)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <line
          x1="161"
          y1="316"
          x2="186"
          y2="316"
          stroke="oklch(0.28 0 0)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Speedometer pod */}
        <rect
          x="48"
          y="289"
          width="64"
          height="34"
          rx="6"
          fill="oklch(0.15 0 0)"
          stroke="oklch(0.22 0 0)"
          strokeWidth="1"
        />
        <text
          x="80"
          y="302"
          textAnchor="middle"
          fill="oklch(0.50 0 0)"
          fontSize="7"
          fontFamily="monospace"
          letterSpacing="0.06em"
        >
          SPEED
        </text>
        <text
          x="80"
          y="316"
          textAnchor="middle"
          fill={speedColor}
          fontSize="11"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {Math.round(currentSpeed)}
        </text>

        {/* RPM pod */}
        <rect
          x="188"
          y="289"
          width="64"
          height="34"
          rx="6"
          fill="oklch(0.15 0 0)"
          stroke="oklch(0.22 0 0)"
          strokeWidth="1"
        />
        <text
          x="220"
          y="302"
          textAnchor="middle"
          fill="oklch(0.50 0 0)"
          fontSize="7"
          fontFamily="monospace"
          letterSpacing="0.06em"
        >
          km/h
        </text>
        <text
          x="220"
          y="316"
          textAnchor="middle"
          fill="oklch(0.52 0.20 262)"
          fontSize="9"
          fontFamily="monospace"
        >
          {currentSpeed > 0
            ? `${Math.round(((currentSpeed * 18) / 5 / 100) * 3)}K`
            : "0K"}
        </text>

        {/* Seatbelt */}
        <path
          d="M185 125 Q200 180 175 285"
          fill="none"
          stroke="oklch(0.45 0.10 86)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* ── Body ── */}
        {/* Shirt / torso */}
        <ellipse
          cx="150"
          cy="248"
          rx="58"
          ry="50"
          fill="oklch(0.45 0.12 232)"
        />
        {/* Collar shadow */}
        <ellipse
          cx="150"
          cy="205"
          rx="22"
          ry="8"
          fill="oklch(0.40 0.12 232 / 0.8)"
        />
        {/* Neck */}
        <rect
          x="138"
          y="188"
          width="24"
          height="24"
          rx="8"
          fill="oklch(0.74 0.09 55)"
        />

        {/* ── Head group — droops when drowsy/alarm ── */}
        <g
          style={{
            transformOrigin: "150px 210px",
            transform: isDrowsyOrAlarm ? "rotate(7deg)" : "rotate(0deg)",
            transition: "transform 0.8s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          {/* Head */}
          <ellipse
            cx="150"
            cy="155"
            rx="46"
            ry="52"
            fill="oklch(0.74 0.09 55)"
          />
          {/* Hair top */}
          <ellipse
            cx="150"
            cy="107"
            rx="44"
            ry="21"
            fill="oklch(0.34 0.06 40)"
          />
          <rect
            x="106"
            y="107"
            width="88"
            height="18"
            fill="oklch(0.34 0.06 40)"
          />
          {/* Hair sides */}
          <rect
            x="104"
            y="107"
            width="12"
            height="40"
            rx="4"
            fill="oklch(0.34 0.06 40)"
          />
          <rect
            x="184"
            y="107"
            width="12"
            height="40"
            rx="4"
            fill="oklch(0.34 0.06 40)"
          />
          {/* Ears */}
          <ellipse
            cx="104"
            cy="158"
            rx="8"
            ry="12"
            fill="oklch(0.70 0.08 55)"
          />
          <ellipse
            cx="196"
            cy="158"
            rx="8"
            ry="12"
            fill="oklch(0.70 0.08 55)"
          />

          {/* Face scan overlay */}
          <rect
            x="112"
            y="130"
            width="76"
            height="60"
            rx="6"
            fill={`${scanStroke.replace(")", " / 0.06)")}`}
            stroke={scanStroke}
            strokeWidth="1.5"
            strokeOpacity="0.8"
            style={{
              animation: isAlarm
                ? "scan-alarm 0.5s ease-in-out infinite alternate"
                : "none",
            }}
          />
          {/* Corner dots */}
          {(
            [
              [112, 130, "tl"],
              [188, 130, "tr"],
              [112, 190, "bl"],
              [188, 190, "br"],
            ] as [number, number, string][]
          ).map(([cx, cy, corner]) => (
            <circle
              key={corner}
              cx={cx}
              cy={cy}
              r="2.5"
              fill={scanStroke}
              opacity="0.85"
            />
          ))}

          {/* ── Glasses ── */}
          {/* Frame left */}
          <rect
            x="114"
            y="148"
            width="30"
            height="20"
            rx="5"
            fill="none"
            stroke="oklch(0.18 0 0)"
            strokeWidth="2.5"
          />
          {/* Frame right */}
          <rect
            x="155"
            y="148"
            width="30"
            height="20"
            rx="5"
            fill="none"
            stroke="oklch(0.18 0 0)"
            strokeWidth="2.5"
          />
          {/* Bridge */}
          <line
            x1="144"
            y1="158"
            x2="155"
            y2="158"
            stroke="oklch(0.18 0 0)"
            strokeWidth="2"
          />
          {/* Arms */}
          <line
            x1="185"
            y1="158"
            x2="196"
            y2="156"
            stroke="oklch(0.18 0 0)"
            strokeWidth="2"
          />
          <line
            x1="114"
            y1="158"
            x2="104"
            y2="156"
            stroke="oklch(0.18 0 0)"
            strokeWidth="2"
          />
          {/* Lens tint */}
          <rect
            x="115"
            y="149"
            width="28"
            height="18"
            rx="4"
            fill="oklch(0.38 0.10 220 / 0.28)"
          />
          <rect
            x="156"
            y="149"
            width="28"
            height="18"
            rx="4"
            fill="oklch(0.38 0.10 220 / 0.28)"
          />

          {/* ── Eyes ── */}
          {eyeOpen ? (
            <>
              {/* Left eye open */}
              <ellipse cx="129" cy="158" rx="9" ry="7" fill="oklch(0.14 0 0)" />
              <ellipse
                cx="129"
                cy="158"
                rx="5"
                ry="5"
                fill="oklch(0.30 0.18 142)"
              />
              <ellipse
                cx="129"
                cy="158"
                rx="2.5"
                ry="2.5"
                fill="oklch(0.08 0 0)"
              />
              <ellipse
                cx="131"
                cy="156"
                rx="1.5"
                ry="1.5"
                fill="oklch(0.95 0 0 / 0.7)"
              />
              {/* Right eye open */}
              <ellipse cx="170" cy="158" rx="9" ry="7" fill="oklch(0.14 0 0)" />
              <ellipse
                cx="170"
                cy="158"
                rx="5"
                ry="5"
                fill="oklch(0.30 0.18 142)"
              />
              <ellipse
                cx="170"
                cy="158"
                rx="2.5"
                ry="2.5"
                fill="oklch(0.08 0 0)"
              />
              <ellipse
                cx="172"
                cy="156"
                rx="1.5"
                ry="1.5"
                fill="oklch(0.95 0 0 / 0.7)"
              />
            </>
          ) : (
            <>
              {/* Left eye closed — heavy eyelid */}
              <ellipse
                cx="129"
                cy="161"
                rx="9"
                ry="4"
                fill="oklch(0.70 0.08 55)"
                stroke="oklch(0.52 0.06 55)"
                strokeWidth="0.5"
              />
              {/* Upper eyelid crease */}
              <path
                d="M120 158 Q129 153 138 158"
                fill="none"
                stroke="oklch(0.52 0.06 40)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Lower lash */}
              <path
                d="M121 163 Q129 166 137 163"
                fill="none"
                stroke="oklch(0.42 0.05 40)"
                strokeWidth="1"
                strokeLinecap="round"
              />
              {/* Right eye closed */}
              <ellipse
                cx="170"
                cy="161"
                rx="9"
                ry="4"
                fill="oklch(0.70 0.08 55)"
                stroke="oklch(0.52 0.06 55)"
                strokeWidth="0.5"
              />
              <path
                d="M161 158 Q170 153 179 158"
                fill="none"
                stroke="oklch(0.52 0.06 40)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M162 163 Q170 166 178 163"
                fill="none"
                stroke="oklch(0.42 0.05 40)"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Nose */}
          <path
            d="M150 165 Q145 176 148 178 Q150 179 152 178 Q155 176 150 165"
            fill="oklch(0.67 0.07 55)"
          />

          {/* Mouth — frown when drowsy/alarm */}
          <path
            d={
              isDrowsyOrAlarm
                ? "M143 188 Q150 184 157 188"
                : "M143 186 Q150 190 157 186"
            }
            fill="none"
            stroke="oklch(0.52 0.06 40)"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ transition: "d 0.5s ease" }}
          />

          {/* Eyebrows — furrowed when drowsy/alarm */}
          {isDrowsyOrAlarm ? (
            <>
              <path
                d="M118 144 Q129 140 136 145"
                fill="none"
                stroke="oklch(0.34 0.06 40)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M164 145 Q171 140 182 144"
                fill="none"
                stroke="oklch(0.34 0.06 40)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <path
                d="M118 145 Q129 142 136 145"
                fill="none"
                stroke="oklch(0.34 0.06 40)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M164 145 Q171 142 182 145"
                fill="none"
                stroke="oklch(0.34 0.06 40)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}

          {/* State badge below face */}
          <rect
            x="108"
            y="198"
            width="84"
            height="18"
            rx="9"
            fill={
              isAlarm
                ? "oklch(0.55 0.22 25 / 0.88)"
                : isDrowsy
                  ? "oklch(0.82 0.20 86 / 0.82)"
                  : "oklch(0.72 0.18 142 / 0.82)"
            }
          />
          <text
            x="150"
            y="211"
            textAnchor="middle"
            fill="oklch(0.98 0 0)"
            fontSize="8.5"
            fontFamily="monospace"
            fontWeight="bold"
            letterSpacing="0.08em"
          >
            {systemState.toUpperCase()}
          </text>
        </g>

        {/* ── Speed bar at bottom of visualization ── */}
        <g transform="translate(10, 334)">
          <rect
            x="0"
            y="0"
            width="280"
            height="6"
            rx="3"
            fill="oklch(0.18 0 0)"
          />
          <rect
            x="0"
            y="0"
            width={Math.round((currentSpeed / 120) * 280)}
            height="6"
            rx="3"
            fill={speedColor}
            style={{ transition: "width 0.3s ease, fill 0.5s ease" }}
          />
        </g>

        {/* Hidden title for a11y (non-empty) */}
        {/* Title already provided via aria-label on outer svg */}
      </svg>
    </div>
  );
}
