import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

// OG画像のサイズ
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

export async function GET(_request: NextRequest) {
  try {
    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#FAF7F0",
            fontFamily: "serif",
            padding: "80px",
          }}
        >
          {/* メインコンテンツ - トップページのファーストビューと同じ */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: "100%",
              maxWidth: "900px",
            }}
          >
            {/* 鳥居の絵文字 */}
            <div
              style={{
                fontSize: 120,
                marginBottom: 40,
              }}
            >
              ⛩️
            </div>

            {/* タイトル */}
            <div
              style={{
                fontSize: 72,
                fontWeight: "bold",
                color: "#C62828",
                marginBottom: 40,
                textShadow: "2px 2px 4px rgba(0,0,0,0.1)",
              }}
            >
              UUID おみくじ
            </div>

            {/* 説明文ボックス */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255, 255, 255, 0.8)",
                borderRadius: 12,
                padding: "24px 48px",
                marginBottom: 40,
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
              }}
            >
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 600,
                  color: "#374151",
                }}
              >
                あなたのUUIDで今日の運勢を占います
              </div>
            </div>

            {/* ボタン風のデザイン */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #C62828 0%, #8B0000 100%)",
                borderRadius: 12,
                padding: "32px 64px",
                boxShadow: "0 8px 24px rgba(198, 40, 40, 0.3)",
                border: "4px solid #8B4513",
              }}
            >
              <span style={{ fontSize: 40, marginRight: 16 }}>🎲</span>
              <span
                style={{
                  fontSize: 36,
                  fontWeight: "bold",
                  color: "#FFFFFF",
                  textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
                }}
              >
                御神籤を引く
              </span>
            </div>
          </div>
        </div>
      ),
      {
        width: OG_WIDTH,
        height: OG_HEIGHT,
      }
    );
  } catch (error) {
    console.error("Failed to generate OG image:", error);
    return new Response("Failed to generate image", { status: 500 });
  }
}

