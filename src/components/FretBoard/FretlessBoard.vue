<script setup lang="ts">
import { computed, ref } from "vue";
import PopOver from "@/components/PopOver.vue";
import FretlessControls from "./FretlessControls.vue";
import FretlessAdvanced from "./FretlessAdvanced.vue";
import FretboardSurface from "./FretboardSurface.vue";

import { hsl } from "@/helpers";
import { useTone } from "@/effects/tone";

import { useFretlessScale } from "@/state/fretless";
import { useFretBoardControls } from "@/state/fretboard-controls";

import {
  xBoardStart,
  width,
  noteYCoord,
  boardToStage,
  STAGE_VIEWBOX,
  STRING_MARGIN,
} from "@/composables/useFretboardGeometry";
import { layoutFretlessOnStrings, deviationFrom12TET, type FretlessGuide } from "@/definitions/fretless-layout";

const { playNote } = useTone();
const { shouldShow12TETFrets } = useFretBoardControls();
const {
  tiled,
  temperedTiled,
  generatorCents,
  stringRootFrequencies,
} = useFretlessScale();

const stringNumbers = computed(() =>
  Object.keys(stringRootFrequencies.value).sort().reverse()
);
const stringCount = computed(() => stringNumbers.value.length);
const stringSpacing = computed(() => (stringCount.value > 1 ? width / (stringCount.value - 1) : width));

type PositionedGuide = FretlessGuide & { string: string; y: number };

const temperamentActive = computed(
  () => Boolean(temperedTiled.value && generatorCents.value)
);

// Guides per string with SVG y coordinates derived from Mersenne's law. When a
// temperament is active the tempered positions drive the main guides and the
// untempered just positions become ghost markers.
const guidesFor = (source: typeof tiled.value): Record<string, PositionedGuide[]> => {
  if (!source) return {};
  const laidOut = layoutFretlessOnStrings(source, stringRootFrequencies.value);
  return Object.fromEntries(
    Object.entries(laidOut).map(([stringNumber, guides]) => [
      stringNumber,
      guides.map((guide) => ({
        ...guide,
        string: stringNumber,
        y: noteYCoord(stringRootFrequencies.value[stringNumber], guide.frequency),
      })),
    ])
  );
};

const guidesByString = computed(() => guidesFor(temperamentActive.value ? temperedTiled.value : tiled.value));
const justGuidesByString = computed(() =>
  temperamentActive.value ? guidesFor(tiled.value) : {}
);

// Ghost 12-TET fret lines for reference, computed from the lowest string.
const tet12Lines = computed(() => {
  const root = stringRootFrequencies.value["string6"];
  return Array.from({ length: 25 }, (_, semitone) => ({
    semitone,
    y: noteYCoord(root, root * 2 ** (semitone / 12)),
  }));
});

const hueForGuide = (guide: FretlessGuide) => {
  const total = (tiled.value?.degrees.length ?? 2) - 1;
  return hsl(guide.degreeIndex % Math.max(total, 1), total || 1);
};

const popUpX = ref<number | null>(null);
const popUpY = ref<number | null>(null);
const popUpGuide = ref<PositionedGuide | null>(null);

function handleHover(event: Event, guide: PositionedGuide) {
  const target = event.target as SVGElement;
  popUpX.value = Number(target.getAttribute("cx"));
  popUpY.value = Number(target.getAttribute("cy"));
  popUpGuide.value = guide;
}

function resetPopUp() {
  popUpGuide.value = null;
  popUpX.value = null;
  popUpY.value = null;
}

// Popovers render in the unrotated stage space so their content stays
// upright; board-space circle coordinates are projected by the surface
// and clamped so the card never leaves the stage.
const popUpStage = computed(() => {
  if (popUpX.value === null || popUpY.value === null) return null;
  const { x, y } = boardToStage(popUpX.value, popUpY.value);
  return {
    x: Math.max(8, Math.min(x, STAGE_VIEWBOX.width - 160)),
    y: Math.max(8, Math.min(y, STAGE_VIEWBOX.height - 64)),
  };
});

// How far the tempered position sits from its untempered just source.
const deviationFromJust = (guide: PositionedGuide): number | null => {
  const just = justGuidesByString.value[guide.string]?.find(
    (candidate) => candidate.degreeIndex === guide.degreeIndex
  );
  return just ? guide.centsAboveRoot - just.centsAboveRoot : null;
};
</script>

