import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useShufflingUuid } from "../useShufflingUuid";

const DRAWN = "550e8400-e29b-41d4-a716-446655440000";

/** フックの返した UUID を、そのまま表示する部品として動かす。 */
function mount(drawnUuid: string | null) {
  const container = document.createElement("div");
  const root = createRoot(container);
  const Probe = ({ drawn }: { drawn: string | null }) =>
    createElement("span", null, useShufflingUuid(drawn));
  const render = (drawn: string | null) => act(() => root.render(createElement(Probe, { drawn })));
  render(drawnUuid);
  return { text: () => container.textContent, render, unmount: () => act(() => root.unmount()) };
}

/** 0.5秒のあいだに見えた番号の種類の数。 */
function countShown(drawnUuid: string | null): number {
  const view = mount(drawnUuid);
  const shown = new Set([view.text()]);
  for (let i = 0; i < 5; i++) {
    act(() => void vi.advanceTimersByTime(100));
    shown.add(view.text());
  }
  view.unmount();
  return shown.size;
}

describe("useShufflingUuid", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each([
    { name: "引く前は、番号が切り替わり続ける", drawnUuid: null, reduced: false, want: 6 },
    { name: "動きを減らす設定なら、切り替わらない", drawnUuid: null, reduced: true, want: 1 },
    { name: "引いたあとは、切り替わらない", drawnUuid: DRAWN, reduced: false, want: 1 },
  ])("$name", ({ drawnUuid, reduced, want }) => {
    // Arrange
    vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
    // Act
    const got = countShown(drawnUuid);
    // Assert
    expect(got).toBe(want);
  });

  it("引いたら、引いた UUID で止まる", () => {
    // Arrange
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    const view = mount(null);
    // Act
    view.render(DRAWN);
    // Assert
    expect(view.text()).toBe(DRAWN);
    view.unmount();
  });
});
