/**
 * おみくじ掛けの絵。結果の画面と OGP の画像で同じ絵を使うため、SVG の画像として作る。
 *
 * 結んだ数が増えるほど、縄がたるみ、紙の向きが乱れ、縄の外にまで結ばれていく。
 * 同じ数なら、いつも同じ絵になる。
 */

const WIDTH = 720;
const CENTER = WIDTH / 2;
/** 縄が2本のときの高さ。縄が増えると、その分だけ高くなる。 */
const BASE_HEIGHT = 300;
const MIN_ROPES = 2;
/** 結果の画面で張る縄の数の上限。 */
const MAX_ROPES = 3;
const FIRST_ROPE_Y = 62;
const ROPE_GAP = 96;
const KNOT_GAP = 132;
/** 描く紙の数の上限。これより多くても絵は変わらない。 */
const MAX_KNOTS = 50;
/** 乱れ方が一番ひどくなる数。 */
const FULL_MESS = 20;
/** 羊が見に来る数と、羊にも結ばれる数。 */
const SHEEP_FROM = 5;
const SHEEP_TIED_FROM = 15;

interface Point {
  x: number;
  y: number;
}

interface Scene {
  ropes: number;
  height: number;
  /** 乱れ方（0〜1） */
  mess: number;
}

/** index と用途から決まる、-1〜1 のばらつき。 */
function jitter(index: number, purpose: number): number {
  let value = Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(purpose + 1, 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 15), 0x2c1b3c6d);
  value = Math.imul(value ^ (value >>> 13), 0x297a2d39);
  return ((value ^ (value >>> 16)) >>> 0) / 0x7fffffff - 1;
}

/** 縄の両端の高さと、中央のたるみ。 */
function ropeShape(rope: number, mess: number) {
  const y = FIRST_ROPE_Y + rope * ROPE_GAP;
  const slope = 7 + 12 * mess;
  return {
    left: y + jitter(rope, 10) * slope,
    right: y + jitter(rope, 11) * slope,
    sag: 12 + (18 + 8 * jitter(rope, 12)) * mess,
  };
}

function ropeY(rope: number, x: number, mess: number): number {
  const { left, right, sag } = ropeShape(rope, mess);
  const at = (x - 34) / (WIDTH - 68);
  return left + (right - left) * at + sag * (1 - (2 * at - 1) ** 2);
}

/** 縄の左から数えた、結ぶ場所の順番。中央は総合運の後ろに隠れるので、端から結ぶ。 */
const SLOT_ORDER = [3, 0, 2, 1];
const KNOTS_PER_ROPE = SLOT_ORDER.length;

/** 縄に並べて結ぶ位置。埋まったら下の縄に移る。 */
function onRope(index: number, { mess }: Scene): Point {
  const rope = Math.floor(index / KNOTS_PER_ROPE);
  const slot = SLOT_ORDER[index % KNOTS_PER_ROPE];
  const x =
    CENTER + (slot - (KNOTS_PER_ROPE - 1) / 2) * KNOT_GAP + jitter(index, 0) * (20 + 20 * mess);
  return { x, y: ropeY(rope, x, mess) };
}

/** 縄が埋まったあとに結ぶ位置。縄の隙間、ほかの紙の先、柱、屋根、地面のどれか。 */
function anywhere(index: number, scene: Scene): Point & { tilt?: number } {
  const { ropes, height, mess } = scene;
  const place = (jitter(index, 1) + 1) / 2;
  const across = jitter(index, 2);
  const along = (jitter(index, 3) + 1) / 2;

  if (place < 0.45) {
    const x = CENTER + across * 300;
    return { x, y: ropeY(Math.floor(along * ropes * 0.999), x, mess) };
  }
  if (place < 0.65) {
    const host = onRope(Math.floor(along * KNOTS_PER_ROPE * ropes * 0.999), scene);
    return { x: host.x + across * 18, y: host.y + 46 };
  }
  if (place < 0.77) {
    return { x: across < 0 ? 33 : WIDTH - 33, y: 50 + along * (height - 130) };
  }
  if (place < 0.85) {
    return { x: CENTER + across * 330, y: 26 };
  }
  // 地面に落ちた紙。寝かせて重ねる
  return { x: CENTER + across * 320, y: height - 12 - along * 22, tilt: across * 100 + (across < 0 ? -40 : 40) };
}

function knot(index: number, scene: Scene, isNew: boolean): string {
  const isOnRope = index < KNOTS_PER_ROPE * scene.ropes;
  const position: Point & { tilt?: number } = isOnRope ? onRope(index, scene) : anywhere(index, scene);
  const tilt = position.tilt ?? jitter(index, 4) * (9 + 30 * scene.mess);
  const scale = 1.2 + jitter(index, 5) * 0.12;
  const shape = Math.floor(((jitter(index, 6) + 1) / 2) * KNOT_SHAPES.length * 0.999);
  const place = `translate(${position.x.toFixed(1)} ${position.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${scale.toFixed(2)})`;
  return `<g transform="${place}"><use href="#knot${shape}" xlink:href="#knot${shape}"${isNew ? ' class="new"' : ""}/></g>`;
}

