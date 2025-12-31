/**
 * サーバーサイドでの運勢計算（Node.js環境）
 * 
 * このモジュールはServer Components/SSRで使用されます。
 * Node.js環境でWASMを直接実行し、OGP生成やSSRに使用します。
 * 
 * クライアントサイド（ブラウザ）では @/lib/fortune-client を使用してください。
 */

import { readFile } from "fs/promises";
import { join } from "path";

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

// WASMモジュールのキャッシュ
let wasmModuleCache: any = null;

/**
 * Node.js環境でWASMモジュールを初期化
 */
async function initWasmServer() {
  if (wasmModuleCache) {
    return wasmModuleCache;
  }

  try {
    // WASMパッケージのパスを解決（Node.js用のpkg-nodeを使用）
    const pkgPath = join(process.cwd(), "../../packages/wasm/pkg-node");
    
    // Node.js環境でWASMを動的インポート
    // wasm-pack build --target nodejs で生成されたJSファイルを使用
    const wasmModule = await import(
      /* webpackIgnore: true */
      `${pkgPath}/uuid_omikuji_wasm.js`
    );

    wasmModuleCache = wasmModule;
    console.log("WASM module initialized on server (Node.js target)");
    return wasmModule;
  } catch (error) {
    console.error("Failed to initialize WASM on server:", error);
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
    const wasm = await initWasmServer();

    // WASMの関数を呼び出して運勢を計算
    const result = wasm.calculate_fortune(uuid);
    
    return result as FortuneResult;
  } catch (error) {
    console.error("Failed to calculate fortune with WASM:", error);
    throw new Error("Failed to calculate fortune");
  }
}


