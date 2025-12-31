import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { calculateFortuneClient, type FortuneResult } from "@/lib/fortune-client";

export function useOmikuji() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const generateUuid = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      // ブラウザのWeb Crypto APIでUUIDv4を生成
      const uuid = crypto.randomUUID();
      
      // クライアントサイドでWASMを実行して運勢を計算
      const fortune = await calculateFortuneClient(uuid);
      
      // クライアント側ナビゲーションで結果ページへ遷移
      // Next.jsのクライアントサイドルーティングを使用
      router.push(`/result/${uuid}`);
      
      // 注: 計算結果はグローバルキャッシュやコンテキストではなく、
      // ResultClientコンポーネント側でクライアント計算を再実行する
    } catch (err) {
      setError("運勢の計算に失敗しました");
      console.error(err);
      setIsLoading(false);
    }
  }, [router]);

  return {
    isLoading,
    error,
    generateUuid,
  };
}

