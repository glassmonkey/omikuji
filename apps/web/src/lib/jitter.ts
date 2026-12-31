/** index と用途から決まる、-1〜1 のばらつき。同じ引数なら、いつも同じ値になる。 */
export function jitter(index: number, purpose: number): number {
  let value = Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(purpose + 1, 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 15), 0x2c1b3c6d);
  value = Math.imul(value ^ (value >>> 13), 0x297a2d39);
  return ((value ^ (value >>> 16)) >>> 0) / 0x7fffffff - 1;
}
