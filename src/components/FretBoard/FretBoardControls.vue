<script setup lang="ts">
import { ref } from "vue";
import Collapsible from "@/components/Collapsible.vue";

import { useTemperament } from "@/state/temperament";
const { chooseTemperament, chosenTemperamentName, temperamentNames } = useTemperament();

import { useGuitar } from "@/state/guitar";

const {
  scaleNames,
  selectScale,
  selectedScaleName,
  notesPerString,
  selectNotesPerString,
  startingFromFret,
  addPatternScale,
  patternError,
} = useGuitar();

const patternInput = ref("");

function submitPattern() {
  addPatternScale(patternInput.value);
  if (!patternError.value) patternInput.value = "";
}
</script>

<template>
  <section class="config">
    <label class="field">
      Temperament
      <select @change="chooseTemperament(($event.target as HTMLSelectElement).value)">
        <option
          v-for="temperamentName in temperamentNames"
          :key="temperamentName"
          :value="temperamentName"
          :selected="temperamentName === chosenTemperamentName"
        >
          {{ temperamentName }}
        </option>
      </select>
    </label>
    <label class="field">
      Scale
      <select @input="selectScale(($event.target as HTMLSelectElement).value)">
        <option
          v-for="scaleName in scaleNames"
          :key="scaleName"
          :value="scaleName"
          :selected="scaleName === selectedScaleName"
        >
          {{ scaleName }}
        </option>
      </select>
    </label>
    <label class="field">
      Notes per string
      <select @change="selectNotesPerString(($event.target as HTMLSelectElement).value)">
        <option
          v-for="notesPerStringSelection in ['All', 3, 4, 5]"
          :key="notesPerStringSelection"
          :value="notesPerStringSelection"
          :selected="notesPerString === notesPerStringSelection"
        >
          {{
            `${
              notesPerStringSelection === -1 ? "All" : notesPerStringSelection
            } notes per string`
          }}
        </option>
      </select>
    </label>
    <label class="field">
      Starting fret
      <input
        v-model="startingFromFret"
        type="number"
        min="0"
      >
    </label>
  </section>
  <Collapsible title="Interval patterns">
    <div class="pattern-row">
      <input
        v-model="patternInput"
        type="text"
        placeholder="Interval pattern, e.g. +m3 +m3 +M2"
        aria-label="Interval pattern"
        @keyup.enter="submitPattern"
      >
      <button @click="submitPattern">
        Generate
      </button>
      <span
        v-if="patternError"
        role="alert"
        class="error-text"
      >
        {{ patternError }}
      </span>
    </div>
  </Collapsible>
</template>

<style scoped lang="scss">
.config {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  align-items: end;
  margin-bottom: var(--space-4);
}

.pattern-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}
</style>
