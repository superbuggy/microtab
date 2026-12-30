<script setup lang="ts">
import { computed } from "vue";
import FretBoardControls from "./FretBoardControls.vue";
import PlaybackControls from "./PlaybackControls.vue";
import FretboardSurface from "./FretboardSurface.vue";
import PopOver from "@/components/PopOver.vue";

import { isOdd, hsl } from "@/helpers";

import { useGuitar } from "@/state/guitar";
import { useTemperament } from "@/state/temperament";
import { usePitchDetection } from "@/state/usePitchDetection";
import { useFretBoardControls } from "@/state/fretboard-controls";

import { boardToStage, STAGE_VIEWBOX, STRING_MARGIN } from "@/composables/useFretboardGeometry";
import { useFretboardGeometry } from "@/composables/useFretboardGeometry";
import { useFretboardNotes } from "@/composables/useFretboardNotes";

const { inputPitch } = usePitchDetection();

const {
  pitchClassNames,
  divisionsPerOctave,
  notesFor,
  notesInTemperamentByPitch,
  notesDictionaryFor12Tet,
} = useTemperament();
const { shouldShow12TETFrets } = useFretBoardControls();
const {
  stringQuantity,
  scaleNotesOnStrings,
  selectedScale,
  startingFromFret,
  tuningByStringNumber,
  tuningByStringNumber12Tet,
} = useGuitar();

// Extract geometry logic - destructure for auto-unwrapping in template
const {
  xBoardStart,
  yBoardStart,
  width,
  fretboardLengthPx,
  endingFret,
  reachableFrets,
  fretDistances,
  fretSpacingPx,
  fretHeightsPx,
  dottedFrets,
  stringSpacing,
  fontSize,
  textOffsetX,
  textOffsetY,
  startingFret,
} = useFretboardGeometry(
  divisionsPerOctave,
  stringQuantity,
  shouldShow12TETFrets,
  tuningByStringNumber,
  notesInTemperamentByPitch,
  notesFor
);

// Extract notes and interaction logic - destructure for auto-unwrapping in template
const {
  noteNames,
  stringNotes,
  detectedPitchStringsCoords,
  popUpX,
  popUpY,
  popUpNote,
  handleHover,
  resetPopUp,
  playNote,
} = useFretboardNotes(
  tuningByStringNumber,
  tuningByStringNumber12Tet,
  scaleNotesOnStrings,
  notesInTemperamentByPitch,
  notesDictionaryFor12Tet,
  shouldShow12TETFrets,
  selectedScale,
  pitchClassNames,
  startingFromFret,
  inputPitch
);

function degreeForNote (note: { pitchClassNumber: number }) {
  return selectedScale.value.pitchClassNumbers
    .map((pitchClassNumber: number) => pitchClassNumber % selectedScale.value.period)
    .indexOf(note.pitchClassNumber);
};

function hslForNote (note: { pitchClassNumber: number }, l = 50) {
  return hsl(degreeForNote(note), selectedScale.value.degrees, l);
};

// Popovers render in the unrotated stage space so their content stays
// upright; board-space circle coordinates are projected by the surface
// and clamped so the card never leaves the stage.
const popUpStage = computed(() => {
  if (popUpX.value === null || Number.isNaN(popUpX.value)) return null;
  const { x, y } = boardToStage(popUpX.value, popUpY.value as number);
  return {
    x: Math.max(8, Math.min(x, STAGE_VIEWBOX.width - 160)),
    y: Math.max(8, Math.min(y, STAGE_VIEWBOX.height - 64)),
  };
});

// Fret 24 lies past the computed fret heights; fall back to a fixed radius
// instead of rendering a NaN-r circle.
function inlayRadius(fretDot: number) {
  const height = fretHeightsPx.value[fretDot];
  return height ? Math.min(stringSpacing.value / 3, height * 0.4) : stringSpacing.value / 6;
}

