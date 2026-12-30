<script setup lang="ts">
import StaffDisplay from "@/components/Staff/StaffDisplay.vue";
import FretBoard from "@/components/FretBoard/FretBoard.vue";
import FretlessBoard from "@/components/FretBoard/FretlessBoard.vue";
import PitchDetector from "@/components/PitchDetector.vue";

import { useFretBoardControls } from "@/state/fretboard-controls";

const { boardMode, boardView } = useFretBoardControls();
</script>

<template>
  <div class="workspace-toolbar">
    <div
      class="segmented"
      role="radiogroup"
      aria-label="Board mode"
    >
      <label>
        <input
          v-model="boardMode"
          type="radio"
          value="fretted"
        >
        <span>Fretted</span>
      </label>
      <label>
        <input
          v-model="boardMode"
          type="radio"
          value="fretless"
        >
        <span>Fretless</span>
      </label>
    </div>
    <div
      class="segmented"
      role="radiogroup"
      aria-label="Board view"
    >
      <label>
        <input
          v-model="boardView"
          type="radio"
          value="dimensional"
        >
        <span>3D</span>
      </label>
      <label>
        <input
          v-model="boardView"
          type="radio"
          value="flat"
        >
        <span>Flat</span>
      </label>
    </div>
  </div>
  <Suspense>
    <FretBoard v-if="boardMode === 'fretted'" />
    <FretlessBoard v-else />
  </Suspense>
  <div class="practice-tools">
    <section class="panel">
      <h2>Staff</h2>
      <StaffDisplay />
    </section>
    <section class="panel">
      <Suspense>
        <PitchDetector />
      </Suspense>
    </section>
  </div>
</template>

<style scoped>
.workspace-toolbar {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.practice-tools {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--space-4);
  margin-top: var(--space-6);

  > * {
    min-width: 0;
  }
}

@media (max-width: 900px) {
  .practice-tools {
    grid-template-columns: 1fr;
  }
}
</style>
