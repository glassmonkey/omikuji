/**
 * サーバーサイドでの運勢計算（Node.js環境専用）
 * 
 * このモジュールはServer Components/SSRで使用されます。
 * Node.js環境でWASMを実行し、OGP生成やSSRに使用します。
 * 
 * Edge Runtimeでは @/lib/fortune-edge を使用してください。
 * クライアントサイド（ブラウザ）では @/lib/fortune-client を使用してください。
 */

// Node.js環境用のWASMモジュールを静的インポート
// uuid-omikuji-wasm/node エクスポートを使用して pkg-node を参照
import * as wasm from "uuid-omikuji-wasm/node";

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
export function calculateFortune(uuid: string): FortuneResult {
  if (!isValidUuid(uuid)) {
    throw new Error("Invalid UUID format");
  }

  try {
    // WASMの関数を呼び出して運勢を計算
    const result = wasm.calculate_fortune(uuid);
    
    return result as FortuneResult;
  } catch (error) {
    console.error("Failed to calculate fortune with WASM:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error("Error details:", { errorMessage, errorStack });
    throw new Error(`Failed to calculate fortune: ${errorMessage}`);
  }
}


