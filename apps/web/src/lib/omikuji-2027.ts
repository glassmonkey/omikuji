/**
 * 2027年年始の版の、画面と OGP の画像で共通に使うもの。
 * WASM を読み込まないので、サーバーとブラウザのどちらからも使える。
 */

import { MAX_MUSUBI, PAYLOAD_PARAM, encodePayload, type SharePayload } from "./share-payload";

export type Level = "大吉" | "中吉" | "吉" | "凶" | "大凶";

export interface CategoryFortune {
  name: string;
  icon: string;
  level: Level;
  message: string;
}

export interface Fortune2027 {
  overall_level: Level;
  overall_message: string;
  categories: CategoryFortune[];
  /** 総合運の割合（良い順、合計100） */
  rates: { level: Level; percent: number }[];
}

/** 段ごとの文字と背景の色。 */
export const LEVEL_COLORS: Record<Level, { text: string; background: string }> = {
  大吉: { text: "#B71C1C", background: "#FFE082" },
  中吉: { text: "#BF360C", background: "#FFE0B2" },
  吉: { text: "#1B5E20", background: "#DCEDC8" },
  凶: { text: "#37474F", background: "#CFD8DC" },
  大凶: { text: "#263238", background: "#B0BEC5" },
};

/** 今のおみくじを1枚結んだあとの情報。 */
export function tieOne(payload: SharePayload): SharePayload {
  return { ...payload, musubi: Math.min(payload.musubi + 1, MAX_MUSUBI) };
}

function withPayload(path: string, payload: SharePayload): string {
  const encoded = encodePayload(payload);
  return encoded ? `${path}?${PAYLOAD_PARAM}=${encoded}` : path;
}

/** シェアする結果の画面のパス。 */
export function sharePath(uuid: string, payload: SharePayload): string {
  return withPayload(`/2027/result/${uuid}`, { ...payload, client: false });
}

/** 引いた本人が見る結果の画面のパス。 */
export function drawnPath(uuid: string, payload: SharePayload): string {
  return withPayload(`/2027/result/${uuid}`, { ...payload, client: true });
}

/** OGP の画像のパス。 */
export function ogImagePath(uuid: string, payload: SharePayload): string {
  return withPayload(`/api/og/2027/${uuid}`, { ...payload, client: false });
}

/** シェアの文言。 */
export function shareText(level: Level): string {
  return `UUIDおみくじ2027で総合運 ${level} でした！`;
}
