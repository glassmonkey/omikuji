import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBaseUrl } from "@/lib/base-url";
import { isValidUuid } from "@/lib/fortune-server";
import { drawFortune2027 } from "@/lib/fortune-2027-server";
import { ogImagePath, sharePath } from "@/lib/omikuji-2027";
import { PAYLOAD_PARAM, decodePayload } from "@/lib/share-payload";
import Result2027Client from "./Result2027Client";

type Props = {
  params: { uuid: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export function generateMetadata({ params, searchParams }: Props): Metadata {
  const { uuid } = params;
  if (!isValidUuid(uuid)) {
    return { title: "おみくじが見つかりません - UUID おみくじ" };
  }

  const { overall_level: level, overall_message: description } = drawFortune2027(uuid);
  const payload = decodePayload(searchParams[PAYLOAD_PARAM]);
  const baseUrl = getBaseUrl();
  const title = `${level} - UUID おみくじ 2027`;
  const images = [
    {
      url: `${baseUrl}${ogImagePath(uuid, payload)}`,
      width: 1200,
      height: 630,
      alt: `UUID おみくじ 2027の結果 - ${level}`,
    },
  ];

  return {
    title,
    description,
    alternates: { canonical: baseUrl },
    openGraph: {
      title,
      description,
      url: `${baseUrl}${sharePath(uuid, payload)}`,
      siteName: "UUID おみくじ",
      images,
      locale: "ja_JP",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function Result2027Page({ params, searchParams }: Props) {
  const { uuid } = params;
  if (!isValidUuid(uuid)) notFound();

  // 引いた本人がサイトの中で移ってきたときは、判定をブラウザに任せる
  const payload = decodePayload(searchParams[PAYLOAD_PARAM]);

  return (
    <Result2027Client
      key={uuid}
      uuid={uuid}
      payload={payload}
      serverFortune={payload.client ? null : drawFortune2027(uuid)}
    />
  );
}
