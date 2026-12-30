import { ref, watch } from "vue";

import { getBoardMode, setBoardMode } from "@/effects/localStorage";

export type BoardMode = "fretted" | "fretless";
export type BoardView = "dimensional" | "flat";

const initialMode: BoardMode =
  getBoardMode() === "fretless" ? "fretless" : "fretted";

const boardMode = ref<BoardMode>(initialMode);
const boardView = ref<BoardView>("dimensional");
const shouldShow12TETFrets = ref(false);

watch(boardMode, (mode) => setBoardMode(mode));

export function useFretBoardControls() {
  return { boardMode, boardView, shouldShow12TETFrets };
}
