import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

// OG画像のサイズ
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

type FortuneLevel = "大吉" | "中吉" | "吉" | "凶" | "大凶";

// 運勢レベルに応じた和風の色とグラデーション
const fortuneStyles: Record<
  FortuneLevel,
  { bg: string; cardBg: string; text: string; emoji: string }
> = {
  大吉: {
    bg: "linear-gradient(135deg, #FAF7F0 0%, #FFF8DC 100%)",
    cardBg: "linear-gradient(135deg, #FFD700 0%, #FFC107 50%, #FFD700 100%)",
    text: "#78350f",
    emoji: "🌟",
  },
  中吉: {
    bg: "linear-gradient(135deg, #FAF7F0 0%, #FFF8DC 100%)",
    cardBg: "linear-gradient(135deg, #FFA726 0%, #FFB74D 50%, #FFA726 100%)",
    text: "#E65100",
    emoji: "✨",
  },
  吉: {
    bg: "linear-gradient(135deg, #FAF7F0 0%, #FFF8DC 100%)",
    cardBg: "linear-gradient(135deg, #81C784 0%, #AED581 50%, #81C784 100%)",
    text: "#1B5E20",
    emoji: "🎋",
  },
  凶: {
    bg: "linear-gradient(135deg, #FAF7F0 0%, #FFF8DC 100%)",
    cardBg: "linear-gradient(135deg, #BDBDBD 0%, #E0E0E0 50%, #BDBDBD 100%)",
    text: "#424242",
    emoji: "🌙",
  },
  大凶: {
    bg: "linear-gradient(135deg, #FAF7F0 0%, #FFF8DC 100%)",
    cardBg: "linear-gradient(135deg, #9E9E9E 0%, #BDBDBD 50%, #9E9E9E 100%)",
    text: "#212121",
    emoji: "💀",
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
            background: style.bg,
            fontFamily: "serif",
            position: "relative",
          }}
        >
          {/* 和紙のテクスチャ風背景パターン */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background:
                "radial-gradient(circle at 20% 50%, rgba(240, 230, 210, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(235, 220, 195, 0.2) 0%, transparent 50%)",
            }}
          />

          {/* 木枠の装飾 */}
          <div
            style={{
              position: "absolute",
              top: 30,
              left: 30,
              right: 30,
              bottom: 30,
              border: "12px solid #8B4513",
              borderRadius: 20,
              boxShadow: "inset 0 0 30px rgba(139, 69, 19, 0.1)",
            }}
          />

          {/* コンテンツ */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1,
            }}
          >
            {/* 鳥居 */}
            <div
              style={{
                fontSize: 80,
                marginBottom: 20,
              }}
            >
              ⛩️
            </div>

            {/* タイトル */}
            <div
              style={{
                fontSize: 64,
                fontWeight: "bold",
                color: "#C62828",
                marginBottom: 30,
                textShadow: "3px 3px 6px rgba(139, 69, 19, 0.3)",
              }}
            >
              UUID おみくじ
            </div>

            {/* 御神籤カード */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                background: style.cardBg,
                padding: "40px 80px",
                borderRadius: 20,
                border: "8px solid #D2691E",
                boxShadow:
                  "0 10px 30px rgba(139, 69, 19, 0.3), inset 0 0 60px rgba(255, 248, 220, 0.3)",
                marginBottom: 30,
              }}
            >
              {/* 御神託ラベル */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: 20,
                }}
              >
                <span style={{ fontSize: 40, marginRight: 15 }}>🌸</span>
                <span
                  style={{
                    fontSize: 36,
                    fontWeight: "bold",
                    color: "#8B4513",
                  }}
                >
                  御神託
                </span>
                <span style={{ fontSize: 40, marginLeft: 15 }}>🌸</span>
              </div>

              {/* 絵文字 */}
              <div
                style={{
                  fontSize: 80,
                  marginBottom: 20,
                }}
              >
                {style.emoji}
              </div>

              {/* 運勢レベル */}
              <div
                style={{
                  fontSize: 160,
                  fontWeight: "bold",
                  color: style.text,
                  textShadow: "4px 4px 8px rgba(139, 69, 19, 0.2)",
                  letterSpacing: "8px",
                }}
              >
                {fortuneLevel}
              </div>
            </div>

            {/* UUID（短縮版） */}
            <div
              style={{
                display: "flex",
                fontSize: 24,
                color: "#8B4513",
                fontFamily: "monospace",
                background: "rgba(210, 180, 140, 0.3)",
                padding: "12px 30px",
                borderRadius: 10,
                border: "3px solid #D2691E",
              }}
            >
              {uuid.substring(0, 8)}...{uuid.substring(uuid.length - 8)}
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

