import type { Metadata } from "next";
import "./globals.css";

const baseUrl = process.env.VERCEL_URL 
  ? `https://${process.env.VERCEL_URL}` 
  : process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  title: "UUID おみくじ - UUID Omikuji",
  description: "UUIDで運勢を占うジョークサイト。あなたのUUIDは今日どんな運勢？",
  keywords: ["UUID", "おみくじ", "占い", "fortune", "joke"],
  openGraph: {
    title: "UUID おみくじ - UUID Omikuji",
    description: "UUIDで運勢を占うジョークサイト。あなたのUUIDは今日どんな運勢？",
    url: baseUrl,
    siteName: "UUID おみくじ",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "UUID おみくじ - UUID Omikuji",
    description: "UUIDで運勢を占うジョークサイト。あなたのUUIDは今日どんな運勢？",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased min-h-screen bg-washi">
        {children}
      </body>
    </html>
  );
}