<template>
  <FretlessControls />

  <FretboardSurface
    :string-count="stringCount"
    :string-spacing="stringSpacing"
  >
    <g class="board">
      <g class="tet12-group">
        <line
          v-for="{ semitone, y } in tet12Lines.slice(1)"
          :key="`tet-${semitone}`"
          class="tet-12-overlay"
          :class="{ 'visible': shouldShow12TETFrets }"
          :x1="xBoardStart - STRING_MARGIN"
          :y1="y"
          :x2="xBoardStart + width + STRING_MARGIN"
          :y2="y"
        />
      </g>

      <g class="guides-group">
        <g
          v-for="(guides, stringNumber) in guidesByString"
          :key="stringNumber"
        >
          <!-- Untempered just positions as ghosts when tempering -->
          <g
            v-for="guide in (justGuidesByString[stringNumber] || [])"
            :key="`ji-${stringNumber}-${guide.degreeIndex}`"
          >
            <circle
              class="just-ghost"
              :cx="(stringNumbers.indexOf(stringNumber)) * stringSpacing + xBoardStart"
              :cy="guide.y"
              :r="Math.min(stringSpacing / 9)"
              fill="transparent"
              :stroke="hueForGuide(guide)"
              stroke-width="2"
            >
              <title>just: {{ guide.ratioText ?? `${guide.centsAboveRoot.toFixed(1)}c` }}</title>
            </circle>
          </g>
          <g
            v-for="guide in (guides as PositionedGuide[])"
            :key="`${stringNumber}-${guide.degreeIndex}`"
          >
            <line
              class="guide-tick"
              :x1="xBoardStart + (stringNumbers.indexOf(stringNumber)) * stringSpacing - 10"
              :y1="guide.y"
              :x2="xBoardStart + (stringNumbers.indexOf(stringNumber)) * stringSpacing + 10"
              :y2="guide.y"
              :stroke="hueForGuide(guide)"
            />
            <circle
              :id="`note-${stringNumber}-${guide.frequency.toFixed(2)}-hz`"
              class="fretted-note active"
              :class="{ 'is-root': guide.degreeIndex === 0 }"
              :cx="(stringNumbers.indexOf(stringNumber)) * stringSpacing + xBoardStart"
              :cy="guide.y"
              :r="Math.min(stringSpacing / 5)"
              :fill="hueForGuide(guide)"
              stroke-width="4"
              @mouseover="handleHover($event, guide)"
              @mouseout="resetPopUp"
              @click="playNote(guide.frequency)"
            >
              <title>{{ guide.ratioText ?? `${guide.centsAboveRoot.toFixed(1)}c` }}</title>
            </circle>
          </g>
        </g>
      </g>
    </g>
    <template #overlay>
      <PopOver
        v-if="popUpGuide && popUpStage"
        :x="popUpStage.x"
        :y="popUpStage.y"
      >
        <p>
          {{ popUpGuide.ratioText ?? `${popUpGuide.centsAboveRoot.toFixed(2)} cents` }}
          · {{ popUpGuide.frequency.toFixed(2) }} Hz
          <template v-if="temperamentActive && deviationFromJust(popUpGuide) !== null">
            · {{ deviationFromJust(popUpGuide)! >= 0 ? '+' : '' }}{{
              deviationFromJust(popUpGuide)!.toFixed(1)
            }}c vs JI
          </template>
          <template v-else-if="popUpGuide.ratioText">
            · {{ deviationFrom12TET(popUpGuide.centsAboveRoot) >= 0 ? '+' : '' }}{{
              deviationFrom12TET(popUpGuide.centsAboveRoot).toFixed(1)
            }}c vs 12TET
          </template>
        </p>
      </PopOver>
    </template>
  </FretboardSurface>

  <FretlessAdvanced />
</template>

<style scoped lang="scss">
.board {
  text {
    font-family: "Fondamento", cursive;
    text-anchor: end;
    fill: var(--color-text-muted);
  }

  line.tet-12-overlay {
    stroke: transparent;
    stroke-width: 2.5;
    pointer-events: none;

    &.visible {
      stroke: var(--color-text-muted);
      stroke-dasharray: 10 8;
    }
  }

  line.guide-tick {
    stroke-width: 3;
    pointer-events: none;
  }

  circle.just-ghost {
    pointer-events: all;
    cursor: help;
  }

  circle.fretted-note {
    cursor: pointer;
    transition: stroke-width 0.5s ease;
    stroke: rgba(0, 0, 0, 0.4);
    &:hover {
      stroke: rgba(255, 255, 255, 0.75);
      stroke-width: 10px;
    }
    &.is-root {
      stroke: rgba(255, 255, 255, 0.9);
      stroke-width: 5px;
    }
  }

  circle.is-playing {
    transition: none;
    stroke: rgba(255, 255, 255, 0.95);
    stroke-width: 10px;
  }
}
</style>
