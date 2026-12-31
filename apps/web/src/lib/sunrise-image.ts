import { jitter } from "@/lib/jitter";
import type { Level } from "@/lib/omikuji-2027";

/**
 * 総合運の後ろに敷く、初日の出の絵。結果の画面と OGP の画像で使う。
 * 運がよいほど日が高く、光と金箔が増える。凶は日が顔を出すところ、大凶は夜明け前にする。
 */

interface Dawn {
  /** 空の色（上、中、下） */
  sky: [string, string, string];
  /** 山と手前の丘の色 */
  mountain: string;
  hill: string;
  /** 日の高さ。1 で総合運の真後ろ、0 で地平線 */
  height: number;
  /** 光の筋の濃さ（0〜1） */
  rays: number;
  /** 金箔の数 */
  flakes: number;
  stars: number;
  /** 光の筋と金箔を虹色にするか */
  isRainbow?: boolean;
}

const DAWNS: Record<Level, Dawn> = {
  超吉: { sky: ["#ff2f7e", "#ff9d2e", "#fff08a"], mountain: "#a83a6b", hill: "#6d1f55", height: 1, rays: 1, flakes: 180, stars: 0, isRainbow: true },
  大吉: { sky: ["#ff5a1f", "#ffa51f", "#ffe07a"], mountain: "#b5472b", hill: "#7d2b1c", height: 1, rays: 0.95, flakes: 90, stars: 0 },
  中吉: { sky: ["#ff7d4d", "#ffb45c", "#ffe7a3"], mountain: "#c06a55", hill: "#8a4636", height: 1, rays: 0.7, flakes: 40, stars: 0 },
  吉: { sky: ["#ffa987", "#ffd09a", "#fff0c4"], mountain: "#a98a92", hill: "#7f8f73", height: 1, rays: 0.45, flakes: 14, stars: 0 },
  凶: { sky: ["#5b6c9c", "#c78fa0", "#ffc08a"], mountain: "#4d5478", hill: "#363c58", height: 0.12, rays: 0.35, flakes: 0, stars: 8 },
  大凶: { sky: ["#141a3c", "#36366b", "#b5648a"], mountain: "#1f2348", hill: "#141733", height: -0.35, rays: 0.16, flakes: 0, stars: 46 },
};

export interface SunriseFrame {
  width: number;
  height: number;
  /** 総合運の中心。日が昇りきる場所 */
  x: number;
  y: number;
  /** 日の半径 */
  radius: number;
}

const RAY_COUNT = 20;
const GOLD = ["#fff6c2", "#ffd84a", "#ffffff"];
const RAINBOW = ["#ff5c8a", "#ffb02e", "#fff35c", "#5cf08a", "#4cc9ff", "#c77dff"];

function rays(length: number, isRainbow: boolean): string {
  const half = Math.PI / RAY_COUNT / 2;
  return Array.from({ length: RAY_COUNT }, (_, i) => {
    const angle = (i * 2 * Math.PI) / RAY_COUNT;
    const spread = half * (1 + jitter(i, 20) * 0.45);
    const at = (a: number) => `${(Math.cos(a) * length).toFixed(0)} ${(Math.sin(a) * length).toFixed(0)}`;
    const fill = isRainbow ? RAINBOW[i % RAINBOW.length] : "url(#ray)";
    return `<path d="M0 0L${at(angle - spread)}L${at(angle + spread)}Z" fill="${fill}"/>`;
  }).join("");
}

function flakes(count: number, colors: string[], { width, height }: SunriseFrame): string {
  return Array.from({ length: count }, (_, i) => {
    const x = ((jitter(i, 21) + 1) / 2) * width;
    const y = ((jitter(i, 22) + 1) / 2) * height;
    const size = 4 + (jitter(i, 23) + 1) * 4;
    const color = colors[i % colors.length];
    const delay = (jitter(i, 24) + 1).toFixed(2);
    return `<path class="flake" style="animation-delay:-${delay}s" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(jitter(i, 25) * 90).toFixed(0)}) scale(${(size / 10).toFixed(2)})" d="M-10 -3L-2 -8L9 -4L7 5L-4 8Z" fill="${color}"/>`;
  }).join("");
}

