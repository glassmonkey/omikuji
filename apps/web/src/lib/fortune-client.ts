/**
 * クライアントサイドでの運勢計算（ブラウザ環境）
 * 
 * このモジュールはクライアントコンポーネントで使用されます。
 * ブラウザ環境でWASMを実行し、高速な計算を実現します。
 */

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
let wasmInitialized = false;

/**
 * ブラウザ環境でWASMモジュールを初期化
 */
async function initWasmClient() {
  if (wasmModuleCache && wasmInitialized) {
    return wasmModuleCache;
  }

  try {
    // ブラウザ環境でWASMを動的インポート
    // wasm-pack build --target web で生成されたモジュールを使用
    const wasmModule = await import("uuid-omikuji-wasm");
    
    // webターゲットの場合、初期化が必要
    if (!wasmInitialized && typeof wasmModule.default === 'function') {
      await wasmModule.default();
      wasmInitialized = true;
    }
    
    wasmModuleCache = wasmModule;
    console.log("WASM module initialized on client");
    return wasmModule;
  } catch (error) {
    console.error("Failed to initialize WASM on client:", error);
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
export async function calculateFortuneClient(uuid: string): Promise<FortuneResult> {
  if (!isValidUuid(uuid)) {
    throw new Error("Invalid UUID format");
  }

  try {
    // WASMモジュールを初期化
    const wasm = await initWasmClient();

    // WASMの関数を呼び出して運勢を計算
    const result = wasm.calculate_fortune(uuid);
    
    return result as FortuneResult;
  } catch (error) {
    console.error("Failed to calculate fortune with WASM:", error);
    throw new Error("Failed to calculate fortune");
  }
}

