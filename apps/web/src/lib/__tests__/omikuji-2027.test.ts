import { describe, expect, it } from "vitest";
import { drawnPath, ogImagePath, sharePath, tieOne } from "@/lib/omikuji-2027";
import { PAYLOAD_PARAM, decodePayload } from "@/lib/share-payload";

const UUID = "550e8400-e29b-41d4-a716-446655440000";

describe("tieOne", () => {
  it.each([
    { musubi: 0, want: 1 },
    { musubi: 1, want: 2 },
    { musubi: 254, want: 255 },
    { musubi: 255, want: 255 },
  ])("$musubi 枚から1枚結ぶと $want 枚になる", ({ musubi, want }) => {
    expect(tieOne({ musubi, client: true })).toEqual({ musubi: want, client: true });
  });
});

describe("情報を載せるパス", () => {
  const read = (path: string) =>
    decodePayload(new URL(path, "https://example.com").searchParams.get(PAYLOAD_PARAM));

  it("本人が見る画面の URL には、結んだ数と本人の印が載る", () => {
    const got = drawnPath(UUID, { musubi: 3, client: false });

    expect(read(got)).toEqual({ musubi: 3, client: true });
  });

  it.each([
    { name: "シェアする画面", path: sharePath },
    { name: "OGP の画像", path: ogImagePath },
  ])("$name の URL には、結んだ数だけが載り、本人の印は載らない", ({ path }) => {
    const got = path(UUID, { musubi: 3, client: true });

    expect(read(got)).toEqual({ musubi: 3, client: false });
  });

  it("まだ結んでいなければ、シェアする URL に何も載せない", () => {
    const payload = { musubi: 0, client: true };

    expect([sharePath(UUID, payload), ogImagePath(UUID, payload)]).toEqual([
      `/2027/result/${UUID}`,
      `/api/og/2027/${UUID}`,
    ]);
  });
});
