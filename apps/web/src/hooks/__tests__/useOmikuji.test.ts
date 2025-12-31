import { describe, it, expect } from "vitest";
import { calculateFortune, isValidUuid } from "@/lib/fortune-server";

describe("Fortune Server - UUID validation and calculation", () => {
  it("有効なUUIDの場合、運勢を計算できる", async () => {
    const validUuid = "550e8400-e29b-41d4-a716-446655440000";

    expect(isValidUuid(validUuid)).toBe(true);

    const fortune = await calculateFortune(validUuid);
    expect(fortune.overall_level).toBeTruthy();
    expect(fortune.categories.length).toBe(8);
  });

  it("無効なUUID（hoge）の場合、エラーが発生する", async () => {
    const invalidUuid = "hoge";
    expect(isValidUuid(invalidUuid)).toBe(false);
    await expect(calculateFortune(invalidUuid)).rejects.toThrow("Invalid UUID format");
  });

  it("無効なUUID（空文字）の場合、エラーが発生する", async () => {
    const invalidUuid = "";
    expect(isValidUuid(invalidUuid)).toBe(false);
    await expect(calculateFortune(invalidUuid)).rejects.toThrow("Invalid UUID format");
  });

  it("無効なUUID（数字のみ）の場合、エラーが発生する", async () => {
    const invalidUuid = "12345";
    expect(isValidUuid(invalidUuid)).toBe(false);
    await expect(calculateFortune(invalidUuid)).rejects.toThrow("Invalid UUID format");
  });

  it("UUID形式っぽいが不正な文字列の場合、エラーが発生する", async () => {
    const invalidUuid = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx";
    expect(isValidUuid(invalidUuid)).toBe(false);
    await expect(calculateFortune(invalidUuid)).rejects.toThrow("Invalid UUID format");
  });

  it("運勢スコアは数値である", async () => {
    const validUuid = "550e8400-e29b-41d4-a716-446655440000";
    const fortune = await calculateFortune(validUuid);

    expect(typeof fortune.overall_score).toBe("number");
    expect(fortune.overall_score).toBeGreaterThan(0);
  });

  it("運勢レベルは5種類のいずれかである", async () => {
    const validUuid = "550e8400-e29b-41d4-a716-446655440000";
    const validLevels = ["大吉", "中吉", "吉", "凶", "大凶"];
    const fortune = await calculateFortune(validUuid);

    expect(validLevels).toContain(fortune.overall_level);
    expect(fortune.categories.length).toBe(8);

    // 各カテゴリにメッセージ、名前、アイコンがあることを確認
    fortune.categories.forEach((category) => {
      expect(category.name).toBeTruthy();
      expect(category.message).toBeTruthy();
      expect(category.icon).toBeTruthy();
    });
  });

  it("同じUUIDは常に同じ運勢を返す（決定論的）", async () => {
    const uuid = "550e8400-e29b-41d4-a716-446655440000";
    const fortune1 = await calculateFortune(uuid);
    const fortune2 = await calculateFortune(uuid);

    expect(fortune1.overall_level).toBe(fortune2.overall_level);
    expect(fortune1.overall_score).toBe(fortune2.overall_score);
    expect(fortune1.categories).toEqual(fortune2.categories);
  });
});

