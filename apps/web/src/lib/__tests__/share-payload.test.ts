import { compressToEncodedURIComponent } from "lz-string";
import { describe, expect, it } from "vitest";
import { decodePayload, encodePayload } from "@/lib/share-payload";

describe("encodePayload", () => {
  it("既定値だけなら、空になる", () => {
    expect(encodePayload({ musubi: 0, client: false })).toBe("");
  });

  it.each([1, 3, 42, 255])("結んだ数 %i は、URL に使える文字だけになり、元に戻せる", (musubi) => {
    const encoded = encodePayload({ musubi, client: true });

    expect(encodeURIComponent(encoded).replaceAll("%2B", "+")).toBe(encoded);
    expect(decodePayload(encoded)).toEqual({ musubi, client: true });
  });
});

describe("decodePayload", () => {
  it.each([
    { name: "値がない", encoded: undefined },
    { name: "空", encoded: "" },
    { name: "圧縮した文字列ではない", encoded: "3" },
    { name: "同じ名前のパラメータが2つある", encoded: ["a", "b"] },
    { name: "長すぎる", encoded: compressToEncodedURIComponent(JSON.stringify({ musubi: 3 })).padEnd(513, "A") },
    { name: "JSON ではない", encoded: compressToEncodedURIComponent("musubi") },
    { name: "null", encoded: compressToEncodedURIComponent("null") },
    { name: "負の数", encoded: compressToEncodedURIComponent('{"musubi":-1}') },
    { name: "小数", encoded: compressToEncodedURIComponent('{"musubi":1.5}') },
    { name: "上限を超える数", encoded: compressToEncodedURIComponent('{"musubi":256}') },
    { name: "数ではない", encoded: compressToEncodedURIComponent('{"musubi":"3"}') },
    { name: "本人の印が true ではない", encoded: compressToEncodedURIComponent('{"client":1}') },
  ])("$name とき、既定値になる", ({ encoded }) => {
    expect(decodePayload(encoded)).toEqual({ musubi: 0, client: false });
  });

  it("知らない項目があっても、知っている項目は読める", () => {
    const encoded = compressToEncodedURIComponent('{"musubi":3,"future":"x"}');

    expect(decodePayload(encoded)).toEqual({ musubi: 3, client: false });
  });

  it("「+」が空白に変わって届いても読める", () => {
    const encoded = Array.from({ length: 255 }, (_, i) => encodePayload({ musubi: i + 1, client: true }));

    expect(encoded.map((value) => decodePayload(value.replaceAll("+", " ")).musubi)).toEqual(
      encoded.map((_, i) => i + 1)
    );
  });
});
