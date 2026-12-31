"use client";

import { useState } from "react";
import MusubiRack from "@/components/MusubiRack";
import SiteHeader from "@/components/SiteHeader";
import SlipNumber from "@/components/SlipNumber";
import { useDrawOmikuji } from "@/hooks/useDrawOmikuji";
import { useFortune2027 } from "@/hooks/useFortune2027";
import {
  LEVEL_COLORS,
  sharePath,
  shareText,
  tieOne,
  type Fortune2027,
  type Level,
} from "@/lib/omikuji-2027";
import { EMPTY_PAYLOAD, type SharePayload } from "@/lib/share-payload";

/** 結ぶ動きを見せてから次のくじへ移るまでの時間（ミリ秒）。 */
const TYING_MS = 700;

interface Result2027ClientProps {
  uuid: string;
  payload: SharePayload;
  serverFortune: Fortune2027 | null;
}

export default function Result2027Client({
  uuid,
  payload,
  serverFortune,
}: Result2027ClientProps) {
  // シェアの URL から来た人なら false
  const isDrawer = payload.client;
  const { fortune, hasError } = useFortune2027(uuid, serverFortune);
  const { draw, isDrawing, error } = useDrawOmikuji();
  const [isTying, setIsTying] = useState(false);

  if (!fortune) {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center text-center">
        <div className="text-6xl mb-4 animate-sway" aria-hidden="true">
          ⛩️
        </div>
        <p className="text-xl font-bold font-mincho text-gray-700" role="status">
          {hasError ? "おみくじを開けませんでした" : "おみくじを開いています..."}
        </p>
        {hasError && (
          <a href={sharePath(uuid, payload)} className="mt-4 underline text-torii font-bold">
            もう一度開く
          </a>
        )}
      </div>
    );
  }

  const tieAndDraw = () => {
    setIsTying(true);
    // 結ぶ動きは紙の上のほうで見せる
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      draw(tieOne(payload));
      setIsTying(false);
    }, TYING_MS);
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <SiteHeader lead="2027年 新春の運勢" />

        <div className="space-y-6 animate-fade-in">
          <OmikujiSlip
            uuid={uuid}
            fortune={fortune}
            musubi={isTying ? tieOne(payload).musubi : payload.musubi}
            isTying={isTying}
          />

          <div className="text-center">
            <button
              onClick={isDrawer ? tieAndDraw : () => draw(EMPTY_PAYLOAD)}
              disabled={isTying || isDrawing}
              className="w-full max-w-md bg-torii-gradient text-white py-4 px-3 rounded-lg font-bold text-base sm:text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-60"
            >
              {drawButtonLabel(isDrawer, isTying, isDrawing)}
            </button>
            {error && (
              <p className="mt-3 text-sm font-medium text-torii" role="alert">
                {error}
              </p>
            )}
          </div>

          <ShareButtons uuid={uuid} payload={payload} level={fortune.overall_level} />
          <RateTable fortune={fortune} />
        </div>
      </div>
    </div>
  );
}

function drawButtonLabel(isDrawer: boolean, isTying: boolean, isDrawing: boolean): string {
  if (isTying) return "結んでいます...";
  if (isDrawing) return "筒を振っています...";
  return isDrawer ? "このおみくじを結んで、もう一度引く" : "わたしも引く";
}

function LevelBadge({ level }: { level: Level }) {
  const { text, background } = LEVEL_COLORS[level];
  return (
    <span
      className="inline-block w-14 shrink-0 text-center rounded font-mincho font-bold text-sm py-0.5"
      style={{ color: text, background }}
    >
      {level}
    </span>
  );
}

interface OmikujiSlipProps {
  uuid: string;
  fortune: Fortune2027;
  musubi: number;
  isTying: boolean;
}

