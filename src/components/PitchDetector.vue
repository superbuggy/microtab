<script setup lang="ts">
import { computed, onUnmounted, ref } from "vue";
import Strobe from "./Strobe.vue";

import { usePitchDetection } from "@/state/usePitchDetection";
import { useAudioInputDevices } from "@/state/useAudioInputDevices";
import { usePitchDistance } from "@/state/usePitchDistance";

const { inputPitch, initializeAudio, stopDetection } = usePitchDetection();
const { deviceList, queryDevices, setInputDevice } = await useAudioInputDevices();
const { nearestNote, centsToNearest } = usePitchDistance();

const selectedAudioInput = ref<string | null>(null);
const isTunerActive = ref(false);

async function startTuner() {
  await queryDevices();
  initializeAudio();
  isTunerActive.value = true;
}

function stopTuner() {
  stopDetection();
  isTunerActive.value = false;
}

function handleDeviceChange(value: string) {
  setInputDevice(value);
  initializeAudio();
}

const formattedCents = computed(() => {
  if (centsToNearest.value === null) return "";
  return `${centsToNearest.value > 0 ? "+" : ""}${centsToNearest.value}c`;
});

// Leaving the practice view releases the microphone and detection loop.
onUnmounted(() => stopDetection());
</script>

<template>
  <div class="tuner">
    <h2>Tuner</h2>
    <p
      v-if="!isTunerActive"
      class="tuner-hint"
    >
      Enable the microphone to use the strobe tuner.
    </p>
    <button
      v-if="!isTunerActive"
      class="primary"
      @click="startTuner"
    >
      Enable tuner
    </button>
    <template v-else>
      <div
        class="tuner-readout mono"
        aria-live="polite"
      >
        <template v-if="nearestNote">
          <span class="tuner-note">{{ nearestNote.name }}</span>
          <span class="tuner-cents">{{ formattedCents }}</span>
          <span
            v-if="inputPitch"
            class="tuner-hz"
          >{{ inputPitch.toFixed(1) }} Hz</span>
        </template>
        <span
          v-else
          class="tuner-listening"
        >Listening…</span>
      </div>
      <Strobe />
      <label
        v-if="deviceList?.length"
        class="field"
      >
        Input
        <select
          v-model="selectedAudioInput"
          @change="handleDeviceChange(($event.target as HTMLSelectElement).value)"
        >
          <option
            v-for="input in deviceList"
            :key="input.deviceId"
            :value="input.label"
          >
            {{ input.label }}
          </option>
        </select>
      </label>
      <button @click="stopTuner">
        Disable tuner
      </button>
    </template>
  </div>
</template>

<style scoped lang="scss">
.tuner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);

  h2 {
    margin: 0;
    align-self: flex-start;
  }

  .tuner-hint {
    margin: 0;
    color: var(--color-text-muted);
  }

  .tuner-readout {
    display: flex;
    align-items: baseline;
    gap: var(--space-3);

    .tuner-note {
      font-size: 2rem;
      font-weight: 600;
    }

    .tuner-cents {
      font-size: 1.25rem;
      color: var(--color-accent);
    }

    .tuner-hz {
      color: var(--color-text-muted);
    }
  }

  .tuner-listening {
    color: var(--color-text-muted);
  }

  label.field {
    width: 100%;
  }
}
</style>
