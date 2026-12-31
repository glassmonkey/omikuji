"use client";

import SiteHeader from "@/components/SiteHeader";
import SlipNumber from "@/components/SlipNumber";
import { useDrawOmikuji } from "@/hooks/useDrawOmikuji";
import { EMPTY_PAYLOAD } from "@/lib/share-payload";

/** まだ引いていない UUID。x と y には、引いたときに値が入る（UUIDv4 の形）。 */
const BLANK_UUID = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx";

export default function Home() {
  const { draw, isDrawing, error } = useDrawOmikuji();

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <SiteHeader lead="世界に一つの UUID で、新しい年の運だめし" />

        <div className="bg-slip paper-shadow border-2 border-torii p-1.5 max-w-2xl mx-auto">
          <div className="border border-torii text-center">
            <SlipNumber uuid={BLANK_UUID} />
            <div className="px-6 py-10">
              <p className="font-mincho font-bold text-torii tracking-widest">2027年 新春</p>
              <div className="text-7xl my-6" aria-hidden="true">
                🐑
              </div>
              <p className="font-mincho text-lg leading-relaxed text-gray-800 mb-8">
                筒を振って、一枚どうぞ。
                <br />
                気に入らなければ、結んでもう一枚。
              </p>
              <button
                onClick={() => draw(EMPTY_PAYLOAD)}
                disabled={isDrawing}
                className="w-full max-w-md bg-torii-gradient text-white py-4 px-6 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-60"
              >
                {isDrawing ? "筒を振っています..." : "おみくじを引く"}
              </button>
              {error && (
                <p className="mt-3 text-sm font-medium text-torii" role="alert">
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