/** おみくじの紙。総合運の後ろに、これまで結んだおみくじを敷く。 */
function OmikujiSlip({ uuid, fortune, musubi, isTying }: OmikujiSlipProps) {
  const { text, background } = LEVEL_COLORS[fortune.overall_level];
  return (
    <article className="bg-slip paper-shadow border-2 border-torii p-1.5">
      <div className="border border-torii">
        <SlipNumber uuid={uuid} />

        {/* 結んだあとは、下に来る羊がひと言で隠れないように、下を空ける */}
        <div
          className={`relative text-center px-2 sm:px-4 pt-8 border-b-2 border-torii ${musubi > 0 ? "pb-20" : "pb-8"}`}
        >
          {musubi > 0 && <MusubiRack musubi={musubi} isTying={isTying} />}
          <h2
            className="relative inline-block font-mincho font-bold text-7xl md:text-8xl border-4 border-double border-torii px-10 py-5"
            style={{ color: text, background }}
          >
            {fortune.overall_level}
          </h2>
          <p
            className={`relative mt-6 mx-auto w-fit font-mincho text-lg md:text-xl leading-relaxed text-gray-900 ${
              musubi > 0 ? "rounded bg-[#FFFDF5]/80 px-1 sm:px-4 py-1" : ""
            }`}
          >
            {/* 言葉の途中で折り返さないように、文の区切りで折り返す */}
            {fortune.overall_message.split(/(?<=。)/).map((sentence) => (
              <span key={sentence} className="inline-block [text-wrap:balance]">
                {sentence}
              </span>
            ))}
          </p>
        </div>

        <ul className="divide-y divide-torii/30">
          {fortune.categories.map(({ name, level, message }) => (
            <li
              key={name}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 md:px-8 py-3 font-mincho md:text-lg"
            >
              <span className="grow sm:grow-0 sm:w-[7.2em] font-bold text-torii">{name}</span>
              <LevelBadge level={level} />
              <span className="w-full sm:w-auto text-gray-900">{message}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

interface ShareButtonsProps {
  uuid: string;
  payload: SharePayload;
  level: Level;
}

function ShareButtons({ uuid, payload, level }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = () => `${window.location.origin}${sharePath(uuid, payload)}`;

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy URL:", err);
    }
  };

  const shareX = () => {
    const params = new URLSearchParams({
      text: shareText(level),
      url: shareUrl(),
      hashtags: "UUIDおみくじ",
    });
    window.open(`https://twitter.com/intent/tweet?${params}`, "_blank");
  };

  return (
    <div className="flex gap-3 justify-center flex-wrap">
      <button
        onClick={shareX}
        className="flex-1 min-w-[140px] max-w-xs bg-black text-white py-3 px-4 rounded-lg font-bold text-sm shadow-md hover:shadow-lg transition-all"
      >
        X でシェア
      </button>
      <button
        onClick={copyUrl}
        className="flex-1 min-w-[140px] max-w-xs bg-amber-100 hover:bg-amber-200 text-wood border border-wood py-3 px-4 rounded-lg font-bold text-sm shadow-md hover:shadow-lg transition-all"
      >
        {copied ? "✓ コピーしました" : "🔗 URLをコピー"}
      </button>
    </div>
  );
}

function RateTable({ fortune }: { fortune: Fortune2027 }) {
  return (
    <section className="bg-white/90 rounded-lg shadow-md p-6">
      <h3 className="text-center font-mincho font-bold text-lg text-wood mb-4">
        総合運の出る割合
      </h3>
      <ul className="max-w-md mx-auto space-y-2">
        {fortune.rates.map(({ level, percent }) => {
          const isCurrent = level === fortune.overall_level;
          return (
            <li
              key={level}
              className="flex items-center gap-3"
              aria-current={isCurrent ? "true" : undefined}
            >
              <LevelBadge level={level} />
              <span className="flex-1 h-3 rounded-full bg-amber-50 overflow-hidden" aria-hidden="true">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${percent}%`, background: isCurrent ? "#C62828" : "#D2B48C" }}
                />
              </span>
              <span className={`w-12 text-right tabular-nums ${isCurrent ? "font-bold text-torii" : "text-gray-700"}`}>
                {percent}%
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
