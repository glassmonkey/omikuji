import Link from "next/link";

/** 全ページ共通の見出し。 */
export default function SiteHeader({ lead }: { lead: string }) {
  return (
    <header className="text-center mb-8">
      <div className="text-6xl md:text-7xl mb-3 animate-sway" aria-hidden="true">
        ⛩️
      </div>
      <h1 className="text-4xl md:text-5xl font-bold font-mincho text-torii text-shadow-japanese">
        <Link href="/" className="hover:opacity-80 transition-opacity">
          UUID おみくじ
        </Link>
      </h1>
      <p className="mt-3 text-gray-700 font-medium">{lead}</p>
    </header>
  );
}
