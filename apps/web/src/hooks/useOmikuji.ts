import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import * as wasm from "@/lib/wasm";
import type { FortuneResult, CategoryMessage } from "@/lib/wasm";

export type { FortuneResult, CategoryMessage };

export function useOmikuji() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [uuid, setUuid] = useState<string>("");
  const [fortune, setFortune] = useState<FortuneResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [wasmReady, setWasmReady] = useState(false);
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // WASM モジュールの初期化
    wasm
      .initWasm()
      .then(() => {
        setWasmReady(true);
        console.log("WASM module loaded successfully");
      })
      .catch((err) => {
        console.error("Failed to initialize WASM:", err);
        setError("WASMモジュールの読み込みに失敗しました");
      });
  }, []);

  const calculateFortuneFromUuid = useCallback(
    async (uuidStr: string): Promise<FortuneResult | null> => {
      try {
        // まずUUIDが有効かチェック
        await wasm.parseUuid(uuidStr);

        const result = await wasm.calculateFortune(uuidStr);
        return result;
      } catch (err) {
        throw new Error("無効なUUID形式です");
      }
    },
    []
  );

  useEffect(() => {
    // URLパラメータからUUIDを取得して自動的に占う
    const uuidFromUrl = searchParams.get("uuid");
    if (uuidFromUrl && wasmReady && !fortune) {
      setUuid(uuidFromUrl);
      setIsLoading(true);
      setError("");

      calculateFortuneFromUuid(uuidFromUrl)
        .then((result) => {
          if (result) {
            setFortune(result);
          }
        })
        .catch((err) => {
          setError(err.message);
          setFortune(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [searchParams, wasmReady, fortune, calculateFortuneFromUuid]);

  const generateUuid = useCallback(async () => {
    if (!wasmReady) return;

    setIsLoading(true);
    setError("");
    setCopied(false);

    try {
      const newUuid = await wasm.generateUuid();
      setUuid(newUuid);

      // URLを更新
      router.push(`?uuid=${newUuid}`, { scroll: false });

      const result = await calculateFortuneFromUuid(newUuid);
      if (result) {
        setFortune(result);
      }
    } catch (err) {
      setError("UUIDの生成に失敗しました");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [wasmReady, router, calculateFortuneFromUuid]);

  const checkUuid = useCallback(async () => {
    if (!uuid || !wasmReady) return;

    setIsLoading(true);
    setError("");
    setCopied(false);

    try {
      // URLを更新
      router.push(`?uuid=${uuid}`, { scroll: false });

      const result = await calculateFortuneFromUuid(uuid);
      if (result) {
        setFortune(result);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "無効なUUID形式です";
      setError(errorMessage);
      setFortune(null);
    } finally {
      setIsLoading(false);
    }
  }, [uuid, wasmReady, router, calculateFortuneFromUuid]);

  const copyUrl = useCallback(async () => {
    const url = `${window.location.origin}?uuid=${uuid}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy URL:", err);
    }
  }, [uuid]);

  const shareTwitter = useCallback(() => {
    if (!fortune) return;
    const url = `${window.location.origin}?uuid=${uuid}`;
    const text = `UUID おみくじで総合運 ${fortune.overall_level} でした！`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      "_blank"
    );
  }, [uuid, fortune]);

  return {
    uuid,
    fortune,
    isLoading,
    wasmReady,
    error,
    copied,
    generateUuid,
    copyUrl,
    shareTwitter,
  };
}

