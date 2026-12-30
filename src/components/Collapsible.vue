<script setup lang="ts">
const props = defineProps<{
  title: string;
}>();

const open = defineModel<boolean>("open", { default: false });

function handleToggle(event: Event) {
  open.value = (event.target as HTMLDetailsElement).open;
}
</script>

<template>
  <details
    class="collapsible"
    :open="open"
    @toggle="handleToggle"
  >
    <summary>{{ props.title }}</summary>
    <div class="collapsible-content">
      <slot />
    </div>
  </details>
</template>

<style scoped>
.collapsible {
  margin: var(--space-3) 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-panel);
  padding: var(--space-3) var(--space-4);
  background: var(--color-surface);
}

summary {
  cursor: pointer;
  font-weight: 600;
  user-select: none;
}

.collapsible-content {
  padding-top: var(--space-3);
}
</style>
