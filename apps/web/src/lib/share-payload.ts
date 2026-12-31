import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";

/**
 * 結果の画面と OGP の画像の URL に載せる、UUID だけでは決まらない情報。
 *
 * 項目を足すときは、`EMPTY_PAYLOAD` に値がないときの既定値を、`parsePayload` に値の確かめ方を足す。
 * シェア済みの URL が読めなくなるので、公開したあとに項目の名前や意味は変えない。
 */
export interface SharePayload {
  /** 結んだ数（引き直した数） */
  musubi: number;
  /** 引いた本人がサイトの中で移ってきた印。判定をブラウザで行う。シェアの URL には載せない */
  client: boolean;
}

export const EMPTY_PAYLOAD: SharePayload = { musubi: 0, client: false };

/** 載せる URL のパラメータ名。 */
export const PAYLOAD_PARAM = "p";

/** 結んだ数の上限。 */
export const MAX_MUSUBI = 255;

/** 読み込む文字列の長さの上限。長い文字列を送られて、展開に時間を取られるのを防ぐ。 */
const MAX_ENCODED_LENGTH = 512;

/** JSON にして lz-string で圧縮する。既定値のままの項目は載せず、載せるものがなければ空にする。 */
export function encodePayload(payload: SharePayload): string {
  const changed = Object.entries(payload).filter(
    ([key, value]) => value !== EMPTY_PAYLOAD[key as keyof SharePayload]
  );
  return changed.length > 0
    ? compressToEncodedURIComponent(JSON.stringify(Object.fromEntries(changed)))
    : "";
}

/**
 * URL の文字列から元に戻す。
 * URL は誰でも書き換えられるので、読めないものや範囲の外の値は、項目ごとに既定値にする。
 */
export function decodePayload(encoded: string | string[] | null | undefined): SharePayload {
  if (typeof encoded !== "string" || encoded.length > MAX_ENCODED_LENGTH) return EMPTY_PAYLOAD;
  try {
    return parsePayload(JSON.parse(decompressFromEncodedURIComponent(encoded) ?? ""));
  } catch {
    return EMPTY_PAYLOAD;
  }
}

function parsePayload(json: unknown): SharePayload {
  if (typeof json !== "object" || json === null) return EMPTY_PAYLOAD;
  const { musubi, client } = json as Partial<Record<keyof SharePayload, unknown>>;
  return {
    musubi: isMusubi(musubi) ? musubi : EMPTY_PAYLOAD.musubi,
    client: client === true,
  };
}

function isMusubi(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0 && Number(value) <= MAX_MUSUBI;
}