// Dots whose position data falls past the computed fret spacing (the final
// fret of the two-octave board) would render at NaN; skip them.
const renderableDots = computed(() =>
  dottedFrets.value.filter((fretDot) =>
    divisionsPerOctave.value === 24
      ? fretSpacingPx.value[fretDot - 1] !== undefined
      : fretSpacingPx.value[fretDot - 1] !== undefined &&
        fretSpacingPx.value[fretDot - 2] !== undefined
  )
);
</script>

<template>
  <FretBoardControls />
  <FretboardSurface
    :string-count="stringQuantity"
    :string-spacing="stringSpacing"
  >
    <g
      class="board"
      :class="{ 'showing-12-tet': shouldShow12TETFrets }"
    >
      <text
        :x="xBoardStart + 0.5 * textOffsetX"
        :y="yBoardStart + textOffsetY"
        :font-size="fontSize"
        :transform="`rotate(90 ${xBoardStart} ${yBoardStart})`"
      >
        {{ startingFret }}
      </text>
      <text
        :x="xBoardStart - 2 * textOffsetX"
        :y="yBoardStart + fretboardLengthPx + 1.5 * textOffsetY"
        :font-size="fontSize"
        :transform="`rotate(90 ${xBoardStart - textOffsetX} ${
          yBoardStart + fretboardLengthPx + textOffsetY + 2
        })`"
      >
        {{ endingFret }}
      </text>

      <g class="frets-group">
        <g
          v-for="fret in reachableFrets"
          :key="fret"
        >
          <rect
            v-if="divisionsPerOctave === 24 && isOdd(fret + 1)"
            :key="fret"
            :x="xBoardStart - STRING_MARGIN"
            :y="fretDistances[fret]"
            :width="width + 2 * STRING_MARGIN"
            :height="fretHeightsPx[fret]"
            class="quarter-tone-band"
          />
          <rect
            v-if="fretSpacingPx[fret]"
            :key="fret"
            class="fret"
            :x="xBoardStart - STRING_MARGIN"
            :y="fretSpacingPx[fret] - 3"
            :width="width + 2 * STRING_MARGIN"
            :height="6"
            rx="3"
            fill="url(#fb-fret)"
          />
        </g>
        <g v-if="shouldShow12TETFrets">
          <line
            v-for="fret in reachableFrets"
            :key="fret"
            class="tet-12-overlay"
            :x1="xBoardStart - STRING_MARGIN"
            :y1="fretSpacingPx[fret]"
            :x2="xBoardStart + width + STRING_MARGIN"
            :y2="fretSpacingPx[fret]"
          />
        </g>
      </g>
      <g class="fret-dots-group">
        <g
          v-for="fretDot in renderableDots"
          :key="fretDot"
        >
          <circle
            :cx="
              fretDot % (shouldShow12TETFrets ? 12 : (divisionsPerOctave as number)) === 0
                ? xBoardStart + width * 0.3
                : xBoardStart + width * 0.5
            "
            :cy="
              divisionsPerOctave !== 24
                ? (fretSpacingPx[fretDot - 1] + fretSpacingPx[fretDot - 2]) / 2
                : fretSpacingPx[fretDot - 1]
            "
            :r="inlayRadius(fretDot)"
            class="fret-dot"
          />
          <circle
            v-if="fretDot % (shouldShow12TETFrets ? 12 : (divisionsPerOctave as number)) === 0"
            :cx="xBoardStart + width * 0.7"
            :cy="
              divisionsPerOctave !== 24
                ? (fretSpacingPx[fretDot - 1] + fretSpacingPx[fretDot - 2]) / 2
                : fretSpacingPx[fretDot - 1]
            "
            :r="inlayRadius(fretDot)"
            class="fret-dot octave-dots"
          />
        </g>
      </g>
      <g class="fretted-notes-group">
        <g
          v-for="(string, index) of Object.keys(stringNotes)"
          :key="string"
        >
          <g
            v-for="{ note, fretNumber, noteY, string: stringN } in (stringNotes as any)[string]"
            :key="`${string}-${fretNumber}`"
          >
            <circle
              :id="`note-${stringN}-${note.frequency}-hz`"
              class="fretted-note active"
              :class="{ 'is-root': degreeForNote(note) === 0 }"
              :cx="index * stringSpacing + xBoardStart"
              :cy="noteY"
              :r="Math.min(stringSpacing / 5)"
              :fill="hslForNote(note)"
              stroke-width="4"
              @mouseover="handleHover($event, { ...note, frequency: note.frequency, stringLabel: stringN, fretNumber })"
              @mouseout="resetPopUp"
              @click="playNote(note.frequency)"
            >
              <title>{{ fretNumber }} {{ note }} {{ stringN }}</title>
            </circle>
            <text
              class="note-label"
              :x="index * stringSpacing + xBoardStart"
              :y="noteY"
              :font-size="stringSpacing / 4"
              text-anchor="middle"
              dominant-baseline="central"
              :transform="`rotate(90 ${index * stringSpacing + xBoardStart} ${noteY})`"
            >
              {{ note.pitchClass }}
            </text>
          </g>
          <circle
            v-if="detectedPitchStringsCoords"
            class="detected-pitch"
            :cx="index * stringSpacing + xBoardStart"
            :cy="detectedPitchStringsCoords[string]"
            :r="stringSpacing / 5 + 6"
            fill="transparent"
            stroke-width="3"
          />
        </g>
      </g>
    </g>
    <template #overlay>
      <PopOver
        v-if="popUpNote && popUpStage"
        :x="popUpStage.x"
        :y="popUpStage.y"
        height="4rem"
      >
        <p class="mono">
          {{ popUpNote.pitch }} · {{ popUpNote.frequency?.toFixed(2) }} Hz
        </p>
        <p v-if="popUpNote.stringLabel">
          {{ popUpNote.stringLabel }}
          <template v-if="popUpNote.fretNumber !== undefined">
            · Fret {{ popUpNote.fretNumber }}
          </template>
        </p>
      </PopOver>
    </template>
  </FretboardSurface>
  <section class="scale-info">
    <div class="scale-info-group">
      <span class="scale-info-label">Notes</span>
      <span
        v-for="(noteName, index) in noteNames.slice(0, noteNames.length - 1)"
        :key="index"
        class="note-badge"
        :style="`color: ${hsl(index as number, (noteNames.length as number) - 1)}; background-color:${hsl(
          index as number,
          noteNames.length as number,
          12
        )};`"
      >
        {{ noteName }}&nbsp;</span>
    </div>
    <div class="scale-info-group">
      <span class="scale-info-label">Intervals</span>
      <span class="mono">{{ selectedScale.intervals.join(" ") }}</span>
    </div>
  </section>
  <PlaybackControls />
</template>

<style scoped lang="scss">
.board {
  text {
    font-family: "Fondamento", cursive;
    text-anchor: end;
    fill: var(--color-text-muted);
  }

  rect.quarter-tone-band {
    fill: rgba(255, 255, 255, 0.07);
    pointer-events: none;
  }

  rect.fret {
    pointer-events: none;
  }

  line.tet-12-overlay {
    stroke: transparent;
    stroke-width: 2.5;
    pointer-events: none;
  }

  &.showing-12-tet {
    rect.fret {
      fill: transparent;
    }
    line.tet-12-overlay {
      stroke: var(--color-text-muted);
      stroke-dasharray: 10 8;
    }
  }

  circle.fret-dot {
    fill: url(#fb-inlay);
    pointer-events: none;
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

  circle.detected-pitch {
    stroke: var(--color-danger);
    pointer-events: none;
    filter: drop-shadow(0 0 4px rgba(255, 70, 70, 0.8));
  }

  text.note-label {
    fill: #fff;
    stroke: rgba(0, 0, 0, 0.55);
    stroke-width: 0.6;
    paint-order: stroke;
    pointer-events: none;
    font-family: var(--font-ui);
    font-weight: 600;
    user-select: none;
  }
}

.scale-info {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-8);
  margin-top: var(--space-4);
}

.scale-info-group {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.scale-info-label {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  margin-right: var(--space-2);
}

.note-badge {
  display: inline-block;
  border-radius: 0.375rem;
  margin: 0.5rem;
  padding: 0.125rem 0.25rem;
  min-width: 2rem;
  text-align: center;
}
</style>
