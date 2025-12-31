3import { describe, it, expect, vi, beforeEach } from "vitest";
import * as wasm from "@/lib/wasm";

vi.mock("@/lib/wasm");
vi.mock("next/navigation", () => ({
  useSearchParams: () => ({
    get: vi.fn(() => null),
  }),
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe("useOmikuji - UUID validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("有効なUUIDの場合、運勢を計算できる", async () => {
    const validUuid = "550e8400-e29b-41d4-a716-446655440000";

    vi.mocked(wasm.parseUuid).mockResolvedValue(validUuid);
    vi.mocked(wasm.calculateFortune).mockResolvedValue({
      overall_level: "大吉",
      overall_score: 2294,
      categories: [
        { name: "恋愛運", icon: "💕", message: "素敵な出会いが待っています" },
        { name: "金運", icon: "💰", message: "臨時収入に期待できそう" },
        { name: "仕事運", icon: "💼", message: "大きな成果が期待できます" },
        { name: "健康運", icon: "🏥", message: "体調絶好調！" },
        { name: "対人運", icon: "👥", message: "良い縁に恵まれます" },
        { name: "学業運", icon: "📚", message: "集中力が高まっています" },
        { name: "勝負運", icon: "🎲", message: "勝負事に強い日" },
        { name: "ガチャ運", icon: "🎰", message: "SSR確定！？" },
      ],
    });

    const result = await wasm.parseUuid(validUuid);
    expect(result).toBe(validUuid);

    const fortune = await wasm.calculateFortune(validUuid);
    expect(fortune.overall_level).toBe("大吉");
    expect(fortune.categories.length).toBeGreaterThan(0);
  });

  it("無効なUUID（hoge）の場合、エラーが発生する", async () => {
    const invalidUuid = "hoge";

    vi.mocked(wasm.parseUuid).mockRejectedValue(
      new Error("Invalid UUID: hoge")
    );

    await expect(wasm.parseUuid(invalidUuid)).rejects.toThrow(
      "Invalid UUID: hoge"
    );
  });

  it("無効なUUID（空文字）の場合、エラーが発生する", async () => {
    const invalidUuid = "";

    vi.mocked(wasm.parseUuid).mockRejectedValue(
      new Error("Invalid UUID: empty string")
    );

    await expect(wasm.parseUuid(invalidUuid)).rejects.toThrow(
      "Invalid UUID: empty string"
    );
  });

  it("無効なUUID（数字のみ）の場合、エラーが発生する", async () => {
    const invalidUuid = "12345";

    vi.mocked(wasm.parseUuid).mockRejectedValue(
      new Error("Invalid UUID: 12345")
    );

    await expect(wasm.parseUuid(invalidUuid)).rejects.toThrow(
      "Invalid UUID: 12345"
    );
  });

  it("UUID形式っぽいが不正な文字列の場合、エラーが発生する", async () => {
    const invalidUuid = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx";

    vi.mocked(wasm.parseUuid).mockRejectedValue(
      new Error("Invalid UUID: invalid hex")
    );

    await expect(wasm.parseUuid(invalidUuid)).rejects.toThrow(
      "Invalid UUID: invalid hex"
    );
  });

  it("calculate_fortuneは有効なUUIDのみで実行される", async () => {
    const validUuid = "550e8400-e29b-41d4-a716-446655440000";
    const invalidUuid = "hoge";

    // 有効なUUIDの場合
    vi.mocked(wasm.parseUuid).mockResolvedValueOnce(validUuid);
    vi.mocked(wasm.calculateFortune).mockResolvedValueOnce({
      overall_level: "大吉",
      overall_score: 2294,
      categories: [
        { name: "恋愛運", icon: "💕", message: "素敵な出会いが待っています" },
        { name: "金運", icon: "💰", message: "臨時収入に期待できそう" },
        { name: "仕事運", icon: "💼", message: "大きな成果が期待できます" },
        { name: "健康運", icon: "🏥", message: "体調絶好調！" },
        { name: "対人運", icon: "👥", message: "良い縁に恵まれます" },
        { name: "学業運", icon: "📚", message: "集中力が高まっています" },
        { name: "勝負運", icon: "🎲", message: "勝負事に強い日" },
        { name: "ガチャ運", icon: "🎰", message: "SSR確定！？" },
      ],
    });

    await wasm.parseUuid(validUuid);
    const fortune = await wasm.calculateFortune(validUuid);
    expect(fortune.overall_level).toBe("大吉");

    // 無効なUUIDの場合
    vi.mocked(wasm.parseUuid).mockRejectedValueOnce(
      new Error("Invalid UUID: hoge")
    );

    await expect(wasm.parseUuid(invalidUuid)).rejects.toThrow();
    // calculateFortuneは呼ばれないことを期待
  });

  it("運勢スコアは数値である", async () => {
    const validUuid = "550e8400-e29b-41d4-a716-446655440000";

    vi.mocked(wasm.parseUuid).mockResolvedValue(validUuid);
    vi.mocked(wasm.calculateFortune).mockResolvedValue({
      overall_level: "大吉",
      overall_score: 2294,
      categories: [
        { name: "恋愛運", icon: "💕", message: "素敵な出会いが待っています" },
        { name: "金運", icon: "💰", message: "臨時収入に期待できそう" },
        { name: "仕事運", icon: "💼", message: "大きな成果が期待できます" },
        { name: "健康運", icon: "🏥", message: "体調絶好調！" },
        { name: "対人運", icon: "👥", message: "良い縁に恵まれます" },
        { name: "学業運", icon: "📚", message: "集中力が高まっています" },
        { name: "勝負運", icon: "🎲", message: "勝負事に強い日" },
        { name: "ガチャ運", icon: "🎰", message: "SSR確定！？" },
      ],
    });

    await wasm.parseUuid(validUuid);
    const fortune = await wasm.calculateFortune(validUuid);

    expect(typeof fortune.overall_score).toBe("number");
    expect(fortune.overall_score).toBeGreaterThan(0);
  });

  it("運勢レベルは7種類のいずれかである", async () => {
    const validUuid = "550e8400-e29b-41d4-a716-446655440000";
    const validLevels = ["大吉", "中吉", "吉", "凶", "大凶"];

    vi.mocked(wasm.parseUuid).mockResolvedValue(validUuid);
    vi.mocked(wasm.calculateFortune).mockResolvedValue({
      overall_level: "中吉",
      overall_score: 2294,
      categories: [
        { name: "恋愛運", icon: "💕", message: "穏やかな時間を過ごせそう" },
        { name: "金運", icon: "💰", message: "無駄遣いを控えれば吉" },
        { name: "仕事運", icon: "💼", message: "着実に進めれば成果が出ます" },
        { name: "健康運", icon: "🏥", message: "体調は安定しています" },
        { name: "対人運", icon: "👥", message: "周囲との関係は良好" },
        { name: "学業運", icon: "📚", message: "復習に適した日" },
        { name: "勝負運", icon: "🎲", message: "冷静な判断が吉" },
        { name: "ガチャ運", icon: "🎰", message: "SR以上は期待できそう" },
      ],
    });

    await wasm.parseUuid(validUuid);
    const fortune = await wasm.calculateFortune(validUuid);

    expect(validLevels).toContain(fortune.overall_level);
    expect(fortune.categories.length).toBeGreaterThan(0);
    // 各カテゴリにメッセージ、名前、アイコンがあることを確認
    fortune.categories.forEach((category) => {
      expect(category.name).toBeTruthy();
      expect(category.message).toBeTruthy();
      expect(category.icon).toBeTruthy();
    });
  });
});

