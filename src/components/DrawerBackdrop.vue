<script setup lang="ts">
import { useDrawersStore } from '@/stores/drawers'

const drawers = useDrawersStore()
</script>

<template>
  <div
    class="drawer-backdrop"
    :class="{ visible: drawers.openDrawer !== undefined }"
    aria-hidden="true"
    @click="drawers.close()"
  />
</template>

<style scoped>
.drawer-backdrop {
  display: none;
}

@media (max-width: 640px) {
  .drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 18;
    display: block;
    background: rgba(0, 0, 0, 0.55);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s;
  }

  .drawer-backdrop.visible {
    opacity: 1;
    pointer-events: auto;
  }
}
</style>
