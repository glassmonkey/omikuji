import { useState, useCallback, useEffect } from "react";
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
      
      // クライアント側ナビゲーションで結果ページへ遷移
      // client=1パラメータを付けてサーバー側の計算をスキップ
      // 運勢計算は結果ページのuseFortune内で遅延実行される
      router.push(`/result/${uuid}?client=1`);
    } catch (err) {
      setError("おみくじの生成に失敗しました");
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

/**
 * 運勢結果を取得するカスタムフック
 * serverFortuneがあればそれを使用し、なければクライアント側で計算
 */
export function useFortune(uuid: string, serverFortune: FortuneResult | null) {
  const [fortune, setFortune] = useState<FortuneResult | null>(serverFortune);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // サーバー結果がない場合は、クライアント側で計算
    if (!serverFortune) {
      console.log("Calculating fortune on client side");
      setIsLoading(true);
      
      const loadFortune = async () => {
        try {
          const calculatedFortune = await calculateFortuneClient(uuid);
          setFortune(calculatedFortune);
          console.log("Fortune calculated on client side");
        } catch (err) {
          console.error("Failed to calculate fortune on client:", err);
        } finally {
          setIsLoading(false);
        }
      };

      loadFortune();
    }
  }, [uuid, serverFortune]);

  return { fortune, isLoading };
}

