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

// WASMモジュールのキャッシュ（Edge Runtime用）
interface FortuneResult {
  overall_level: string;
  overall_score: number;
  categories: Array<{
    name: string;
    message: string;
    icon: string;
  }>;
}

interface WasmModule {
  calculate_fortune: (uuid: string) => FortuneResult;
  default?: () => Promise<void>;
}

let wasmModuleCache: WasmModule | null = null;
let wasmInitialized = false;

/**
 * Edge RuntimeでWASMモジュールを初期化
 */
async function initWasmEdge(): Promise<WasmModule> {
  if (wasmModuleCache && wasmInitialized) {
    return wasmModuleCache;
  }

  try {
    // Edge RuntimeでWASMを動的インポート
    // wasm-pack build --target web で生成されたモジュールを使用
    const wasmModule = (await import("uuid-omikuji-wasm")) as unknown as WasmModule;
    
    // webターゲットの場合、初期化が必要
    if (!wasmInitialized && typeof wasmModule.default === 'function') {
      await wasmModule.default();
      wasmInitialized = true;
    }
    
    wasmModuleCache = wasmModule;
    return wasmModule;
  } catch (error) {
    console.error("Failed to initialize WASM on Edge Runtime:", error);
    throw error;
  }
}

/**
 * UUIDから運勢レベルを計算（WASMを使用）
 */
async function calculateFortuneLevel(uuid: string): Promise<FortuneLevel> {
  const wasm = await initWasmEdge();
  
  try {
    // WASMのcalculate_fortuneはResult<JsValue, JsValue>を返す
    const result = wasm.calculate_fortune(uuid);
    
    if (!result || typeof result.overall_level !== 'string') {
      throw new Error("Invalid fortune result");
    }
    
    return result.overall_level as FortuneLevel;
  } catch (error) {
    console.error("WASM calculate_fortune error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to calculate fortune: ${errorMessage}`);
  }
}

type RouteParams = {
  params: {
    uuid: string;
  };
};

export async function GET(
  _request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { uuid } = params;

    if (!uuid) {
      return new Response("UUID parameter is required", { status: 400 });
    }

    // UUIDの検証
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(uuid)) {
      return new Response("Invalid UUID format", { status: 400 });
    }

    // 運勢を計算（WASMを使用）
    const fortuneLevel = await calculateFortuneLevel(uuid);
    const style = fortuneStyles[fortuneLevel];

    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#FAF7F0",
            fontFamily: "serif",
            padding: "80px",
          }}
        >
          {/* メインカード - 結果画面のファーストビューと同じ */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              background: "rgba(255, 255, 255, 0.95)",
              borderRadius: 24,
              border: "16px solid #D2691E",
              padding: "60px 80px",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.15)",
              width: "100%",
              maxWidth: "900px",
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
              <span style={{ fontSize: 48 }}>🌸</span>
              <span
                style={{
                  fontSize: 52,
                  fontWeight: "bold",
                  color: "#8B4513",
                  margin: "0 20px",
                }}
              >
                御神託
              </span>
              <span style={{ fontSize: 48 }}>🌸</span>
            </div>

            {/* 運勢カード */}
            <div
              style={{
                display: "flex",
                background: style.cardBg,
                padding: "48px 80px",
                borderRadius: 16,
                marginBottom: 40,
              }}
            >
              <div
                style={{
                  fontSize: 140,
                  fontWeight: "bold",
                  color: style.text,
                  textShadow: "3px 3px 6px rgba(139, 69, 19, 0.2)",
                  fontFamily: "serif",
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
                background: "rgba(254, 243, 199, 0.5)",
                padding: "20px 60px",
                borderRadius: 12,
                border: "8px solid #D2691E",
              }}
            >
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 600,
                  color: "#8B4513",
                  marginBottom: 8,
                }}
              >
                あなたの UUID
              </div>
              <div
                style={{
                  fontSize: 18,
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

