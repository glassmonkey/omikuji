import { Metadata } from "next";
import { calculateFortune, isValidUuid } from "@/lib/fortune-server";
import ResultClient from "./ResultClient";
import { notFound } from "next/navigation";

type Props = {
  params: { uuid: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

// 動的メタデータの生成（OGP/SEO対応）
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { uuid } = params;
  
  // UUIDが有効かどうかをチェック
  if (!isValidUuid(uuid)) {
    return {
      title: "無効なUUID - UUID おみくじ",
      description: "UUIDで運勢を占うジョークサイト",
    };
  }

  // サーバーサイドで運勢を計算（WASM使用）
  // OGPとメタデータ生成のために必要
  // client=1パラメータがあってもOGPのために計算は実行
  const fortune = await calculateFortune(uuid);

  // ベースURLの生成（本番環境と開発環境を適切に処理）
  // 優先順位: NEXT_PUBLIC_BASE_URL > VERCEL_PROJECT_PRODUCTION_URL > VERCEL_URL > localhost
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL 
    ? process.env.NEXT_PUBLIC_BASE_URL
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

  const ogImageUrl = `${baseUrl}/api/og?uuid=${uuid}`;
  const resultUrl = `${baseUrl}/result/${uuid}`;

  return {
    title: `${fortune.overall_level} - UUID おみくじの結果`,
    description: `あなたのUUID ${uuid} の運勢は ${fortune.overall_level} です！`,
    alternates: {
      canonical: baseUrl, // トップページをcanonicalに設定（重複コンテンツ対策）
    },
    openGraph: {
      title: `${fortune.overall_level} - UUID おみくじの結果`,
      description: `あなたの運勢は ${fortune.overall_level} です！`,
      url: resultUrl,
      siteName: "UUID おみくじ",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `UUID おみくじの結果 - ${fortune.overall_level}`,
        },
      ],
      locale: "ja_JP",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${fortune.overall_level} - UUID おみくじの結果`,
      description: `あなたの運勢は ${fortune.overall_level} です！`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `UUID おみくじの結果 - ${fortune.overall_level}`,
        },
      ],
    },
  };
}

export default async function ResultPage({ params, searchParams }: Props) {
  const { uuid } = params;

  // UUIDの検証
  if (!isValidUuid(uuid)) {
    notFound();
  }

  // client=1パラメータの確認
  const isClientRendered = searchParams.client === "1";

  // クライアント側で計算済みの場合はサーバー側の計算をスキップ
  if (isClientRendered) {
    return <ResultClient uuid={uuid} serverFortune={null} />;
  }

  // 直接アクセスの場合: サーバーサイドで運勢を計算（SSR）
  const fortune = await calculateFortune(uuid);

  return <ResultClient uuid={uuid} serverFortune={fortune} />;
}

