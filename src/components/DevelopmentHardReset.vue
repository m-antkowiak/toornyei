<script setup lang="ts">
import { useSetupStore } from '@/stores/setup'
import { useProgressionStore } from '@/stores/progression'

const setup = useSetupStore()
const progression = useProgressionStore()
const isDevelopment = import.meta.env.DEV

function hardReset() {
  progression.hardReset()
  setup.removeAllSavedSetups()
  globalThis.location.reload()
}
</script>

<template>
  <button v-if="isDevelopment" class="danger" @click="hardReset()">
    Dev: hard reset everything
  </button>
</template>

<style scoped>
.danger {
  width: 100%;
  padding: 0.5rem;
  font: inherit;
  font-size: 0.8rem;
  color: #ff8a8a;
  background: transparent;
  border: 1px dashed rgba(255, 92, 92, 0.5);
  border-radius: 8px;
  cursor: pointer;
}

.danger:hover {
  background: rgba(255, 92, 92, 0.12);
}
</style>
