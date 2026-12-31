/**
 * 2027年年始の版の、画面と OGP の画像で共通に使うもの。
 * WASM を読み込まないので、サーバーとブラウザのどちらからも使える。
 */

import { MAX_MUSUBI, PAYLOAD_PARAM, encodePayload, type SharePayload } from "./share-payload";

/** 運勢の段。超吉は総合運だけに出る。 */
export type Level = "超吉" | "大吉" | "中吉" | "吉" | "凶" | "大凶";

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
  超吉: { text: "#FFFFFF", background: "#D500F9" },
  大吉: { text: "#B71C1C", background: "#FFE082" },
  中吉: { text: "#BF360C", background: "#FFE0B2" },
  吉: { text: "#1B5E20", background: "#DCEDC8" },
  凶: { text: "#37474F", background: "#CFD8DC" },
  大凶: { text: "#263238", background: "#B0BEC5" },
};

/** 超吉だけに使う、ゲーミング機器のような虹色。横に流しても継ぎ目が出ないように、両端を同じ色にする。 */
export const GAMING_GRADIENT =
  "linear-gradient(90deg, #FF1744, #FF9100, #FFEA00, #00E676, #00E5FF, #2979FF, #D500F9, #FF1744)";
/** 虹色の上に載せる白い文字の縁取り。 */
export const GAMING_TEXT_SHADOW = "0 0 6px rgba(40, 0, 60, 0.9), 0 2px 3px rgba(40, 0, 60, 0.9)";

/** 総合運を大きく見せる札の背景。超吉は虹色、大吉と中吉は金色に光らせる。 */
export const OVERALL_BACKGROUNDS: Record<Level, string> = {
  超吉: GAMING_GRADIENT,
  大吉: "linear-gradient(135deg, #FFF8D6 0%, #FFD54F 35%, #FFF3B0 55%, #FFB300 100%)",
  中吉: "linear-gradient(135deg, #FFF8E1 0%, #FFE082 45%, #FFF3D0 60%, #FFCC80 100%)",
  吉: "linear-gradient(135deg, #FBFFF0 0%, #DCEDC8 100%)",
  凶: "linear-gradient(135deg, #ECEFF1 0%, #CFD8DC 100%)",
  大凶: "linear-gradient(135deg, #CFD8DC 0%, #B0BEC5 100%)",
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