/** 折って細長くした紙の、結び目から垂れた片側。 */
function tail(length: number, angle: number, fill: string): string {
  const print = [0.38, 0.5, 0.62, 0.74]
    .map((at) => `<path d="M-4 ${length * at}h${at === 0.5 ? 5 : 8}" stroke="#8d8171" stroke-width="1.6"/>`)
    .join("");
  return `<g transform="rotate(${angle})">
<path d="M-7 0L7 0L8 ${length}L-8 ${length - 5}Z" fill="${fill}" stroke="#cdbfa5" stroke-width=".8"/>
<path d="M3 0L7 0L8 ${length}L3.6 ${length - 1.6}Z" fill="#b9a988" opacity=".28"/>
<path d="M-5 ${length * 0.25}L-5.6 ${length - 9}" stroke="#c62828" stroke-width="1.2"/>
${print}</g>`;
}

/** 紙の形。左右の長さと開き方を変えて、同じ形が並ばないようにする。 */
const KNOT_SHAPES = [
  { left: 60, right: 56, leftAngle: 15, rightAngle: -15 },
  { left: 68, right: 48, leftAngle: 8, rightAngle: -24 },
  { left: 50, right: 66, leftAngle: 27, rightAngle: -9 },
  { left: 62, right: 60, leftAngle: 32, rightAngle: -30 },
];

const KNOT_DEFS = KNOT_SHAPES.map(
  ({ left, right, leftAngle, rightAngle }, index) => `<g id="knot${index}">
<g transform="translate(4 5)" fill="#5b3a1a" opacity=".16"><path transform="rotate(${leftAngle})" d="M-7 0H7L8 ${left}L-8 ${left - 5}Z"/><path transform="rotate(${rightAngle})" d="M-7 0H7L8 ${right}L-8 ${right - 5}Z"/></g>
${tail(right, rightAngle, "url(#paperShade)")}${tail(left, leftAngle, "url(#paper)")}
<path d="M-13 -9Q0 -15 13 -9L15 6Q0 14 -15 6Z" fill="url(#paper)" stroke="#c4b596" stroke-width=".9"/>
<path d="M-13 -8L10 9L15 6L13 -9Q6 -12 0 -12Z" fill="#fffef9" stroke="#d3c6aa" stroke-width=".7"/>
<path d="M-15 6Q0 14 10 9L-3 -1Z" fill="#b9a988" opacity=".35"/>
<path d="M-9 -8L11 6" stroke="#c62828" stroke-width="1.1" opacity=".8"/>
</g>`
).join("");

function rope(index: number, mess: number): string {
  const { left, right, sag } = ropeShape(index, mess);
  const middle = (left + right) / 2 + sag * 2;
  const curve = `M34 ${left.toFixed(1)}Q${CENTER} ${middle.toFixed(1)} ${WIDTH - 34} ${right.toFixed(1)}`;
  const strands = Array.from({ length: 66 }, (_, i) => {
    const x = 40 + i * 9.8;
    return `M${x.toFixed(1)} ${(ropeY(index, x, mess) + 4.5).toFixed(1)}q3 -1 6 -9`;
  }).join("");
  return `<path d="${curve}" transform="translate(2 5)" stroke="#5b3a1a" stroke-width="9" opacity=".15" fill="none"/>
<path d="${curve}" stroke="#c79a4b" stroke-width="11" fill="none"/>
<path d="${curve}" transform="translate(0 -3)" stroke="#e8c882" stroke-width="3" fill="none"/>
<path d="${strands}" stroke="#8a6428" stroke-width="1.5" opacity=".75" fill="none"/>`;
}

function post(x: number, lean: number, height: number): string {
  return `<g transform="rotate(${lean.toFixed(2)} ${x + 13} ${height})">
<rect x="${x + 5}" y="22" width="26" height="${height}" fill="#5b3a1a" opacity=".15"/>
<rect x="${x}" y="14" width="26" height="${height}" fill="url(#wood)"/>
<path d="M${x + 7} 24V${height}M${x + 12} 40Q${x + 15} 120 ${x + 12} ${height}M${x + 19} 24Q${x + 17} 160 ${x + 20} ${height}" stroke="#5a2f10" stroke-width="1" opacity=".45" fill="none"/></g>`;
}

