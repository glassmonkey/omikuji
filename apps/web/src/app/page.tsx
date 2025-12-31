"use client";

import { Suspense } from "react";
import { useOmikuji } from "@/hooks/useOmikuji";

function OmikujiContent() {
  const {
    isLoading,
    error,
    generateUuid,
  } = useOmikuji();


  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー部分 - 神社風 */}
        <div className="text-center mb-8 relative">
          {/* 鳥居の装飾 */}
          <div className="text-6xl md:text-7xl mb-4 animate-sway">
            ⛩️
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-shadow-japanese" style={{ color: '#C62828' }}>
            UUID おみくじ
          </h1>
          <div className="inline-block bg-white/80 backdrop-blur-sm rounded-lg px-6 py-3 shadow-md mb-2">
            <p className="text-gray-700 font-medium">
              あなたのUUIDで今日の運勢を占います
            </p>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            ※これは完全にジョークサイトです。真面目に受け取らないでください 😄
          </p>
        </div>

        {/* おみくじを引く部分 - 御神籤箱風 */}
        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-xl p-6 md:p-8 mb-6 border-4" style={{ borderColor: '#8B4513' }}>
          <div className="space-y-4">
            {error && (
              <div className="bg-red-50 border-2 border-red-400 text-red-800 px-4 py-3 rounded-lg text-sm font-medium">
                {error}
              </div>
            )}

            <button
              onClick={generateUuid}
              disabled={isLoading}
              className="w-full bg-torii-gradient text-white py-4 px-6 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95"
              style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
              }}
            >
              {isLoading ? "🎋 神託を受け取り中..." : "🎲 御神籤を引く"}
            </button>
          </div>
        </div>

        <div className="mt-8 p-6 bg-amber-50/80 backdrop-blur border-4 rounded-xl" style={{ borderColor: '#D2691E' }}>
          <h2 className="text-lg font-bold mb-2" style={{ color: '#8B4513' }}>
            ⚠️ お断り
          </h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            この御神籤は完全に戯れ・楽しみの為に作られたものです。
            UUID と運勢には一切の因果関係はございません。
            人生の大事な決断に、この結果を用いることはお控えください。
            この御神籤の利用によって生じたいかなる事についても、
            作り手は責を負いません。
          </p>
        </div>

        <div className="mt-6 text-center text-sm" style={{ color: '#8B4513' }}>
          <p className="font-medium">技術の神様 🦀 WebAssembly × Next.js</p>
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

