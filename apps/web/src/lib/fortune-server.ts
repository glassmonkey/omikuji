/**
 * サーバーサイドでの運勢計算（Node.js環境とEdge Runtime対応）
 * 
 * このモジュールはServer Components/SSRで使用されます。
 * Node.js環境とEdge Runtimeの両方でWASMを実行し、OGP生成やSSRに使用します。
 * 
 * クライアントサイド（ブラウザ）では @/lib/fortune-client を使用してください。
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

/**
 * Edge Runtime環境でWASMモジュールを初期化
 */
async function initWasmEdge() {
  if (wasmModuleCache) {
    return wasmModuleCache;
  }

  try {
    // Edge Runtime環境でWASMを動的インポート
    // wasm-pack build --target web で生成されたモジュールを使用
    // uuid-omikuji-wasm パッケージを使用（webターゲット）
    // @ts-ignore - Edge Runtimeでは動的インポートの型チェックをスキップ
    const wasmModule = await import("uuid-omikuji-wasm");
    
    // WASMファイルのパスを指定して初期化
    // Edge Runtimeでは /wasm/uuid_omikuji_wasm_bg.wasm として公開されている
    const wasmPath = "/wasm/uuid_omikuji_wasm_bg.wasm";
    if (typeof wasmModule.default === 'function') {
      await wasmModule.default(wasmPath);
    }

    wasmModuleCache = wasmModule;
    console.log("WASM module initialized on Edge Runtime");
    return wasmModule;
  } catch (error) {
    console.error("Failed to initialize WASM on Edge Runtime:", error);
    throw error;
  }
}

/**
 * Node.js環境でWASMモジュールを初期化
 */
async function initWasmNode() {
  if (wasmModuleCache) {
    return wasmModuleCache;
  }

  try {
    // Node.js環境でWASMをインポート
    // ワークスペース内のパッケージなので、相対パスで直接参照
    // pkg-node は CommonJS 形式で、Node.js環境で直接動作する
    const { fileURLToPath } = await import("url");
    const { dirname, join } = await import("path");
    
    // 現在のファイルのディレクトリから相対パスを解決
    const currentDir = dirname(fileURLToPath(import.meta.url));
    const pkgNodePath = join(currentDir, "../../../../packages/wasm/pkg-node/uuid_omikuji_wasm.js");
    
    // @ts-ignore - 動的インポートの型チェックをスキップ
    const wasmModule = await import(
      /* webpackIgnore: true */
      pkgNodePath
    );
    
    // pkg-node は CommonJS 形式なので、default export がない場合がある
    // モジュール自体が exports を持っている
    const wasmMod = wasmModule.default || wasmModule;

    wasmModuleCache = wasmMod;
    console.log("WASM module initialized on server (Node.js target)");
    return wasmMod;
  } catch (error) {
    console.error("Failed to initialize WASM on server:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error("WASM initialization error details:", { errorMessage, errorStack });
    throw error;
  }
}

/**
 * ランタイムを検出して適切なWASM初期化関数を選択
 */
async function initWasmServer() {
  // Edge RuntimeとNode.js Runtimeの両方で動作するように、
  // まずEdge Runtimeを試し、失敗した場合はNode.js Runtimeを試す
  try {
    // Edge Runtimeを試す（process.cwd が存在しない場合）
    if (typeof process === "undefined" || typeof process.cwd !== "function") {
      return await initWasmEdge();
    }
    
    // Node.js環境の場合
    return await initWasmNode();
  } catch (edgeError) {
    // Edge Runtimeの初期化に失敗した場合、Node.js環境を試す
    // ただし、process.cwd が存在しない場合はNode.js環境ではないのでスキップ
    if (typeof process !== "undefined" && typeof process.cwd === "function") {
      try {
        return await initWasmNode();
      } catch (nodeError) {
        console.error("Failed to initialize WASM in both Edge and Node.js:", {
          edgeError,
          nodeError,
        });
        throw new Error("Failed to initialize WASM in any runtime");
      }
    } else {
      // Edge Runtimeでのみ失敗した場合
      throw edgeError;
    }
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
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error("Error details:", { errorMessage, errorStack });
    throw new Error(`Failed to calculate fortune: ${errorMessage}`);
  }
}


