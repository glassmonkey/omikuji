"use client";

import { useState, useEffect } from "react";
import * as wasm from "@/lib/wasm";

type FortuneLevel = "大吉" | "中吉" | "小吉" | "吉" | "末吉" | "凶" | "大凶";

interface FortuneResult {
  level: FortuneLevel;
  message: string;
  color: string;
  score?: number;
}

const fortunes: Record<FortuneLevel, { message: string; color: string }> = {
  大吉: {
    message: "素晴らしい運勢です！今日は何をやってもうまくいきそう。",
    color: "text-yellow-600",
  },
  中吉: {
    message: "良い運勢です。前向きに物事に取り組んでいきましょう。",
    color: "text-orange-600",
  },
  小吉: {
    message: "まずまずの運勢。小さな幸せが訪れるかも。",
    color: "text-green-600",
  },
  吉: {
    message: "平穏な一日になりそうです。",
    color: "text-blue-600",
  },
  末吉: {
    message: "慎重に行動すれば良いことがあるかも。",
    color: "text-indigo-600",
  },
  凶: {
    message: "今日は無理をせず、慎重に過ごしましょう。",
    color: "text-purple-600",
  },
  大凶: {
    message: "今日は大人しくしていた方が良いかも...でもジョークですよ！",
    color: "text-red-600",
  },
};

export default function Home() {
  const [uuid, setUuid] = useState<string>("");
  const [fortune, setFortune] = useState<FortuneResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [wasmReady, setWasmReady] = useState(false);
  const [error, setError] = useState<string>("");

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

  const processFortuneResult = (
    level: string,
    score: number
  ): FortuneResult => {
    const fortuneLevel = level as FortuneLevel;
    const { message, color } = fortunes[fortuneLevel];
    return { level: fortuneLevel, message, color, score };
  };

  const handleGenerateUUID = async () => {
    if (!wasmReady) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      const newUuid = await wasm.generateUuid();
      setUuid(newUuid);
      
      const result = await wasm.calculateFortune(newUuid);
      setFortune(processFortuneResult(result.level, result.score));
    } catch (err) {
      setError("UUIDの生成に失敗しました");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckUUID = async () => {
    if (!uuid || !wasmReady) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      // まずUUIDが有効かチェック
      await wasm.parseUuid(uuid);
      
      const result = await wasm.calculateFortune(uuid);
      setFortune(processFortuneResult(result.level, result.score));
    } catch (err) {
      setError("無効なUUID形式です");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            UUID おみくじ
          </h1>
          <p className="text-gray-600 mb-2">
            あなたのUUIDで今日の運勢を占います
          </p>
          <p className="text-xs text-gray-400">
            ※これは完全にジョークサイトです。真面目に受け取らないでください 😄
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                UUIDを入力またはランダム生成
              </label>
              <input
                type="text"
                value={uuid}
                onChange={(e) => setUuid(e.target.value)}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={handleGenerateUUID}
                disabled={!wasmReady || isLoading}
                className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? "占い中..." : "ランダム生成して占う"}
              </button>
              <button
                onClick={handleCheckUUID}
                disabled={!uuid || !wasmReady || isLoading}
                className="flex-1 bg-white text-purple-600 py-3 px-6 rounded-lg font-medium border-2 border-purple-600 hover:bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                この UUID で占う
              </button>
            </div>

            {!wasmReady && (
              <p className="text-sm text-gray-500 text-center">
                WASMモジュールを読み込み中...
              </p>
            )}
          </div>
        </div>

        {fortune && (
          <div className="bg-white rounded-lg shadow-lg p-8 animate-fade-in">
            <div className="text-center">
              <div className={`text-6xl font-bold mb-4 ${fortune.color}`}>
                {fortune.level}
              </div>
              <p className="text-gray-700 text-lg mb-6">{fortune.message}</p>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">あなたのUUID</p>
                <p className="text-xs font-mono text-gray-700 break-all">
                  {uuid}
                </p>
                {fortune.score !== undefined && (
                  <p className="text-xs text-gray-400 mt-2">
                    運勢スコア: {fortune.score}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 p-6 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
          <h2 className="text-lg font-bold text-yellow-800 mb-2">
            ⚠️ 免責事項
          </h2>
          <p className="text-sm text-yellow-700">
            このサイトは完全にジョーク・エンターテインメント目的で作成されています。
            UUIDと運勢には一切の科学的根拠や関連性はありません。
            実際の意思決定にこの結果を使用しないでください。
            このサイトの利用によって生じたいかなる損害についても、
            制作者は一切の責任を負いません。
          </p>
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Powered by WebAssembly 🦀 & Next.js</p>
        </div>
      </div>
    </main>
  );
}

