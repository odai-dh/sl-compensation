import { mulberry32 } from "@/lib/site/rng";
import { cn } from "@/lib/utils";

/**
 * The website's city, drawn small for the app. The same picture tells where you are in the story:
 * running (green signal, no train waiting) → stopped (red signal) → taxi (it pulls up) → home (it has driven you there).
 */
export type ScenePhase = "running" | "stopped" | "taxi" | "home";

const W = 390;
const H = 300;
const TRACK_Y = 176;
const STREET_Y = 262;

const BUILDINGS = (() => {
  const rng = mulberry32(17);
  const out: { x: number; y: number; w: number; h: number; lit: { x: number; y: number }[] }[] = [];
  for (let x = -8; x < W; ) {
    const w = 30 + Math.round(rng() * 22);
    const h = 38 + Math.round(rng() * 62);
    const y = TRACK_Y - h;
    const lit = [];
    for (let wy = y + 9; wy < TRACK_Y - 10; wy += 11) {
      for (let wx = x + 6; wx < x + w - 7; wx += 9) if (rng() > 0.6) lit.push({ x: wx, y: wy });
    }
    out.push({ x, y, w, h, lit });
    x += w + 3 + Math.round(rng() * 8);
  }
  return out;
})();

const LAMPS = [64, 194, 324];
const TRAIN_X: Record<ScenePhase, number> = { running: 420, stopped: 0, taxi: 0, home: 420 };
const TAXI_X: Record<ScenePhase, number> = { running: -150, stopped: -150, taxi: 152, home: 226 };

export function NightScene({ phase, className }: { phase: ScenePhase; className?: string }) {
  const red = phase === "stopped" || phase === "taxi";
  const move = "transition-transform duration-1000 ease-out";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden className={cn("block w-full bg-[#070b14]", className)}>
      <defs>
        <linearGradient id="ns-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070b14" />
          <stop offset="0.25" stopColor="#121b38" />
          <stop offset="0.62" stopColor="#4d3445" />
        </linearGradient>
        <linearGradient id="ns-lamp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb45a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffb45a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#ns-sky)" />
      {BUILDINGS.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h + 90} fill="#141b2a" />
          {b.lit.map((l, j) => (
            <rect key={j} x={l.x} y={l.y} width={4} height={6} fill="#ffc774" opacity={0.8} />
          ))}
        </g>
      ))}

      {/* Signal */}
      <rect x={300} y={TRACK_Y - 24} width={3} height={24} fill="#3a4152" />
      <rect x={294} y={TRACK_Y - 52} width={15} height={29} rx={3} fill="#0b0e15" />
      {red && <circle cx={301.5} cy={TRACK_Y - 44} r={17} fill="#ff3b3b" opacity={0.22} />}
      <circle cx={301.5} cy={TRACK_Y - 44} r={4.5} fill={red ? "#ff3b3b" : "#2a1416"} />
      <circle cx={301.5} cy={TRACK_Y - 31} r={4.5} fill={red ? "#10241a" : "#38e08a"} />

      {/* Track and train */}
      <rect y={TRACK_Y} width={W} height={7} fill="#2a3244" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={18 + i * 72} y={TRACK_Y + 7} width={7} height={STREET_Y - TRACK_Y} fill="#1d2433" />
      ))}
      <g className={move} style={{ transform: `translateX(${TRAIN_X[phase]}px)` }}>
        {[-20, 72, 164].map((x) => (
          <g key={x}>
            <rect x={x} y={TRACK_Y - 26} width={89} height={25} rx={5} fill="#aeb8c6" />
            <rect x={x + 7} y={TRACK_Y - 20} width={75} height={8} rx={2} fill="#ffc774" />
          </g>
        ))}
      </g>

      {/* Street */}
      <rect y={STREET_Y} width={W} height={H - STREET_Y} fill="#10151f" />
      {LAMPS.map((x) => (
        <g key={x}>
          <path d={`M${x - 14} 206 L${x - 52} ${STREET_Y + 10} H${x + 24} Z`} fill="url(#ns-lamp)" />
          <rect x={x} y={202} width={3} height={STREET_Y - 202} fill="#2c3342" />
          <rect x={x - 16} y={202} width={18} height={3} fill="#2c3342" />
          <ellipse cx={x - 14} cy={206} rx={5} ry={2} fill="#ffcf8a" />
        </g>
      ))}

      {/* Home: the lit door the taxi stops at */}
      <g className="transition-opacity duration-700" style={{ opacity: phase === "home" ? 1 : 0 }}>
        <path d={`M312 ${STREET_Y + 8} V214 L344 190 L376 214 V${STREET_Y + 8} Z`} fill="#242c40" />
        <rect x={322} y={222} width={12} height={13} fill="#ffc774" />
        <rect x={347} y={228} width={16} height={STREET_Y - 220} fill="#ffb020" />
      </g>

      {/* Taxi */}
      <g className={move} style={{ transform: `translateX(${TAXI_X[phase]}px)` }}>
        <path d={`M70 ${STREET_Y + 9} L128 ${STREET_Y + 4} V${STREET_Y + 26} L70 ${STREET_Y + 15} Z`} fill="#fff2cf" opacity={0.22} />
        <rect x={0} y={STREET_Y + 2} width={72} height={18} rx={5} fill="#ffb020" />
        <path d={`M14 ${STREET_Y + 3} L21 ${STREET_Y - 11} H49 L57 ${STREET_Y + 3} Z`} fill="#1a2230" stroke="#ffb020" strokeWidth={2.5} />
        <rect x={28} y={STREET_Y - 18} width={14} height={6} rx={1.5} fill="#ffe2a6" />
        <circle cx={16} cy={STREET_Y + 20} r={6.5} fill="#05070c" stroke="#5a6478" strokeWidth={2} />
        <circle cx={56} cy={STREET_Y + 20} r={6.5} fill="#05070c" stroke="#5a6478" strokeWidth={2} />
      </g>
    </svg>
  );
}
