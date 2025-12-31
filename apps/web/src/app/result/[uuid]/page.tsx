import { Metadata } from "next";
import ResultClient from "./ResultClient";

type Props = {
  params: { uuid: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

// 動的メタデータの生成
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { uuid } = params;
  
  // UUIDが有効かどうかの簡易チェック
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  
  if (!uuidRegex.test(uuid)) {
    return {
      title: "無効なUUID - UUID おみくじ",
      description: "UUIDで運勢を占うジョークサイト",
    };
  }

  const baseUrl = process.env.VERCEL_URL 
    ? `https://${process.env.VERCEL_URL}` 
    : process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  const ogImageUrl = `${baseUrl}/api/og?uuid=${uuid}`;
  const resultUrl = `${baseUrl}/result/${uuid}`;

  return {
    title: "UUID おみくじの結果 - UUID Omikuji",
    description: `あなたのUUID ${uuid} の運勢をチェック！`,
    openGraph: {
      title: "UUID おみくじの結果",
      description: "あなたの運勢は...？",
      url: resultUrl,
      siteName: "UUID おみくじ",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: "UUID おみくじの結果",
        },
      ],
      locale: "ja_JP",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "UUID おみくじの結果",
      description: "あなたの運勢は...？",
      images: [ogImageUrl],
    },
  };
}

export default function ResultPage({ params }: Props) {
  return <ResultClient uuid={params.uuid} />;
}