/** 見に来た羊。数が増えると、羊にも結ばれる。 */
function sheep(musubi: number, height: number): string {
  if (musubi < SHEEP_FROM) return "";
  const wool = [[-30, 0, 20], [-12, -14, 22], [12, -15, 22], [30, -2, 20], [14, 10, 22], [-14, 11, 22]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
    .join("");
  const tied =
    musubi < SHEEP_TIED_FROM
      ? ""
      : `<use href="#knot1" xlink:href="#knot1" transform="translate(-52 -20) rotate(24) scale(.62)"/>
<use href="#knot3" xlink:href="#knot3" transform="translate(4 -30) rotate(-14) scale(.7)"/>
<use href="#knot0" xlink:href="#knot0" transform="translate(32 -10) rotate(-32) scale(.62)"/>`;
  return `<g transform="translate(560 ${height - 46})">
<path d="M-20 20V42M-8 22V42M14 22V42M26 20V42" stroke="#4a4038" stroke-width="7" stroke-linecap="round"/>
<g fill="#d8cfbf" transform="translate(2 4)">${wool}</g><g fill="#fffaf0">${wool}</g>
<ellipse cx="-46" cy="-6" rx="15" ry="19" fill="#5a4e44"/>
<ellipse cx="-31" cy="-14" rx="10" ry="5" fill="#5a4e44" transform="rotate(24 -31 -14)"/>
<circle cx="-45" cy="-23" r="11" fill="#fffaf0"/>
<circle cx="-51" cy="-8" r="3.6" fill="#fff"/><circle cx="-41" cy="-8" r="3.6" fill="#fff"/>
<circle cx="-51" cy="-9.5" r="1.8" fill="#222"/><circle cx="-41" cy="-9.5" r="1.8" fill="#222"/>
<path d="M-50 4q4 3 8 0" stroke="#e8d9c4" stroke-width="1.6" fill="none"/>${tied}</g>`;
}

interface MusubiImageOptions {
  /** 最後の1枚を結ぶ動きを付ける */
  isTying?: boolean;
  maxRopes?: number;
}

/** 結んだ数に合わせた絵を、`img` の `src` に使える形と大きさで返す。 */
export function musubiImage(
  musubi: number,
  { isTying = false, maxRopes = MAX_ROPES }: MusubiImageOptions = {}
) {
  const ropes = Math.min(Math.max(Math.ceil(musubi / KNOTS_PER_ROPE), MIN_ROPES), maxRopes);
  const extraHeight = (ropes - MIN_ROPES) * ROPE_GAP;
  const height = BASE_HEIGHT + extraHeight;
  const mess = Math.min(musubi / FULL_MESS, 1);
  const scene = { ropes, height, mess };
  const count = Math.min(musubi, MAX_KNOTS);
  const knots = Array.from({ length: count }, (_, i) =>
    knot(i, scene, isTying && i === count - 1)
  ).join("");
  const ropeLines = Array.from({ length: ropes }, (_, i) => rope(i, mess)).join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c9a4"/><stop offset=".6" stop-color="#fde8cc"/><stop offset="1" stop-color="#fff6e3"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8622f"/><stop offset=".4" stop-color="#8b4a1f"/><stop offset="1" stop-color="#5f2f10"/></linearGradient>
<linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9443a"/><stop offset="1" stop-color="#97190f"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe5cf"/><stop offset=".3" stop-color="#fffdf6"/><stop offset="1" stop-color="#f6eedb"/></linearGradient>
<linearGradient id="paperShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9ccb0"/><stop offset=".4" stop-color="#f3ead6"/><stop offset="1" stop-color="#e9dec5"/></linearGradient>
${KNOT_DEFS}
</defs>
<style>.new{animation:tie .6s ease-out}@keyframes tie{from{opacity:0;transform:translateY(70px) rotate(-30deg)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.new{animation:none}}</style>
<rect width="${WIDTH}" height="${height}" fill="url(#sky)"/>
<g transform="translate(0 ${extraHeight + 20})">
<circle cx="560" cy="130" r="54" fill="#ea5a43" opacity=".55"/>
<path d="M0 280V232L120 196L235 128L262 138L286 126L400 200L520 226L720 206V280Z" fill="#a9b9c6" opacity=".6"/>
<path d="M204 146L235 128L262 138L286 126L314 144L292 152L276 144L258 158L238 146L222 155Z" fill="#fff" opacity=".85"/>
<path d="M0 280V256Q180 228 360 252T720 244V280Z" fill="#8fa58a" opacity=".55"/>
</g>
${ropeLines}${post(20, 1.6 * mess, height)}${post(WIDTH - 46, -1.2 * mess, height)}
<g transform="rotate(${(1.1 * mess).toFixed(2)} ${CENTER} 16)">
<path d="M-20 5Q360 22 740 5V24Q360 38 -20 24Z" fill="url(#roof)"/>
<path d="M-20 24Q360 38 740 24V29Q360 43 -20 29Z" fill="#4a1008" opacity=".5"/>
</g>
${knots}${sheep(musubi, height)}
</svg>`;

  return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, width: WIDTH, height };
}
