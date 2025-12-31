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
    // Node.js環境でのみ使用可能なモジュールを動的インポート
    const { readFile } = await import("fs/promises");
    const { join } = await import("path");
    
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
    throw new Error("Failed to calculate fortune");
  }
}