function stars(count: number, { width, height }: SunriseFrame): string {
  return Array.from({ length: count }, (_, i) => {
    const x = ((jitter(i, 26) + 1) / 2) * width;
    const y = ((jitter(i, 27) + 1) / 2) * height * 0.6;
    return `<circle class="flake" style="animation-delay:-${(jitter(i, 24) + 1).toFixed(2)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.6 + jitter(i, 28)).toFixed(1)}" fill="#fff"/>`;
  }).join("");
}

/** 段に合わせた初日の出の絵を、`img` の `src` に使える形で返す。 */
export function sunriseImage(level: Level, frame: SunriseFrame): string {
  const { width, height, x, y, radius } = frame;
  const dawn = DAWNS[level];
  const isRainbow = dawn.isRainbow ?? false;
  const horizon = height * 0.8;
  const sunY = horizon + (y - horizon) * dawn.height;
  const reach = Math.hypot(width, height);
  const peak = height * 0.56;
  const at = (dx: number) => (x + dx * height).toFixed(0);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dawn.sky[0]}"/><stop offset=".55" stop-color="${dawn.sky[1]}"/><stop offset="1" stop-color="${dawn.sky[2]}"/></linearGradient>
<radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${radius * 2.6}"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="#fff0a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient>
<radialGradient id="ray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${reach * 0.8}"><stop offset="0" stop-color="#fffbd6"/><stop offset=".5" stop-color="#fff2a6" stop-opacity=".6"/><stop offset="1" stop-color="#ffe88a" stop-opacity=".1"/></radialGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#fff6c4"/><stop offset="1" stop-color="#ffd447"/></radialGradient>
</defs>
<style>.rays{animation:turn ${isRainbow ? 14 : 90}s linear infinite}.flake{animation:twinkle 2s ease-in-out infinite alternate}@keyframes turn{to{transform:rotate(360deg)}}@keyframes twinkle{from{opacity:1}to{opacity:.35}}@media (prefers-reduced-motion:reduce){.rays,.flake{animation:none}}</style>
<rect width="${width}" height="${height}" fill="url(#sky)"/>
${stars(dawn.stars, frame)}
<g transform="translate(${x} ${sunY.toFixed(0)})">
<g opacity="${dawn.rays}"><g class="rays">${rays(reach, isRainbow)}</g></g>
<circle r="${radius * 2.6}" fill="url(#glow)" opacity="${Math.min(dawn.rays + 0.3, 1)}"/>
<circle r="${radius}" fill="url(#sun)"/>
</g>
<path d="M0 ${height}V${height * 0.86}L${at(-0.95)} ${height * 0.8}L${at(-0.16)} ${peak}L${at(-0.05)} ${peak + height * 0.03}L${at(0.05)} ${peak + height * 0.01}L${at(0.16)} ${peak}L${at(0.95)} ${height * 0.8}L${width} ${height * 0.86}V${height}Z" fill="${dawn.mountain}" opacity=".88"/>
<path d="M${at(-0.29)} ${height * 0.65}L${at(-0.16)} ${peak}L${at(-0.05)} ${peak + height * 0.03}L${at(0.05)} ${peak + height * 0.01}L${at(0.16)} ${peak}L${at(0.29)} ${height * 0.65}L${at(0.17)} ${height * 0.63}L${at(0.08)} ${height * 0.68}L${at(-0.02)} ${height * 0.63}L${at(-0.12)} ${height * 0.68}L${at(-0.2)} ${height * 0.63}Z" fill="#fff" opacity=".85"/>
<path d="M0 ${height}V${height * 0.93}Q${width * 0.25} ${height * 0.84} ${width * 0.5} ${height * 0.91}T${width} ${height * 0.89}V${height}Z" fill="${dawn.hill}"/>
${flakes(dawn.flakes, isRainbow ? RAINBOW : GOLD, frame)}
</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
