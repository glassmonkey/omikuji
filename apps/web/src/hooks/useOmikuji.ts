import { useState, useEffect } from "react";
import { calculateFortuneClient, type FortuneResult } from "@/lib/fortune-client";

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

