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
 */
async function initWasmEdge() {
  if (wasmInitialized) {
    return;
  }

  try {
    // Edge Runtimeでは /wasm/uuid_omikuji_wasm_bg.wasm として公開されている
    const wasmPath = "/wasm/uuid_omikuji_wasm_bg.wasm";
    await initWasmModule(wasmPath);
    wasmInitialized = true;
    console.log("WASM module initialized on Edge Runtime");
  } catch (error) {
    console.error("Failed to initialize WASM on Edge Runtime:", error);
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
 */
export async function calculateFortune(uuid: string): Promise<FortuneResult> {
  if (!isValidUuid(uuid)) {
    throw new Error("Invalid UUID format");
  }

  try {
    // WASMモジュールを初期化
    await initWasmEdge();

    // WASMの関数を呼び出して運勢を計算
    const result = calculate_fortune(uuid);
    
    return result as FortuneResult;
  } catch (error) {
    console.error("Failed to calculate fortune with WASM:", error);
    throw new Error("Failed to calculate fortune");
  }
}

