/**
 * 2027年年始の版の判定（Node.js 用）。結果の画面の SSR と OGP の画像で使う。
 * ブラウザでは `@/lib/fortune-2027-client` を使う。
 */
import * as wasm from "uuid-omikuji-wasm-2027/node";
import type { Fortune2027 } from "./omikuji-2027";

export function drawFortune2027(uuid: string): Fortune2027 {
  return wasm.draw_fortune(uuid) as Fortune2027;
}
