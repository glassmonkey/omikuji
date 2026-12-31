import { useEffect, useState } from "react";

const SHUFFLE_MS = 90;
/** サーバーとブラウザで最初の表示をそろえるための値。すぐに切り替わる。 */
const FIRST_UUID = "00000000-0000-4000-8000-000000000000";

/**
 * 引く前の番号として、次々に切り替わる UUID を返す。引いたら、その UUID で止まる。
 * 動きを減らす設定の人には、切り替えずに1つだけ見せる。
 */
export function useShufflingUuid(drawnUuid: string | null): string {
  const [uuid, setUuid] = useState(FIRST_UUID);

  useEffect(() => {
    if (drawnUuid) return;
    const shuffle = () => setUuid(crypto.randomUUID());
    shuffle();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(shuffle, SHUFFLE_MS);
    return () => clearInterval(timer);
  }, [drawnUuid]);

  return drawnUuid ?? uuid;
}
