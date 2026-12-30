<script setup lang="ts">
import { computed } from "vue";

import { useFretlessScale } from "@/state/fretless";
import { useFretBoardControls } from "@/state/fretboard-controls";
import { TEMPERAMENT_PRESETS } from "@/definitions/rtt";

const { shouldShow12TETFrets } = useFretBoardControls();
const {
  periods,
  temperedTiled,
  temperamentName,
  tuningScheme,
  generatorCents,
} = useFretlessScale();

const TEMPERAMENT_NAMES = ["none", ...TEMPERAMENT_PRESETS.map((preset) => preset.name)];

const temperamentActive = computed(
  () => Boolean(temperedTiled.value && generatorCents.value)
);
</script>

<template>
  <section class="fretless-primary">
    <label class="field">
      Periods
      <input
        v-model.number="periods"
        type="number"
        min="1"
        max="4"
      >
    </label>
    <label class="field">
      Temperament
      <select v-model="temperamentName">
        <option
          v-for="name in TEMPERAMENT_NAMES"
          :key="name"
          :value="name"
        >
          {{ name }}
        </option>
      </select>
    </label>
    <label
      v-if="temperamentActive"
      class="field"
    >
      Tuning
      <select v-model="tuningScheme">
        <option value="pote">
          POTE
        </option>
        <option value="cte">
          CTE
        </option>
      </select>
    </label>
    <span
      v-if="temperamentActive && generatorCents"
      class="gen-cents mono"
    >
      gen: {{ generatorCents.slice(1).map((c) => c.toFixed(2)).join(" ") }} c
    </span>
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
.fretless-primary {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  align-items: end;
  margin-bottom: var(--space-4);
}

.gen-cents {
  align-self: center;
  color: var(--color-text-muted);
}

.toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  align-self: center;
}
</style>
