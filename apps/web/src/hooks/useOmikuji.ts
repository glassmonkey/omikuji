import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

export function useOmikuji() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const generateUuid = useCallback(() => {
    setIsLoading(true);
    setError("");

    try {
      // ブラウザのWeb Crypto APIでUUIDv4を生成
      const uuid = crypto.randomUUID();
      
      // 結果ページにリダイレクト
      router.push(`/result/${uuid}`);
    } catch (err) {
      setError("UUIDの生成に失敗しました");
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

