import { ImageResponse } from "@vercel/og";
import type { NextRequest } from "next/server";
import { isValidUuid } from "@/lib/fortune-server";
import { drawFortune2027 } from "@/lib/fortune-2027-server";
import { musubiImage } from "@/lib/musubi-image";
import { LEVEL_COLORS } from "@/lib/omikuji-2027";
import { PAYLOAD_PARAM, decodePayload } from "@/lib/share-payload";

export const runtime = "nodejs";

/** 本文の後ろに敷く、おみくじ掛けの絵の幅。紙の内側の幅に合わせる。 */
const RACK_WIDTH = 1128;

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
  // 後ろの絵を透かしながら、文字を読めるようにする
  const veil = musubi > 0 ? "rgba(255, 253, 245, 0.66)" : "transparent";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FAF7F0",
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
            {musubi > 0 && (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
              <img
                src={rack.src}
                width={RACK_WIDTH}
                height={(RACK_WIDTH * rack.height) / rack.width}
                style={{ position: "absolute", left: 0, bottom: 0, opacity: 0.6 }}
              />
            )}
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
                  background: veil,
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
                    background: overall.background,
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
                  background: veil,
                }}
              >
                2027年 新春の運勢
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
                background: veil,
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
                      color: LEVEL_COLORS[level].text,
                      background: LEVEL_COLORS[level].background,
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
