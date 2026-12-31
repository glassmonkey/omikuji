import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { drawnPath } from "@/lib/omikuji-2027";
import type { SharePayload } from "@/lib/share-payload";

/**
 * 新しい UUID でおみくじを引き、結果の画面へ移る。
 * `holdMs` を渡すと、引いた UUID（`drawnUuid`）を見せる間を置いてから移る。
 */
export function useDrawOmikuji({ holdMs = 0 }: { holdMs?: number } = {}) {
  const router = useRouter();
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnUuid, setDrawnUuid] = useState<string | null>(null);
  const [error, setError] = useState("");

  const draw = useCallback(
    (payload: SharePayload) => {
      setIsDrawing(true);
      setError("");
      try {
        const uuid = crypto.randomUUID();
        const path = drawnPath(uuid, payload);
        setDrawnUuid(uuid);
        if (holdMs > 0) {
          setTimeout(() => router.push(path), holdMs);
        } else {
          router.push(path);
        }
      } catch (err) {
        console.error("Failed to draw omikuji:", err);
        setError("くじが筒に引っかかったようです。もう一度どうぞ。");
        setIsDrawing(false);
      }
    },
    [router, holdMs]
  );

  return { draw, drawnUuid, isDrawing, error };
}
