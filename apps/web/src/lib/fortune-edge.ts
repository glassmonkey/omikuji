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
 * パッケージ内のWASMファイルを自動解決
 */
async function initWasmEdge() {
  if (wasmInitialized) {
    return;
  }

  try {
    console.log("[Edge Runtime] Initializing WASM module...");
    await initWasmModule();
    wasmInitialized = true;
    console.log("[Edge Runtime] WASM module initialized successfully");
  } catch (error) {
    console.error("[Edge Runtime] Failed to initialize WASM:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error("[Edge Runtime] Error details:", { 
      errorMessage, 
      errorStack,
      errorName: error instanceof Error ? error.name : typeof error,
    });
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
 */
export async function calculateFortune(uuid: string): Promise<FortuneResult> {
  if (!isValidUuid(uuid)) {
    throw new Error("Invalid UUID format");
  }

  try {
    // WASMモジュールを初期化（パッケージ内のWASMファイルを自動解決）
    await initWasmEdge();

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

