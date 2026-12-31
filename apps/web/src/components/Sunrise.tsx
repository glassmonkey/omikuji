import type { Level } from "@/lib/omikuji-2027";
import { sunriseImage } from "@/lib/sunrise-image";

const FRAME = { width: 1200, height: 520, x: 600, y: 165, radius: 215 };

/** 総合運の後ろに敷く初日の出。親は `relative` にする。 */
export default function Sunrise({ level }: { level: Level }) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${level === "超吉" ? "gaming-hue" : ""}`} aria-hidden="true">
      {/* その場で作る SVG なので、next/image の最適化は要らない */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={sunriseImage(level, FRAME)}
        width={FRAME.width}
        height={FRAME.height}
        alt=""
        className="animate-sunrise h-full w-full object-cover object-top"
      />
    </div>
  );
}
