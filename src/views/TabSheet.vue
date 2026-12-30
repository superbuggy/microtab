<script setup lang="ts">
import { ref } from "vue";
import TabChord from "@/components/TabChord.vue";

import ArrowIcon from "@/components/icons/ArrowIcon.vue";
import PlusIcon from "@/components/icons/PlusIcon.vue";
import TrashIcon from "@/components/icons/TrashIcon.vue";
import UploadIcon from "@/components/icons/UploadIcon.vue";
import DownloadIcon from "@/components/icons/DownloadIcon.vue";
import { useChords } from "@/state/chord";
import type { GuitarChord } from "@/definitions/types";

const { chords, playChords, addChord, removeChord } = useChords();
const isUploadInputShown = ref(false);
const uploader = ref<HTMLInputElement | null>(null);
const importError = ref("");

function save() {
  const json = JSON.stringify(chords.value);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const fileName = "microtab-chords.json";
  a.download = fileName;
  a.href = url;
  a.textContent = `Download ${fileName}`;
  a.click();
  URL.revokeObjectURL(url);
}

const isChordMold = (value: unknown): value is GuitarChord =>
  typeof value === "object" && value !== null && typeof (value as { id?: unknown }).id === "string";

function receivedText(e: Event) {
  const target = e.target as FileReader;
  try {
    const parsed: unknown = JSON.parse(String(target.result));
    if (!Array.isArray(parsed) || !parsed.every(isChordMold)) {
      throw new Error("Not a MicroTab chord list");
    }
    chords.value = parsed;
    importError.value = "";
  } catch (error) {
    importError.value = `Could not import file: ${(error as Error).message}`;
  }
  if (uploader.value) uploader.value.value = "";
  isUploadInputShown.value = false;
}

const fileReader = new FileReader();
fileReader.onload = receivedText;
function load() {
  const file = uploader.value?.files?.[0];
  if (!file) return;
  fileReader.readAsText(file);
}
</script>

<template>
  <h1>Tab</h1>
  <div
    class="toolbar"
    role="toolbar"
    aria-label="Chord actions"
  >
    <button
      type="button"
      class="icon-button"
      aria-label="Play chords"
      title="Play chords"
      @click="playChords"
    >
      <ArrowIcon />
    </button>
    <button
      type="button"
      class="icon-button"
      aria-label="Add chord"
      title="Add chord"
      @click="addChord"
    >
      <PlusIcon />
    </button>
    <button
      type="button"
      class="icon-button"
      aria-label="Export chords"
      title="Export chords"
      @click="save"
    >
      <DownloadIcon />
    </button>
    <button
      type="button"
      class="icon-button"
      aria-label="Import chords"
      title="Import chords"
      @click="isUploadInputShown = !isUploadInputShown"
    >
      <UploadIcon />
    </button>
  </div>
  <p
    v-if="importError"
    role="alert"
    class="error-text"
  >
    {{ importError }}
  </p>
  <input
    v-if="isUploadInputShown"
    ref="uploader"
    type="file"
    accept="application/json"
    @change="load"
  >
  <div
    v-if="chords.length"
    class="chords"
  >
    <div
      v-for="chord in chords"
      :key="chord.id"
      class="chord-card panel"
    >
      <TabChord :chord="chord" />
      <button
        type="button"
        class="icon-button remove-chord"
        :aria-label="`Remove chord ${chord.id.slice(0, 8)}`"
        title="Remove chord"
        @click="removeChord(chord.id)"
      >
        <TrashIcon />
      </button>
    </div>
  </div>
  <div
    v-else
    class="empty-state"
  >
    <p>No chords yet.</p>
    <button
      type="button"
      class="primary"
      @click="addChord"
    >
      Add chord
    </button>
  </div>
</template>

<style scoped lang="scss">
h1 {
  margin: 0 0 var(--space-4);
}

.toolbar {
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-4);

  input {
    max-width: 20rem;
  }
}

.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-height);
  padding: 0;

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
}

.chords {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-4);
}

.chord-card {
  position: relative;
  display: flex;
  justify-content: center;
  padding: var(--space-3);

  .remove-chord {
    position: absolute;
    top: var(--space-1);
    right: var(--space-1);
    width: 2rem;
    min-height: 2rem;
    opacity: 0.6;

    &:hover,
    &:focus-visible {
      opacity: 1;
    }

    svg {
      width: 1.1rem;
      height: 1.1rem;
    }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-8);
  color: var(--color-text-muted);

  p {
    margin: 0;
  }
}
</style>
