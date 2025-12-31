"use client";

import { Suspense } from "react";
import { useOmikuji } from "@/hooks/useOmikuji";

type FortuneLevel = "大吉" | "中吉" | "吉" | "凶" | "大凶";

interface FortuneDisplayResult {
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
  吉: {
    message: "平穏な一日になりそうです。",
    color: "text-blue-600",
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

function OmikujiContent() {
  const {
    uuid,
    fortune: fortuneResult,
    isLoading,
    wasmReady,
    error,
    copied,
    generateUuid,
    copyUrl,
    shareTwitter,
  } = useOmikuji();

  const processFortuneResult = (
    level: string
  ): { message: string; color: string } => {
    const fortuneLevel = level as FortuneLevel;
    return fortunes[fortuneLevel];
  };

  const fortune = fortuneResult;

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
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              onClick={generateUuid}
              disabled={!wasmReady || isLoading}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 px-6 rounded-lg font-medium text-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
            >
              {isLoading ? "占い中..." : "🎲 UUIDを生成して占う"}
            </button>

            {!wasmReady && (
              <p className="text-sm text-gray-500 text-center">
                WASMモジュールを読み込み中...
              </p>
            )}
          </div>
        </div>

        {fortune && (
          <div className="space-y-6 animate-fade-in">
            {/* 総合運 */}
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  🌟 総合運
                </h2>
                <div
                  className={`text-6xl font-bold mb-4 ${
                    processFortuneResult(fortune.overall_level).color
                  }`}
                >
                  {fortune.overall_level}
                </div>
                <p className="text-gray-700 text-lg mb-6">
                  {processFortuneResult(fortune.overall_level).message}
                </p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">あなたのUUID</p>
                  <p className="text-xs font-mono text-gray-700 break-all">
                    {uuid}
                  </p>
                </div>
              </div>
            </div>

            {/* カテゴリ別メッセージ */}
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
                カテゴリ別アドバイス
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fortune.categories.map((category) => (
                  <div
                    key={category.name}
                    className="bg-gray-50 rounded-lg p-4"
                  >
                    <div className="flex items-center mb-2">
                      <span className="text-2xl mr-2">{category.icon}</span>
                      <span className="font-bold text-gray-800">
                        {category.name}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">
                      {category.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* シェアボタン */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <p className="text-sm text-gray-600 font-medium text-center mb-4">
                この結果をシェア
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={copyUrl}
                  className="flex-1 max-w-xs bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-all text-sm"
                >
                  {copied ? "✓ コピーしました！" : "🔗 URLをコピー"}
                </button>
                <button
                  onClick={shareTwitter}
                  className="flex-1 max-w-xs bg-blue-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-600 transition-all text-sm"
                >
                  𝕏 でシェア
                </button>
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

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">読み込み中...</p>
        </div>
      </div>
    }>
      <OmikujiContent />
    </Suspense>
  );
}

