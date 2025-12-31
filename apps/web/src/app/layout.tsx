import type { Metadata } from "next";
import "./globals.css";
import Footer from "@/components/Footer";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL 
  ? process.env.NEXT_PUBLIC_BASE_URL
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  title: "UUID おみくじ - UUID Omikuji",
  description: "UUIDで運勢を占うジョークサイト。あなたのUUIDは今日どんな運勢？",
  keywords: ["UUID", "おみくじ", "占い", "fortune", "joke"],
  icons: {
    icon: '/icon',
    apple: '/apple-icon',
  },
  openGraph: {
    title: "UUID おみくじ - UUID Omikuji",
    description: "UUIDで運勢を占うジョークサイト。あなたのUUIDは今日どんな運勢？",
    url: baseUrl,
    siteName: "UUID おみくじ",
    locale: "ja_JP",
    type: "website",
    images: [
      {
        url: `${baseUrl}/api/og`,
        width: 1200,
        height: 630,
        alt: "UUID おみくじ - UUIDで運勢を占うジョークサイト",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "UUID おみくじ - UUID Omikuji",
    description: "UUIDで運勢を占うジョークサイト。あなたのUUIDは今日どんな運勢？",
    images: [
      {
        url: `${baseUrl}/api/og`,
        width: 1200,
        height: 630,
        alt: "UUID おみくじ - UUIDで運勢を占うジョークサイト",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased min-h-screen bg-washi flex flex-col">
        <main className="flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}


