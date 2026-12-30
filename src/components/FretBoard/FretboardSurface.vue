<script setup lang="ts">
import {
  xBoardStart,
  yBoardStart,
  width,
  fretboardLengthPx,
  BOARD_LEFT_PAD,
  BOARD_RIGHT_PAD,
  STRING_MARGIN,
  NECK_DEPTH,
  STAGE_VIEWBOX,
  stageTransformString,
} from "@/composables/useFretboardGeometry";
import { useFretBoardControls } from "@/state/fretboard-controls";

const { boardView } = useFretBoardControls();

defineProps<{
  stringCount: number;
  stringSpacing: number;
}>();

const viewBox = `0 0 ${STAGE_VIEWBOX.width} ${STAGE_VIEWBOX.height}`;

const boardTop = yBoardStart - BOARD_LEFT_PAD;
const boardHeight = fretboardLengthPx + BOARD_LEFT_PAD + BOARD_RIGHT_PAD;
const boardLeft = xBoardStart - STRING_MARGIN;
const boardWidth = width + 2 * STRING_MARGIN;
const neckLeft = boardLeft - NECK_DEPTH;

// Strings run the full fingerboard, crossing the nut like real strings.
const stringTop = boardTop + 4;
const stringHeight = boardHeight - 8;

// Bass strings are thicker; light comes from the stage's upper left, so
// each string casts a soft shadow down and to the right in stage space.
const stringThickness = (index: number, count: number) =>
  1.4 + 2.4 * (1 - index / Math.max(count - 1, 1));

const stringXs = (count: number, spacing: number) =>
  Array.from({ length: count }, (_, index) => xBoardStart + index * spacing);
</script>

<template>
  <div class="fretboard-viewport">
    <div
      class="fretboard-scene"
      :class="{ 'is-dimensional': boardView === 'dimensional' }"
    >
      <div class="fretboard-stage">
        <svg :viewBox="viewBox">
          <defs>
            <linearGradient
              id="fb-rosewood"
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop
                offset="0"
                stop-color="#2a1a13"
              />
              <stop
                offset="0.5"
                stop-color="#4a3126"
              />
              <stop
                offset="1"
                stop-color="#38251e"
              />
            </linearGradient>
            <linearGradient
              id="fb-neck"
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop
                offset="0"
                stop-color="#8a5a30"
              />
              <stop
                offset="0.4"
                stop-color="#714325"
              />
              <stop
                offset="1"
                stop-color="#3f2618"
              />
            </linearGradient>
            <linearGradient
              id="fb-nut"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0"
                stop-color="#efe9dc"
              />
              <stop
                offset="1"
                stop-color="#b0a58e"
              />
            </linearGradient>
            <linearGradient
              id="fb-fret"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0"
                stop-color="#68717d"
              />
              <stop
                offset="0.4"
                stop-color="#f5f7fa"
              />
              <stop
                offset="0.6"
                stop-color="#b8bec8"
              />
              <stop
                offset="1"
                stop-color="#454b54"
              />
            </linearGradient>
            <linearGradient
              id="fb-string"
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop
                offset="0"
                stop-color="#454b54"
              />
              <stop
                offset="0.45"
                stop-color="#f5f7fa"
              />
              <stop
                offset="0.6"
                stop-color="#b8bec8"
              />
              <stop
                offset="1"
                stop-color="#454b54"
              />
            </linearGradient>
            <radialGradient id="fb-inlay">
              <stop
                offset="0"
                stop-color="#f8f4e8"
              />
              <stop
                offset="0.7"
                stop-color="#d8d2c0"
              />
              <stop
                offset="1"
                stop-color="#8a8474"
              />
            </radialGradient>
            <pattern
              id="fb-grain"
              patternUnits="userSpaceOnUse"
              width="120"
              height="90"
            >
              <path
                d="M20 0 Q 26 45 18 90"
                stroke="#2a1a13"
                stroke-width="3"
                fill="none"
                opacity="0.5"
              />
              <path
                d="M70 0 Q 64 40 74 90"
                stroke="#241512"
                stroke-width="2"
                fill="none"
                opacity="0.4"
              />
            </pattern>
            <filter id="fb-shadow-blur">
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </defs>
          <g :transform="stageTransformString">
            <rect
              class="board-shadow"
              :x="neckLeft - 22"
              :y="boardTop + 12"
              :width="boardWidth + NECK_DEPTH + 26"
              :height="boardHeight + 8"
              filter="url(#fb-shadow-blur)"
            />
            <rect
              class="neck"
              :x="neckLeft"
              :y="boardTop"
              :width="boardWidth + NECK_DEPTH"
              :height="boardHeight"
              rx="10"
              fill="url(#fb-neck)"
            />
            <rect
              class="fingerboard"
              :x="boardLeft"
              :y="boardTop"
              :width="boardWidth"
              :height="boardHeight"
              rx="5"
              fill="url(#fb-rosewood)"
            />
            <rect
              class="grain"
              :x="boardLeft"
              :y="boardTop"
              :width="boardWidth"
              :height="boardHeight"
              fill="url(#fb-grain)"
              opacity="0.35"
            />
            <rect
              class="nut"
              :x="boardLeft"
              :y="yBoardStart - 22"
              :width="boardWidth"
              :height="18"
              rx="3"
              fill="url(#fb-nut)"
            />
            <g class="strings">
              <rect
                v-for="(x, index) in stringXs(stringCount, stringSpacing)"
                :key="`shadow-${index}`"
                class="string-shadow"
                :x="x - stringThickness(index, stringCount) / 2 - 2.5"
                :y="stringTop"
                :width="stringThickness(index, stringCount)"
                :height="stringHeight"
                :rx="stringThickness(index, stringCount) / 2"
              />
              <rect
                v-for="(x, index) in stringXs(stringCount, stringSpacing)"
                :key="`string-${index}`"
                class="string"
                :x="x - stringThickness(index, stringCount) / 2"
                :y="stringTop"
                :width="stringThickness(index, stringCount)"
                :height="stringHeight"
                :rx="stringThickness(index, stringCount) / 2"
                fill="url(#fb-string)"
              />
            </g>
            <slot />
          </g>
          <slot name="overlay" />
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.fretboard-viewport {
  min-width: 0;
  overflow-x: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-panel);
}

.fretboard-scene {
  padding: var(--space-4) var(--space-6);

  // Dimensional mode tilts the whole aligned stage for a neck-on-view.
  &.is-dimensional {
    perspective: 1400px;

    .fretboard-stage {
      transform: rotateX(12deg) rotateY(-2deg);
    }
  }

  // Flat mode is a precision diagram: same board, no neck side or shadow.
  &:not(.is-dimensional) {
    .neck,
    .board-shadow {
      display: none;
    }
  }
}

.fretboard-stage {
  min-width: 900px;
  transform-origin: center;
  transition: transform 0.3s ease;

  svg {
    display: block;
    width: 100%;
    height: auto;
  }
}

.board-shadow {
  fill: rgba(0, 0, 0, 0.45);
}

.string-shadow {
  fill: rgba(0, 0, 0, 0.35);
}
</style>
