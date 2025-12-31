/**
 * Edge Runtime専用の運勢計算モジュール
 * 
 * Edge Runtimeでは動的インポートが制限されているため、
 * 静的インポートを使用してWASMを初期化します。
 */

import initWasmModule, { calculate_fortune } from "uuid-omikuji-wasm";

export interface CategoryMessage {
  name: string;
  message: string;
  icon: string;
}

export interface FortuneResult {
  overall_level: string;
  overall_score: number;
  categories: CategoryMessage[];
}

// WASMモジュールの初期化フラグ
let wasmInitialized = false;

/**
 * Edge Runtime環境でWASMモジュールを初期化
 * @param baseUrl - リクエストのベースURL（Edge Runtimeでは必須）
 */
async function initWasmEdge(baseUrl: string = "http://localhost:3000") {
  if (wasmInitialized) {
    return;
  }

  try {
    // Edge Runtimeでは絶対URLが必要
    // ベースURLから絶対URLを構築
    const wasmUrl = new URL("/wasm/uuid_omikuji_wasm_bg.wasm", baseUrl).toString();
    
    // Edge Runtimeでは、fetchで取得したResponseを直接arrayBuffer()で読み込む必要がある
    // WebAssembly.instantiateStreamingが動作しない可能性があるため
    const response = await fetch(wasmUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch WASM: ${response.status} ${response.statusText}`);
    }
    
    // ResponseをarrayBuffer()で読み込んでから初期化
    // これにより、WebAssembly.instantiateStreamingのエラーを回避
    const wasmBytes = await response.arrayBuffer();
    await initWasmModule(wasmBytes);
    
    wasmInitialized = true;
    console.log("WASM module initialized on Edge Runtime");
  } catch (error) {
    console.error("Failed to initialize WASM on Edge Runtime:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error("WASM initialization error details:", { errorMessage, errorStack });
    throw error;
  }
}

/**
 * UUIDが有効かどうかをチェック
 */
export function isValidUuid(uuid: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * UUIDから運勢を計算（WASMを使用）
 * @param uuid - UUID文字列
 * @param baseUrl - リクエストのベースURL（Edge Runtimeでは必須）
 */
export async function calculateFortune(uuid: string, baseUrl?: string): Promise<FortuneResult> {
  if (!isValidUuid(uuid)) {
    throw new Error("Invalid UUID format");
  }

  try {
    // WASMモジュールを初期化
    await initWasmEdge(baseUrl);

    // WASMの関数を呼び出して運勢を計算
    const result = calculate_fortune(uuid);
    
    return result as FortuneResult;
  } catch (error) {
    console.error("Failed to calculate fortune with WASM:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error("Error details:", { errorMessage, errorStack });
    throw new Error(`Failed to calculate fortune: ${errorMessage}`);
  }
}

