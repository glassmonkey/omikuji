import { describe, expect, it } from "vitest";
import { drawFortune2027 } from "@/lib/fortune-2027-server";

describe("drawFortune2027", () => {
  // シェア済みの URL の結果が変わらないことを見る。公開後に落ちたら、期待値ではなく判定の側を戻す
  it("決まった UUID で、公開したときと同じ結果を返す", () => {
    const got = drawFortune2027("550e8400-e29b-41d4-a716-446655440000");

    expect(got).toEqual({
      overall_level: "吉",
      overall_message: "日だまりのような運勢。昼寝がよく似合います。",
      categories: [
        { name: "金運", icon: "💰", level: "吉", message: "小銭ぴったりで払える" },
        { name: "仕事運", icon: "💼", level: "吉", message: "メモが後で役に立つ" },
        { name: "勝負運", icon: "🎯", level: "中吉", message: "相棒との連携が抜群" },
        { name: "初夢運", icon: "🗻", level: "凶", message: "お宝の地図が白紙" },
        { name: "ごはん運", icon: "🍚", level: "吉", message: "朝のパンがこんがり焼ける" },
        { name: "セキュリティ運", icon: "🔐", level: "吉", message: "自動ロックがちょうどいい" },
        { name: "AI運", icon: "🤖", level: "中吉", message: "会議の要点が一目でわかる" },
        { name: "失せ物", icon: "🔍", level: "中吉", message: "家族が知っている" },
      ],
      rates: [
        { level: "超吉", percent: 1 },
        { level: "大吉", percent: 19 },
        { level: "中吉", percent: 25 },
        { level: "吉", percent: 35 },
        { level: "凶", percent: 15 },
        { level: "大凶", percent: 5 },
      ],
    });
  });

  it.each(["", "hoge", "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"])(
    "UUID の形でない「%s」は、エラーになる",
    (uuid) => {
      expect(() => drawFortune2027(uuid)).toThrow("Invalid UUID");
    }
  );
});
