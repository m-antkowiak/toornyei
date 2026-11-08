<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSetupStore, type Placement } from '@/stores/setup'
import { findEnemyType } from '@/domain/catalog'

const setup = useSetupStore()
const setupName = ref('')

const isSaveBlocked = computed(() => setupName.value.trim() === '')

const listedSetups = computed(() => [
  ...setup.presetSetups.map((preset) => ({ ...preset, isPreset: true })),
  ...setup.savedSetups.map((saved) => ({ ...saved, isPreset: false })),
])

function enemyTypeNameOf(typeId: string | undefined): string {
  const type = typeId === undefined ? undefined : findEnemyType(typeId)
  return type?.name ?? 'Empty'
}

function placementSummaryOf(placement: Placement): string {
  return placement.map((typeId) => enemyTypeNameOf(typeId)).join(' · ')
}

function saveSetup() {
  if (setup.didSaveSetup(setupName.value)) setupName.value = ''
}
</script>

<template>
  <section class="drawer-section setup-section">
    <h3>Current Setup</h3>
    <div class="chips">
      <span
        v-for="(typeId, slot) in setup.placement"
        :key="slot"
        :class="{ empty: typeId === undefined }"
        >{{ enemyTypeNameOf(typeId) }}</span
      >
    </div>

    <h3>Save current Setup</h3>
    <form class="save-row" @submit.prevent="saveSetup()">
      <input
        v-model="setupName"
        type="text"
        placeholder="Setup name"
        aria-label="Setup name"
        autocomplete="off"
        @keydown.stop
      />
      <button type="submit" :disabled="isSaveBlocked">Save</button>
    </form>

    <h3>Saved Setups</h3>
    <ul class="setup-list">
      <li
        v-for="entry in listedSetups"
        :key="entry.name"
        :class="{ active: entry.name === setup.loadedSetupName }"
      >
        <span class="name">
          <span>{{ entry.name }}<span v-if="entry.isPreset" class="tag">preset</span></span>
          <span class="meta">{{ placementSummaryOf(entry.placement) }}</span>
          <span v-if="entry.name === setup.loadedSetupName" class="loaded">Loaded</span>
        </span>
        <span class="actions">
          <button :disabled="setup.isLocked" @click="setup.didLoadSetup(entry.name)">Load</button>
          <button
            v-if="!entry.isPreset"
            :aria-label="`Remove ${entry.name}`"
            title="Remove"
            @click="setup.didRemoveSetup(entry.name)"
          >
            Remove
          </button>
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.setup-section {
  display: flex;
  flex-direction: column;
}

.setup-section h3 {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  opacity: 0.7;
  margin: 0.9rem 0 0.55rem;
}

.setup-section h3:first-child {
  margin-top: 0;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  min-height: 1.6rem;
}

.chips span {
  background: var(--color-background-mute);
  border-radius: 6px;
  padding: 0.2rem 0.5rem;
  font-size: 0.75rem;
}

.chips span.empty {
  opacity: 0.55;
  border: 1px dashed var(--color-border);
}

.save-row {
  display: flex;
  gap: 0.5rem;
}

.save-row input {
  flex: 1;
  min-width: 0;
  font: inherit;
  color: var(--color-text);
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 0.4rem 0.6rem;
}

.setup-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.setup-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.6rem;
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  transition: border-color 0.2s;
}

.setup-list li:hover {
  border-color: var(--drawer-accent);
}

.setup-list li.active {
  border-color: var(--drawer-accent);
  background: rgba(122, 167, 255, 0.1);
}

.name {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.tag {
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.6;
  margin-left: 0.4rem;
}

.meta {
  font-size: 0.68rem;
  opacity: 0.6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.loaded {
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--drawer-accent);
}

.actions {
  display: flex;
  gap: 0.3rem;
}

.actions button {
  padding: 0.25rem 0.55rem;
  font-size: 0.75rem;
}
</style>
