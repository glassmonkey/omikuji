import { jitter } from "@/lib/jitter";
import type { Level } from "@/lib/omikuji-2027";

/** 画面いっぱいに降らせる金箔の数。載っていない段では降らせない。 */
const FLAKE_COUNTS: Partial<Record<Level, number>> = { 超吉: 240, 大吉: 90, 中吉: 36 };
const COLORS = ["#FFD54F", "#FFB300", "#FFF3B0", "#E53935"];
const RAINBOW_COLORS = ["#FF4081", "#FFB300", "#FFEE58", "#00E676", "#29B6F6", "#AB47BC"];

/** 運がよいとき、結果を開いた直後に一度だけ降る金箔。 */
export default function GoldFlakes({ level }: { level: Level }) {
  const isLegendary = level === "超吉";
  const colors = isLegendary ? RAINBOW_COLORS : COLORS;
  // 超吉では、長く降らせ続ける
  const lastDelay = isLegendary ? 4.5 : 1.4;
  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      {isLegendary && <div className="flash absolute inset-0" />}
      {Array.from({ length: FLAKE_COUNTS[level] ?? 0 }, (_, i) => {
        const size = 9 + jitter(i, 30) * 4;
        return (
          <span
            key={i}
            className="gold-flake"
            style={{
              left: `${((jitter(i, 31) + 1) * 50).toFixed(1)}%`,
              width: `${size.toFixed(1)}px`,
              height: `${(size * 0.65).toFixed(1)}px`,
              background: colors[i % colors.length],
              animationDelay: `${(0.5 + ((jitter(i, 32) + 1) / 2) * lastDelay).toFixed(2)}s`,
              animationDuration: `${(2.8 + jitter(i, 33) * 0.9).toFixed(2)}s`,
            }}
          />
        );
      })}
    </div>
  );
}
