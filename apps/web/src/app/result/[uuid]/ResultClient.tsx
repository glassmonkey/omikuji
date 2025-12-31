"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useFortune } from "@/hooks/useOmikuji";

type FortuneLevel = "大吉" | "中吉" | "吉" | "凶" | "大凶";

interface CategoryMessage {
  name: string;
  message: string;
  icon: string;
}

interface FortuneResult {
  overall_level: string;
  overall_score: number;
  categories: CategoryMessage[];
}

const fortunes: Record<FortuneLevel, { message: string; color: string; bgColor: string }> = {
  大吉: {
    message: "素晴らしい運勢です！今日は何をやってもうまくいきそう。",
    color: "text-yellow-800",
    bgColor: "bg-gradient-to-br from-yellow-400 via-yellow-300 to-amber-400",
  },
  中吉: {
    message: "良い運勢です。前向きに物事に取り組んでいきましょう。",
    color: "text-orange-800",
    bgColor: "bg-gradient-to-br from-orange-300 via-amber-200 to-orange-300",
  },
  吉: {
    message: "平穏な一日になりそうです。",
    color: "text-green-800",
    bgColor: "bg-gradient-to-br from-green-200 via-emerald-100 to-green-200",
  },
  凶: {
    message: "今日は無理をせず、慎重に過ごしましょう。",
    color: "text-gray-700",
    bgColor: "bg-gradient-to-br from-gray-300 via-slate-200 to-gray-300",
  },
  大凶: {
    message: "今日は大人しくしていた方が良いかも...でもジョークですよ！",
    color: "text-gray-600",
    bgColor: "bg-gradient-to-br from-gray-400 via-gray-300 to-slate-400",
  },
};

interface ResultClientProps {
  uuid: string;
  serverFortune: FortuneResult | null;
}

