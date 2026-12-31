/** 2027年年始の版の判定（ブラウザ用）。WASM は最初に使うときに読み込む。 */
import type { Fortune2027 } from "./omikuji-2027";

type WasmModule = typeof import("uuid-omikuji-wasm-2027");

let loading: Promise<WasmModule> | null = null;

function loadWasm(): Promise<WasmModule> {
  loading ??= import("uuid-omikuji-wasm-2027")
    .then(async (wasm) => {
      await wasm.default();
      return wasm;
    })
    .catch((error) => {
      // 通信の失敗などで読み込めなかったときは、次に呼ばれたときに読み直す
      loading = null;
      throw error;
    });
  return loading;
}

export async function drawFortune2027InBrowser(uuid: string): Promise<Fortune2027> {
  const wasm = await loadWasm();
  return wasm.draw_fortune(uuid) as Fortune2027;
}
