<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Collapsible from "@/components/Collapsible.vue";

import { useFretlessScale, fretlessShareUrl } from "@/state/fretless";
import {
  primeFamilyScaleText,
  nejiQuantize,
  isPrime,
  adjectiveForPrime,
} from "@/definitions/primodality";

const {
  scaleText,
  parseError,
  stringRootFrequencies,
  setStringRootFrequency,
  resetTuning,
} = useFretlessScale();

const stringNumbers = computed(() =>
  Object.keys(stringRootFrequencies.value).sort().reverse()
);

function commitTuning(stringNumber: string, event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  setStringRootFrequency(stringNumber, value);
}

// ── Primodal generator ───────────────────────────────────────────────────

const primodalPrime = ref(13);
const primodalMode = ref(1);
const primodalNeji = ref(false);
const primodalError = ref("");

const PRIMODAL_PRIMES = [7, 11, 13, 17, 19, 23, 29, 31];

const PRIMODAL_ADJECTIVES: Record<number, string> = Object.fromEntries(
  PRIMODAL_PRIMES.map((prime) => [prime, adjectiveForPrime(prime)])
);

function generatePrimodalScale() {
  primodalError.value = "";
  try {
    if (primodalNeji.value) {
      const { ratios } = nejiQuantize(primodalPrime.value, { mode: primodalMode.value });
      const lines = ratios.map(({ n, d }) =>
        d === 1n ? `${n}` : `${n}/${d}`
      );
      scaleText.value = lines.join("\n");
    } else {
      scaleText.value = primeFamilyScaleText(primodalPrime.value, {
        mode: primodalMode.value,
      });
    }
  } catch (error) {
    primodalError.value = (error as Error).message;
  }
}

const primodalDescription = computed(() => {
  const prime = primodalPrime.value;
  if (!isPrime(prime)) return `${prime} is not a prime`;
  const octave = primodalMode.value === 1 ? "first" : primodalMode.value === 2 ? "second" : `${primodalMode.value}th`;
  return `${octave} octave of /${prime} (${PRIMODAL_ADJECTIVES[prime] ?? adjectiveForPrime(prime)})`;
});

const shareLinkCopied = ref(false);

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(fretlessShareUrl());
    shareLinkCopied.value = true;
    setTimeout(() => (shareLinkCopied.value = false), 2000);
  } catch {
    shareLinkCopied.value = false;
  }
}

// A parse error must stay visible even when the section is collapsed.
const scaleDataOpen = ref(true);
watch(parseError, (error) => {
  if (error) scaleDataOpen.value = true;
});
</script>

<template>
  <Collapsible
    v-model:open="scaleDataOpen"
    title="Scale data"
  >
    <label class="scale-data-label">
      Ratios, cents, n\m, monzos, FJS — last line is the equave
      <textarea
        v-model="scaleText"
        rows="8"
        spellcheck="false"
      />
    </label>
    <span
      v-if="parseError"
      role="alert"
      class="error-text"
    >
      {{ parseError }}
    </span>
  </Collapsible>

  <Collapsible title="String tuning">
    <div class="string-tunings">
      <label
        v-for="stringNumber in stringNumbers"
        :key="stringNumber"
        class="field"
      >
        {{ stringNumber }} Hz
        <input
          type="number"
          step="0.01"
          :value="stringRootFrequencies[stringNumber]"
          @change="commitTuning(stringNumber, $event)"
        >
      </label>
      <button @click="resetTuning">
        Reset tuning
      </button>
    </div>
  </Collapsible>

  <Collapsible title="Primodal generator">
    <div class="primodal">
      <label class="field">
        Prime family
        <select v-model.number="primodalPrime">
          <option
            v-for="prime in PRIMODAL_PRIMES"
            :key="prime"
            :value="prime"
          >
            /{{ prime }} ({{ PRIMODAL_ADJECTIVES[prime] }})
          </option>
        </select>
      </label>
      <label class="field">
        Octave
        <select v-model.number="primodalMode">
          <option :value="1">
            Mode p
          </option>
          <option :value="2">
            Mode 2p
          </option>
          <option :value="3">
            Mode 3p
          </option>
        </select>
      </label>
      <label class="toggle">
        <input
          v-model="primodalNeji"
          type="checkbox"
        >
        <span>neji</span>
      </label>
      <button @click="generatePrimodalScale">
        Generate primodal scale
      </button>
      <span
        v-if="primodalError"
        role="alert"
        class="error-text"
      >
        {{ primodalError }}
      </span>
      <span
        v-else
        class="primodal-description"
      >
        {{ primodalDescription }}
      </span>
    </div>
  </Collapsible>

  <div class="share-row">
    <button @click="copyShareLink">
      {{ shareLinkCopied ? "Link copied" : "Copy share link" }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.scale-data-label {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  font-size: 0.875rem;
  color: var(--color-text-muted);
  max-width: 28rem;

  textarea {
    font-family: var(--font-numeric);
    color: var(--color-text);
  }
}

.string-tunings {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  align-items: end;

  button {
    align-self: end;
  }
}

.primodal {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  align-items: end;

  .toggle {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    align-self: center;
  }

  button {
    align-self: end;
  }

  .primodal-description {
    align-self: center;
    font-style: italic;
    color: var(--color-text-muted);
  }
}

.share-row {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--space-3);
}
</style>
