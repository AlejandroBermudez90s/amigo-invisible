"use client";

const SNOWFLAKES = [
  { left: "4%", size: 14, delay: "0s", duration: "12s", kind: "crystal" },
  { left: "10%", size: 7, delay: "-3s", duration: "9.5s", kind: "dot" },
  { left: "17%", size: 16, delay: "-6s", duration: "14s", kind: "crystal" },
  { left: "24%", size: 8, delay: "-1.5s", duration: "10.5s", kind: "dot" },
  { left: "32%", size: 13, delay: "-7s", duration: "12.5s", kind: "crystal" },
  { left: "40%", size: 6, delay: "-4s", duration: "9s", kind: "dot" },
  { left: "49%", size: 17, delay: "-2s", duration: "15s", kind: "crystal" },
  { left: "58%", size: 7, delay: "-8s", duration: "10s", kind: "dot" },
  { left: "66%", size: 14, delay: "-5s", duration: "12s", kind: "crystal" },
  { left: "74%", size: 8, delay: "-1s", duration: "11s", kind: "dot" },
  { left: "82%", size: 16, delay: "-6.5s", duration: "13.5s", kind: "crystal" },
  { left: "91%", size: 12, delay: "-3.5s", duration: "10.8s", kind: "crystal" },
  { left: "14%", size: 6, delay: "-9s", duration: "12.5s", kind: "dot" },
  { left: "45%", size: 11, delay: "-10s", duration: "11.5s", kind: "crystal" },
  { left: "71%", size: 13, delay: "-4.5s", duration: "10.5s", kind: "crystal" },
  { left: "87%", size: 7, delay: "-7.5s", duration: "12s", kind: "dot" },
] as const;

function SnowflakeSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
      <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
      <polyline points="9.5 4.5 12 7 14.5 4.5" />
      <polyline points="9.5 19.5 12 17 14.5 19.5" />
      <polyline points="4.5 9.5 7 12 4.5 14.5" />
      <polyline points="19.5 9.5 17 12 19.5 14.5" />
    </svg>
  );
}

export function SnowfallOverlay({ contained = false }: { contained?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`${
        contained ? "absolute inset-0" : "fixed inset-0"
      } pointer-events-none overflow-hidden z-10 select-none`}
    >
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={i}
          className="absolute -top-6 text-[#184d3b]/25 animate-snowfall"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
          }}
        >
          {flake.kind === "crystal" ? (
            <SnowflakeSvg size={flake.size} />
          ) : (
            <span
              className="block rounded-full bg-white shadow-[0_0_6px_rgba(19,60,46,0.2)] border border-[#184d3b]/15"
              style={{ width: flake.size, height: flake.size }}
            />
          )}
        </span>
      ))}
    </div>
  );
}

const LIGHT_COLORS = [
  "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.85)]",
  "bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.9)]",
  "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.85)]",
  "bg-amber-100 shadow-[0_0_10px_rgba(254,243,199,0.9)]",
  "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.85)]",
];

export function ChristmasLightsBar({ count = 13 }: { count?: number }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-between px-4 py-2 bg-[#0f2f24] border-b border-amber-400/30 overflow-hidden"
    >
      <div className="absolute left-0 right-0 top-2.5 h-px bg-emerald-700/80" />
      {Array.from({ length: count }).map((_, idx) => {
        const color = LIGHT_COLORS[idx % LIGHT_COLORS.length];
        return (
          <div key={idx} className="relative flex flex-col items-center z-10">
            <span className="w-1.5 h-1.5 rounded-t-xs bg-stone-700" />
            <span
              className={`w-2.5 h-3 rounded-full animate-twinkle ${color}`}
              style={{ animationDelay: `${(idx % 4) * 0.45}s` }}
            />
          </div>
        );
      })}
    </div>
  );
}
