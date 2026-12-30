<script setup lang="ts">
import { useTone } from "@/effects/tone";
import { useScalePlayback } from "@/composables/useScalePlayback";
import { useGuitar } from "@/state/guitar";
import { useFretBoardControls } from "@/state/fretboard-controls";

const { changeTempo, tempo, isLooped, bps } = useTone();
const { shouldShow12TETFrets } = useFretBoardControls();
const { generatedPlaybackSequence, scaleNotesOnStrings } = useGuitar();

const { isPlayingSequence, playScale, stopPlayingScale } = useScalePlayback(
  generatedPlaybackSequence,
  scaleNotesOnStrings,
  bps
);
</script>

<template>
  <section class="playback">
    <button
      v-if="!isPlayingSequence"
      class="primary"
      @click="playScale"
    >
      Play Scale
    </button>
    <button
      v-else
      class="stop"
      @click="stopPlayingScale"
    >
      Stop Playing
    </button>
    <label class="tempo mono">
      <span class="tempo-value">{{ tempo }}</span> BPM
      <input
        type="range"
        min="30"
        max="180"
        :value="tempo"
        aria-label="Tempo in beats per minute"
        @input="changeTempo"
      >
    </label>
    <label class="toggle">
      <input
        v-model="isLooped"
        type="checkbox"
      >
      <span>Loop</span>
    </label>
    <label class="toggle">
      <input
        v-model="shouldShow12TETFrets"
        type="checkbox"
      >
      <span>12-TET guides</span>
    </label>
  </section>
</template>

<style scoped lang="scss">
.playback {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-4);
  margin-top: var(--space-4);
}

.tempo {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  .tempo-value {
    display: inline-block;
    min-width: 2.25rem;
    text-align: right;
  }

  input {
    min-height: 0;
  }
}

.toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}
</style>
