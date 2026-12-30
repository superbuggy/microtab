<script setup lang="ts">
import { STAGE_VIEWBOX, stageTransformString } from "@/composables/useFretboardGeometry";
import { useFretBoardControls } from "@/state/fretboard-controls";

const { boardView } = useFretBoardControls();

const viewBox = `0 0 ${STAGE_VIEWBOX.width} ${STAGE_VIEWBOX.height}`;
</script>

<template>
  <div class="fretboard-viewport">
    <div
      class="fretboard-scene"
      :class="{ 'is-dimensional': boardView === 'dimensional' }"
    >
      <div class="fretboard-stage">
        <svg :viewBox="viewBox">
          <g :transform="stageTransformString">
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

  // Dimensional mode tilts the whole aligned stage; perspective values are
  // tuned in the rendering milestone.
  &.is-dimensional {
    perspective: 1400px;

    .fretboard-stage {
      transform: rotateX(12deg) rotateY(-2deg);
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
</style>
