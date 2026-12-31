import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { drawnPath } from "@/lib/omikuji-2027";
import type { SharePayload } from "@/lib/share-payload";

/** 新しい UUID でおみくじを引き、結果の画面へ移る。 */
export function useDrawOmikuji() {
  const router = useRouter();
  const [isDrawing, setIsDrawing] = useState(false);
  const [error, setError] = useState("");

  const draw = useCallback(
    (payload: SharePayload) => {
      setIsDrawing(true);
      setError("");
      try {
        router.push(drawnPath(crypto.randomUUID(), payload));
      } catch (err) {
        console.error("Failed to draw omikuji:", err);
        setError("くじが筒に引っかかったようです。もう一度どうぞ。");
        setIsDrawing(false);
      }
    },
    [router]
  );

  return { draw, isDrawing, error };
}
