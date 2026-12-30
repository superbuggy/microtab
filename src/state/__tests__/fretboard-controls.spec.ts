import { beforeEach, describe, expect, it, vi } from "vitest";

import { BOARD_MODE_STORAGE_KEY } from "../../effects/localStorage";

// Module-scoped state: re-import a fresh instance per test.
async function freshControls() {
  vi.resetModules();
  const { useFretBoardControls } = await import("../fretboard-controls");
  const { nextTick } = await import("vue");
  return { useFretBoardControls, nextTick };
}

describe("fretboard controls state", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("defaults to a fretted board in the dimensional view", async () => {
    const { useFretBoardControls } = await freshControls();

    const { boardMode, boardView } = useFretBoardControls();
    expect(boardMode.value).toBe("fretted");
    expect(boardView.value).toBe("dimensional");
  });

  it("persists boardMode changes and restores them on the next import", async () => {
    const { useFretBoardControls, nextTick } = await freshControls();
    useFretBoardControls().boardMode.value = "fretless";
    await nextTick();

    expect(localStorage.getItem(BOARD_MODE_STORAGE_KEY)).toBe("fretless");

    const { useFretBoardControls: restored } = await freshControls();
    expect(restored().boardMode.value).toBe("fretless");
  });

  it("keeps boardView in memory only", async () => {
    const { useFretBoardControls } = await freshControls();
    useFretBoardControls().boardView.value = "flat";

    const { useFretBoardControls: restored } = await freshControls();
    expect(restored().boardView.value).toBe("dimensional");
  });

  it("changes boardView and boardMode independently", async () => {
    const { useFretBoardControls, nextTick } = await freshControls();
    const { boardMode, boardView } = useFretBoardControls();

    boardView.value = "flat";
    await nextTick();
    expect(boardMode.value).toBe("fretted");
    expect(localStorage.getItem(BOARD_MODE_STORAGE_KEY)).toBeNull();

    boardMode.value = "fretless";
    await nextTick();
    expect(boardView.value).toBe("flat");
    expect(localStorage.getItem(BOARD_MODE_STORAGE_KEY)).toBe("fretless");
  });
});
