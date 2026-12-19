"use client";

const SNOWFLAKES = [
  { left: "4%", size: "text-sm", delay: "0s", duration: "11s", char: "❄️" },
  { left: "11%", size: "text-xs", delay: "-3s", duration: "9s", char: "✦" },
  { left: "18%", size: "text-base", delay: "-6s", duration: "13s", char: "❄️" },
  { left: "26%", size: "text-xs", delay: "-1.5s", duration: "10s", char: "•" },
  { left: "34%", size: "text-sm", delay: "-7s", duration: "12s", char: "❄️" },
  { left: "43%", size: "text-xs", delay: "-4s", duration: "8.5s", char: "✦" },
  { left: "52%", size: "text-base", delay: "-2s", duration: "14s", char: "❄️" },
  { left: "61%", size: "text-xs", delay: "-8s", duration: "9.5s", char: "•" },
  { left: "69%", size: "text-sm", delay: "-5s", duration: "11.5s", char: "❄️" },
  { left: "77%", size: "text-xs", delay: "-1s", duration: "10.5s", char: "✦" },
  { left: "85%", size: "text-base", delay: "-6.5s", duration: "13.5s", char: "❄️" },
  { left: "93%", size: "text-sm", delay: "-3.5s", duration: "9.8s", char: "❄️" },
  { left: "15%", size: "text-xs", delay: "-9s", duration: "12.5s", char: "•" },
  { left: "48%", size: "text-sm", delay: "-10s", duration: "11s", char: "✦" },
  { left: "73%", size: "text-xs", delay: "-4.5s", duration: "10s", char: "❄️" },
  { left: "89%", size: "text-xs", delay: "-7.5s", duration: "12s", char: "✦" },
];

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
          className={`absolute -top-6 ${flake.size} text-sky-900/30 animate-snowfall`}
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
          }}
        >
          {flake.char}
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
      {/* Subtle wire */}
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
