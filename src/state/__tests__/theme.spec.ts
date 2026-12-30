import { beforeEach, describe, expect, it, vi } from "vitest";

import { THEME_STORAGE_KEY } from "../../effects/localStorage";

// theme.ts holds module-scoped state and applies the theme at import time,
// so every test re-imports a fresh instance over a clean environment.
// nextTick comes from the same fresh module graph so the module-level
// watcher has flushed before assertions run.
async function freshTheme() {
  vi.resetModules();
  const { useTheme } = await import("../theme");
  const { nextTick } = await import("vue");
  return { useTheme, nextTick };
}

describe("theme state", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it("defaults to dark and applies it to the document at import", async () => {
    const { useTheme } = await freshTheme();

    expect(useTheme().theme.value).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("toggles dark to light, updating the document and persisting the choice", async () => {
    const { useTheme, nextTick } = await freshTheme();
    const { theme, toggleTheme } = useTheme();

    toggleTheme();
    await nextTick();

    expect(theme.value).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("toggles back to dark and persists that", async () => {
    const { useTheme, nextTick } = await freshTheme();
    const { theme, toggleTheme } = useTheme();

    toggleTheme();
    await nextTick();
    toggleTheme();
    await nextTick();

    expect(theme.value).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("restores a saved light preference at import", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");

    const { useTheme } = await freshTheme();

    expect(useTheme().theme.value).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("falls back to dark when the saved value is unrecognized", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "banana");

    const { useTheme } = await freshTheme();

    expect(useTheme().theme.value).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
