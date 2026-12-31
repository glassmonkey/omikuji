import { ImageResponse } from "@vercel/og";
import type { NextRequest } from "next/server";
import { isValidUuid } from "@/lib/fortune-server";
import { drawFortune2027 } from "@/lib/fortune-2027-server";
import { musubiImage } from "@/lib/musubi-image";
import {
  GAMING_GRADIENT,
  GAMING_TEXT_SHADOW,
  LEVEL_COLORS,
  OVERALL_BACKGROUNDS,
} from "@/lib/omikuji-2027";
import { PAYLOAD_PARAM, decodePayload } from "@/lib/share-payload";
import { sunriseImage } from "@/lib/sunrise-image";

export const runtime = "nodejs";

/** 本文の後ろに敷く、おみくじ掛けの絵の幅。紙の内側の幅に合わせる。 */
const RACK_WIDTH = 1128;
/** 文字の後ろに敷く紙の色。後ろの絵を透かしながら、文字を読めるようにする。 */
const VEIL = "rgba(255, 253, 245, 0.86)";
/** 初日の出の絵の大きさ。日の中心は、左の欄にある総合運の中心に合わせる。 */
const SUNRISE_FRAME = { width: RACK_WIDTH, height: 490, x: 215, y: 231, radius: 205 };

export async function GET(request: NextRequest, { params }: { params: { uuid: string } }) {
  const { uuid } = params;
  if (!isValidUuid(uuid)) {
    return new Response("Invalid UUID format", { status: 400 });
  }

  const fortune = drawFortune2027(uuid);
  const { musubi } = decodePayload(request.nextUrl.searchParams.get(PAYLOAD_PARAM));
  // 本文の高さに収めるため、縄は2本までにする
  const rack = musubiImage(musubi, { maxRopes: 2 });
  const overall = LEVEL_COLORS[fortune.overall_level];
  const isLegendary = fortune.overall_level === "超吉";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: isLegendary ? GAMING_GRADIENT : "#FAF7F0",
          padding: 28,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            background: "#FFFDF5",
            border: "8px solid #C62828",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2px 0 10px",
              borderBottom: "4px solid #C62828",
              fontSize: 44,
              fontWeight: 700,
              color: "#C62828",
            }}
          >
            第<div style={{ display: "flex", margin: "0 24px", color: "#2C2C2C" }}>{uuid}</div>番
          </div>
          <div
            style={{
              flex: 1,
              display: "flex",
              position: "relative",
              overflow: "hidden",
              padding: "18px 36px",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img
              src={sunriseImage(fortune.overall_level, SUNRISE_FRAME)}
              width={SUNRISE_FRAME.width}
              height={SUNRISE_FRAME.height}
              style={{ position: "absolute", left: 0, top: 0 }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img
              src={rack.src}
              width={RACK_WIDTH}
              height={(RACK_WIDTH * rack.height) / rack.width}
              style={{ position: "absolute", left: 0, bottom: 0, opacity: 0.85 }}
            />
            <div
              style={{
                width: 390,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
                paddingRight: 32,
              }}
            >
              <div
                style={{
                  display: "flex",
                  padding: "2px 14px",
                  borderRadius: 10,
                  fontSize: 28,
                  fontWeight: 700,
                  color: "#C62828",
                  background: VEIL,
                }}
              >
                ⛩️ UUID おみくじ 2027
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    width: 340,
                    padding: "14px 0 22px",
                    borderRadius: 16,
                    fontSize: 160,
                    lineHeight: 1.1,
                    fontWeight: 700,
                    color: overall.text,
                    background: OVERALL_BACKGROUNDS[fortune.overall_level],
                    border: isLegendary ? "4px solid #FFFFFF" : "4px solid #C62828",
                    ...(isLegendary && { textShadow: GAMING_TEXT_SHADOW }),
                    boxShadow: "0 0 40px rgba(255, 240, 160, 0.95)",
                  }}
                >
                  {fortune.overall_level}
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  padding: "0 14px",
                  borderRadius: 10,
                  fontSize: 30,
                  fontWeight: 700,
                  color: "#8B4513",
                  background: VEIL,
                }}
              >
                {isLegendary ? "🎉 100人に1人の超吉" : "2027年 新春の運勢"}
              </div>
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                margin: "-8px -18px -8px 20px",
                padding: "8px 12px",
                borderRadius: 12,
                background: VEIL,
              }}
            >
              {fortune.categories.map(({ name, icon, level, message }) => (
                <div key={name} style={{ display: "flex", alignItems: "center", fontSize: 27 }}>
                  <div style={{ display: "flex", width: 46 }}>{icon}</div>
                  <div style={{ display: "flex", width: 200, fontWeight: 700, color: "#8B4513" }}>
                    {name}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      width: 72,
                      padding: "3px 0",
                      marginRight: 18,
                      borderRadius: 6,
                      fontWeight: 700,
                      color: isLegendary ? "#FFFFFF" : LEVEL_COLORS[level].text,
                      background: isLegendary ? GAMING_GRADIENT : LEVEL_COLORS[level].background,
                      ...(isLegendary && { textShadow: GAMING_TEXT_SHADOW }),
                    }}
                  >
                    {level}
                  </div>
                  <div style={{ display: "flex", fontSize: 24, color: "#2C2C2C" }}>{message}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
