import type { Metadata } from "next";
import "./globals.css";
import Footer from "@/components/Footer";
import { getBaseUrl } from "@/lib/base-url";

const baseUrl = getBaseUrl();
const description = "世界に一つの UUID で運だめし。2027年の運勢を一枚どうぞ。";

export const metadata: Metadata = {
  title: "UUID おみくじ - UUID Omikuji",
  description,
  keywords: ["UUID", "おみくじ", "占い", "fortune"],
  icons: {
    icon: '/icon',
    apple: '/apple-icon',
  },
  openGraph: {
    title: "UUID おみくじ - UUID Omikuji",
    description,
    url: baseUrl,
    siteName: "UUID おみくじ",
    locale: "ja_JP",
    type: "website",
    images: [
      {
        url: `${baseUrl}/api/og`,
        width: 1200,
        height: 630,
        alt: "UUID おみくじ",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "UUID おみくじ - UUID Omikuji",
    description,
    images: [
      {
        url: `${baseUrl}/api/og`,
        width: 1200,
        height: 630,
        alt: "UUID おみくじ",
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