export default function ResultClient({ uuid, serverFortune }: ResultClientProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  
  // カスタムフックで運勢結果を取得（CSR結果を優先、なければクライアント側で計算）
  const { fortune, isLoading } = useFortune(uuid, serverFortune);

  // 結果がまだ取得できていない場合はローディング表示
  if (!fortune || isLoading) {
    return (
      <main className="min-h-screen p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-sway">⛩️</div>
          <p className="text-xl font-bold text-gray-700">運勢を確認中...</p>
        </div>
      </main>
    );
  }

  const processFortuneResult = (
    level: string
  ): { message: string; color: string; bgColor: string } => {
    const fortuneLevel = level as FortuneLevel;
    return fortunes[fortuneLevel];
  };

  const copyUrl = async () => {
    // client=1パラメータを含まないクリーンなURLを生成
    // シェアされたURLから直接アクセスする人はSSRで結果を取得する
    const url = `${window.location.origin}/result/${uuid}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy URL:", err);
    }
  };

  const shareX = () => {
    // client=1パラメータを含まないクリーンなURLを生成
    // シェアされたURLから直接アクセスする人はSSRで結果を取得する
    const url = `${window.location.origin}/result/${uuid}`;
    const text = `UUIDおみくじで総合運 ${fortune.overall_level} でした！`;
    const hashtags = "UUIDおみくじ"; // ハッシュタグを追加
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}&hashtags=${encodeURIComponent(hashtags)}`,
      "_blank"
    );
  };

  const generateNewFortune = () => {
    router.push("/");
  };

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8 relative">
          <div className="text-6xl md:text-7xl mb-4 animate-sway">⛩️</div>
          <Link href="/">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-shadow-japanese hover:opacity-80 transition-opacity cursor-pointer" style={{ color: '#C62828' }}>
              UUID おみくじ
            </h1>
          </Link>
          <div className="inline-block bg-white/80 backdrop-blur-sm rounded-lg px-6 py-3 shadow-md mb-2">
            <p className="text-gray-700 font-medium">
              あなたのUUIDで今日の運勢を占います
            </p>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            ※これは完全にジョークサイトです。真面目に受け取らないでください 😄
          </p>
        </div>

        <div className="space-y-6 animate-fade-in">
            {/* 新しいおみくじを引くボタン */}
            <div className="text-center">
              <button
                onClick={generateNewFortune}
                className="bg-white/90 border-4 py-4 px-8 rounded-xl font-bold hover:bg-white transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
                style={{ 
                  color: '#C62828',
                  borderColor: '#D2691E'
                }}
              >
                🎲 もう一度御神籤を引く
              </button>
            </div>

            {/* 総合運 - 御神籤風 */}
            <div className="bg-white/95 backdrop-blur rounded-xl shadow-2xl p-8 border-4 paper-shadow" style={{ borderColor: '#D2691E' }}>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="text-3xl">🌸</span>
                  <h2 className="text-2xl md:text-3xl font-bold" style={{ color: '#8B4513' }}>
                    御神託
                  </h2>
                  <span className="text-3xl">🌸</span>
                </div>
                
                {/* 運勢レベル - 和紙に書かれた文字風 */}
                <div className={`inline-block px-8 py-6 rounded-lg mb-4 ${processFortuneResult(fortune.overall_level).bgColor}`}>
                  <div
                    className={`text-5xl md:text-7xl font-bold ${
                      processFortuneResult(fortune.overall_level).color
                    }`}
                    style={{
                      textShadow: '3px 3px 6px rgba(139, 69, 19, 0.2)',
                      fontFamily: 'serif',
                    }}
                  >
                    {fortune.overall_level}
                  </div>
                </div>
                
                <p className="text-gray-800 text-lg mb-6 leading-relaxed font-medium">
                  {processFortuneResult(fortune.overall_level).message}
                </p>
                
                <div className="bg-amber-50/50 rounded-lg p-4 border-2" style={{ borderColor: '#D2691E' }}>
                  <p className="text-sm font-medium mb-1" style={{ color: '#8B4513' }}>あなたの UUID</p>
                  <p className="text-xs font-mono text-gray-700 break-all">
                    {uuid}
                  </p>
                </div>
              </div>
            </div>

            {/* カテゴリ別メッセージ */}
            <div className="bg-white/95 backdrop-blur rounded-xl shadow-xl p-6 md:p-8 border-4" style={{ borderColor: '#D2691E' }}>
              <h3 className="text-xl md:text-2xl font-bold mb-6 text-center" style={{ color: '#8B4513' }}>
                各運勢
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fortune.categories.map((category) => (
                  <div
                    key={category.name}
                    className="bg-amber-50/60 rounded-lg p-4 border-2 hover:shadow-md transition-shadow"
                    style={{ borderColor: '#D2B48C' }}
                  >
                    <div className="flex items-center mb-2">
                      <span className="text-2xl mr-2">{category.icon}</span>
                      <span className="font-bold" style={{ color: '#8B4513' }}>
                        {category.name}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {category.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* シェアボタン */}
            <div className="bg-white/95 backdrop-blur rounded-xl shadow-xl p-6 border-4" style={{ borderColor: '#D2691E' }}>
              <p className="text-sm font-bold text-center mb-4" style={{ color: '#8B4513' }}>
                この結果をシェア
              </p>
              <div className="flex gap-3 justify-center flex-wrap">
                <button
                  onClick={copyUrl}
                  className="flex-1 min-w-[140px] max-w-xs bg-amber-100 hover:bg-amber-200 py-3 px-4 rounded-lg font-bold transition-all text-sm shadow-md hover:shadow-lg border-2"
                  style={{ 
                    color: '#8B4513',
                    borderColor: '#D2691E'
                  }}
                >
                  {copied ? "✓ コピーしました" : "🔗 URLをコピー"}
                </button>
                <button
                  onClick={shareX}
                  className="flex-1 min-w-[140px] max-w-xs text-white py-3 px-4 rounded-lg font-bold transition-all text-sm shadow-md hover:shadow-lg"
                  style={{
                    background: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
                  }}
                >
                  X でシェア
                </button>
              </div>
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

      </div>
    </main>
  );
}

