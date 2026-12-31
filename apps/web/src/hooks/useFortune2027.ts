import { useEffect, useState } from "react";
import { drawFortune2027InBrowser } from "@/lib/fortune-2027-client";
import type { Fortune2027 } from "@/lib/omikuji-2027";

/** サーバーの結果があればそれを使い、なければブラウザで判定する。 */
export function useFortune2027(uuid: string, serverFortune: Fortune2027 | null) {
  const [fortune, setFortune] = useState(serverFortune);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (serverFortune) return;
    let isCurrent = true;
    drawFortune2027InBrowser(uuid)
      .then((result) => {
        if (isCurrent) setFortune(result);
      })
      .catch((err) => {
        console.error("Failed to draw fortune in browser:", err);
        if (isCurrent) setHasError(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [uuid, serverFortune]);

  return { fortune, hasError };
}
