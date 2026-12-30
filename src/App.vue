<script setup lang="ts">
import { RouterLink, RouterView } from "vue-router";

import { useTheme } from "@/state/theme";

const { theme, toggleTheme } = useTheme();
</script>

<template>
  <header class="app-header">
    <span class="wordmark">microtab</span>
    <nav aria-label="Main navigation">
      <RouterLink :to="{ name: 'shed' }">
        Fretboard
      </RouterLink>
      <RouterLink :to="{ name: 'tab' }">
        Tab
      </RouterLink>
      <RouterLink :to="{ name: 'timbre' }">
        Timbre
      </RouterLink>
    </nav>
    <button
      type="button"
      class="theme-toggle"
      :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
      :title="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
      @click="toggleTheme"
    >
      <svg
        v-if="theme === 'dark'"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="4"
        />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg
        v-else
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>
  </header>
  <main class="app-main">
    <RouterView />
  </main>
</template>

<style scoped lang="scss">
.app-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-6);
  min-height: 64px;
  padding: var(--space-2) var(--space-6);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);

  .wordmark {
    font-weight: 700;
    font-size: 1.25rem;
    letter-spacing: 0.02em;
    margin-right: var(--space-2);
  }

  nav {
    display: flex;
    gap: var(--space-1);
    flex: 1;

    a {
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-control);
      color: var(--color-text-muted);
      text-decoration: none;
      font-weight: 500;

      &:hover {
        color: var(--color-text);
        background: var(--color-surface-raised);
      }

      &:focus-visible {
        outline: 2px solid var(--color-accent);
        outline-offset: -2px;
      }

      &.router-link-exact-active {
        color: var(--color-accent);
        font-weight: 600;
        box-shadow: inset 0 -2px 0 var(--color-accent);
      }
    }
  }

  .theme-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--control-height);
    padding: 0;

    svg {
      width: 1.25rem;
      height: 1.25rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  }
}

.app-main {
  max-width: 1400px;
  margin: 0 auto;
  padding: var(--space-6);

  @media (max-width: 640px) {
    padding: var(--space-3);
  }
}
</style>
