import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

// OG画像のサイズ
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

type FortuneLevel = "大吉" | "中吉" | "吉" | "凶" | "大凶";

// 運勢レベルに応じた色とグラデーション（ResultClientと同じスタイル）
const fortuneStyles: Record<
  FortuneLevel,
  { cardBg: string; text: string }
> = {
  大吉: {
    cardBg: "linear-gradient(135deg, #facc15 0%, #fde047 50%, #fbbf24 100%)",
    text: "#78350f",
  },
  中吉: {
    cardBg: "linear-gradient(135deg, #fdba74 0%, #fcd34d 50%, #fdba74 100%)",
    text: "#9a3412",
  },
  吉: {
    cardBg: "linear-gradient(135deg, #bbf7d0 0%, #d9f99d 50%, #bbf7d0 100%)",
    text: "#14532d",
  },
  凶: {
    cardBg: "linear-gradient(135deg, #d1d5db 0%, #e5e7eb 50%, #d1d5db 100%)",
    text: "#374151",
  },
  大凶: {
    cardBg: "linear-gradient(135deg, #9ca3af 0%, #d1d5db 50%, #94a3b8 100%)",
    text: "#4b5563",
  },
};

// UUIDから運勢を簡易計算（サーバーサイドでWASMを使わない簡易版）
function calculateSimpleFortune(uuid: string): FortuneLevel {
  // UUIDの各文字のコードポイントを合計
  const sum = uuid.split("").reduce((acc, char) => {
    return acc + char.charCodeAt(0);
  }, 0);

  // 5段階に分割
  const normalized = sum % 100;
  if (normalized >= 80) return "大吉";
  if (normalized >= 60) return "中吉";
  if (normalized >= 40) return "吉";
  if (normalized >= 20) return "凶";
  return "大凶";
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const uuid = searchParams.get("uuid");

    if (!uuid) {
      return new Response("UUID parameter is required", { status: 400 });
    }

    // UUIDの検証
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(uuid)) {
      return new Response("Invalid UUID format", { status: 400 });
    }

    // 運勢を計算
    const fortuneLevel = calculateSimpleFortune(uuid);
    const style = fortuneStyles[fortuneLevel];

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
            position: "relative",
          }}
        >
          {/* 和紙テクスチャ風の背景パターン */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage:
                "radial-gradient(circle at 25% 25%, rgba(210, 180, 140, 0.08) 0%, transparent 50%), " +
                "radial-gradient(circle at 75% 75%, rgba(210, 180, 140, 0.08) 0%, transparent 50%)",
            }}
          />

          {/* 外枠 - 木枠風 */}
          <div
            style={{
              position: "absolute",
              top: 40,
              left: 40,
              right: 40,
              bottom: 40,
              border: "16px solid #D2691E",
              borderRadius: 24,
              background: "rgba(255, 255, 255, 0.95)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "60px",
            }}
          >
            {/* 御神託ヘッダー */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: 40,
              }}
            >
              <span style={{ fontSize: 56, marginRight: 20 }}>🌸</span>
              <span
                style={{
                  fontSize: 56,
                  fontWeight: "bold",
                  color: "#8B4513",
                }}
              >
                御神託
              </span>
              <span style={{ fontSize: 56, marginLeft: 20 }}>🌸</span>
            </div>

            {/* 運勢カード */}
            <div
              style={{
                display: "flex",
                background: style.cardBg,
                padding: "48px 96px",
                borderRadius: 16,
                marginBottom: 32,
              }}
            >
              <div
                style={{
                  fontSize: 180,
                  fontWeight: "bold",
                  color: style.text,
                  textShadow: "3px 3px 6px rgba(139, 69, 19, 0.2)",
                  fontFamily: "serif",
                  letterSpacing: "4px",
                }}
              >
                {fortuneLevel}
              </div>
            </div>

            {/* UUIDボックス */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                background: "rgba(255, 243, 224, 0.5)",
                padding: "16px 48px",
                borderRadius: 12,
                border: "8px solid #D2691E",
              }}
            >
              <div
                style={{
                  fontSize: 24,
                  fontWeight: "bold",
                  color: "#8B4513",
                  marginBottom: 8,
                }}
              >
                あなたの UUID
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontFamily: "monospace",
                  color: "#6B5D4F",
                }}
              >
                {uuid}
              </div>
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

