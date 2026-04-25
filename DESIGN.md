# Design Brief

## Direction

Clinical + educational interactive simulator. Purpose-driven safety color semantics (green safe, yellow warning, red alarm). Dark slate background for focus and eye comfort. High contrast for clarity and readability of real-time data flow.

## Tone

Educational, authoritative, immediate. Safety-critical system aesthetic without visual excess. Every visual decision reinforces the drowsiness detection logic.

## Differentiation

Real-time semantic color coding that updates with simulation state. System flow visualization (Eyes → Logic → Buzzer/Brake) reinforces causal logic for learning. Animated driver with glasses adds personality without compromising clarity.

## Color Palette

| Use | Token | OKLCH | Purpose |
|-----|-------|-------|---------|
| Safe Status | chart-1 | 0.72 0.18 142 | Calm green, trust, safe zone |
| Warning Status | chart-2 | 0.82 0.20 86 | Alert yellow, caution, warning state |
| Alarm Status | chart-3 | 0.55 0.22 25 | Red alarm, danger, immediate action |
| Background | background | 0.13 0 0 | Dark slate for focus, clinical feel |
| Foreground | foreground | 0.95 0 0 | Light text for contrast and readability |
| Control Primary | primary | 0.52 0.20 262 | Interactive blue, buttons, toggles |
| Card Surface | card | 0.16 0 0 | Elevated container for control panel |
| Muted/Secondary | muted | 0.24 0 0 | Neutral labels and borders |

## Typography

| Style | Font | Usage |
|-------|------|-------|
| Display | DM Sans Bold | Page title, section headers, control labels |
| Body | General Sans Regular | Description text, flow labels, status readout |
| Mono | JetBrains Mono | Numeric values (speed, eye state, real-time metrics) |

## Elevation & Depth

- **Background (base)**: `oklch(0.13 0 0)` — primary surface, full depth
- **Card (container)**: `oklch(0.16 0 0)` + `shadow-control` — control panel elevation
- **Popover (modal)**: `oklch(0.18 0 0)` — secondary elevation for alerts/status

## Structural Zones

| Zone | Background | Treatment | Purpose |
|------|------------|-----------|---------|
| Header | card | Subtle border-b, title + status indicator | Navigation and context |
| Canvas | background | Full width, large animated driver + flow diagram | Main simulation display |
| Control Panel | card | Rounded-md, horizontal layout, shadow-control | Eye toggle, speed slider, alarm controls |
| Status Bar | muted/15% | Horizontal footer, monospace metrics | Real-time speed, eye state, alarm flag |

## Spacing & Rhythm

- **Container padding**: 1.5rem (24px) horizontal, 2rem (32px) vertical
- **Gap between sections**: 2rem (32px)
- **Control spacing**: 0.75rem (12px) between button/slider elements
- **Typography scale**: h1 32px, h2 20px, body 14px, mono 13px

## Component Patterns

- **Buttons**: Primary (blue bg, white text, rounded-md, shadow-control-active on hover), Secondary (transparent, border-muted, blue text on hover)
- **Toggle**: Switch visual (eye open/closed icon), animated state change, indicator light
- **Slider**: Horizontal range for speed (0–100 mph), blue thumb with shadow
- **Status Indicator**: 12px circle, pulsing on safe/alarm states, steady on warning
- **Flow Box**: Rectangular container for Eyes/Logic/Output, subtle inset border, flow-pulse on data transmission

## Motion

- **Eye Blink**: `animate-eye-blink` 3s loop — realistic driver behavior
- **Car Drift**: `animate-car-drift` 4s loop — slight horizontal jitter at high speed
- **Alarm Pulse**: `animate-pulse-alarm` 0.6s loop — urgent visual feedback when alarm active
- **Flow Pulse**: `animate-flow-pulse` 2s loop — data transmission along system flow line

## Constraints

- Max width 1200px for canvas + flow side-by-side
- Mobile: Stack canvas and flow vertically, full-width controls
- Minimum contrast ratio 7:1 for all text on backgrounds (WCAG AAA)
- No decorative animations interfere with button/slider interactivity

## Signature Detail

Real-time color state cascading through the system flow (Eyes change → Logic gate highlights → Buzzer/Brake zone flashes) creates immediate visual feedback that reinforces causal connection between driver state and system response.
