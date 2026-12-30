import { beforeEach, describe, expect, it, vi } from "vitest";

import { THEME_STORAGE_KEY } from "../../effects/localStorage";

// canvas-theme builds on theme.ts's module-scoped state, so import both
// fresh per test from the same module graph.
async function freshPalette() {
  vi.resetModules();
  const { useCanvasPalette } = await import("../canvas-theme");
  const { useTheme } = await import("../theme");
  const { nextTick } = await import("vue");
  return { useCanvasPalette, useTheme, nextTick };
}

const keysOf = (palette: object) => Object.keys(palette).sort();

const EXPECTED_KEYS = [
  "baseline",
  "empty",
  "grid",
  "label",
  "muted",
  "strong",
];

describe("canvas palette", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it("exposes the full palette in both themes, with distinct color sets", async () => {
    const { useCanvasPalette, useTheme, nextTick } = await freshPalette();
    const { palette } = useCanvasPalette();
    const dark = { ...palette.value };

    useTheme().toggleTheme();
    await nextTick();
    const light = { ...palette.value };

    expect(keysOf(dark)).toEqual(EXPECTED_KEYS);
    expect(keysOf(light)).toEqual(EXPECTED_KEYS);
    expect(dark).not.toEqual(light);
  });

  it("switches back to the dark palette when toggled twice", async () => {
    const { useCanvasPalette, useTheme, nextTick } = await freshPalette();
    const { palette } = useCanvasPalette();
    const dark = { ...palette.value };

    useTheme().toggleTheme();
    await nextTick();
    useTheme().toggleTheme();
    await nextTick();

    expect({ ...palette.value }).toEqual(dark);
  });

  it("starts on the light palette when light is the saved theme", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    const { useCanvasPalette } = await freshPalette();
    const light = { ...useCanvasPalette().palette.value };

    localStorage.removeItem(THEME_STORAGE_KEY);
    const { useCanvasPalette: fresh } = await freshPalette();
    const dark = { ...fresh().palette.value };

    expect(light).not.toEqual(dark);
    expect(keysOf(light)).toEqual(keysOf(dark));
  });
});
