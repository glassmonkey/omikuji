import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UUID おみくじ - UUID Omikuji",
  description: "UUIDで運勢を占うジョークサイト。あなたのUUIDは今日どんな運勢？",
  keywords: ["UUID", "おみくじ", "占い", "fortune", "joke"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
        {children}
      </body>
    </html>
  );
}


