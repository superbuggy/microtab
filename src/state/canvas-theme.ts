import { computed } from "vue";

import { useTheme } from "@/state/theme";

// Canvas 2D cannot consume CSS custom properties, so charts carry one
// palette per theme and redraw when the theme flips.
export function useCanvasPalette() {
  const { theme } = useTheme();

  const palette = computed(() =>
    theme.value === "dark"
      ? {
          grid: "#333b48",
          baseline: "#454b54",
          label: "#a1adbf",
          strong: "#f0f3f8",
          muted: "#7c8798",
          empty: "#7c8798",
        }
      : {
          grid: "#e2e2e2",
          baseline: "#bbb",
          label: "#888",
          strong: "#333",
          muted: "#666",
          empty: "#999",
        }
  );

  return { palette, theme };
}
