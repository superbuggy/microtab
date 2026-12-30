<template v-if="x !== NaN && y !== NaN">
  <svg>
    <foreignObject
      v-if="typeof x === 'number' && typeof y === 'number'"
      :x="x"
      :y="y"
      :height="height"
      :width="150"
    >
      <slot />
    </foreignObject>
  </svg>
</template>
<script setup lang="ts">
import { toRefs } from "vue";
const props = withDefaults(defineProps<{
  x: number | null;
  y: number | null;
  height?: number | string;
}>(), {
  x: 0,
  y: 0,
  height: "3rem"
});
const { x, y } = toRefs(props);
</script>

<style scoped>
/* Hover cards are informational only: they often render over the marker
   that spawned them, so they must never intercept the pointer (otherwise
   hover flickers between the card and the note). */
svg,
foreignObject {
  pointer-events: none;
}
</style>
