import { ref, watch } from "vue";

import { getTheme, setTheme } from "@/effects/localStorage";

export type Theme = "dark" | "light";

const initialTheme: Theme = getTheme() === "light" ? "light" : "dark";

const theme = ref<Theme>(initialTheme);

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
}

// Apply before first paint so a saved light preference never flashes dark.
applyTheme(theme.value);

watch(theme, (next) => {
  applyTheme(next);
  setTheme(next);
});

export function useTheme() {
  function toggleTheme() {
    theme.value = theme.value === "dark" ? "light" : "dark";
  }

  return { theme, toggleTheme };
}
