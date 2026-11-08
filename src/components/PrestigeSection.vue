<script setup lang="ts">
import { watch } from 'vue'
import { formatNumber } from '@/domain/format'
import { usePrestigeStore } from '@/stores/prestige'
import { useDrawersStore } from '@/stores/drawers'

const prestige = usePrestigeStore()
const drawers = useDrawersStore()

watch(
  () => drawers.openDrawer,
  (drawer) => {
    if (drawer !== 'utility') prestige.disarm()
  },
)
</script>

<template>
  <section
    v-if="prestige.isAvailable"
    class="prestige-section"
    :class="{ armed: prestige.isArmed }"
  >
    <h3>Prestige</h3>
    <ul class="lines">
      <li class="reward">
        <span>Prestige Tokens</span>
        <span
          >{{ formatNumber(prestige.preview.tokensBefore) }} →
          {{ formatNumber(prestige.preview.tokensAfter) }}</span
        >
      </li>
      <li class="reward">
        <span>Ladder Level</span>
        <span
          >{{ formatNumber(prestige.preview.ladderLevelBefore) }} →
          {{ formatNumber(prestige.preview.ladderLevelAfter) }}</span
        >
      </li>
      <li class="cost">
        <span>Experience</span>
        <span>−{{ formatNumber(prestige.preview.experienceLost) }}</span>
      </li>
      <li class="cost">
        <span>Champion Upgrade levels</span>
        <span>−{{ formatNumber(prestige.preview.championUpgradeLevelsLost) }}</span>
      </li>
      <li v-if="prestige.preview.passiveUnlocksLost > 0" class="cost">
        <span>Passive growth unlocks</span>
        <span>−{{ formatNumber(prestige.preview.passiveUnlocksLost) }}</span>
      </li>
      <li class="cost">
        <span>Placed Match modifier</span>
        <span>cleared</span>
      </li>
    </ul>

    <button v-if="!prestige.isArmed" class="prestige-button" @click="prestige.arm()">
      Prestige<small>Higher Ladder Level, fresh progress</small>
    </button>
    <div v-else class="confirm-row">
      <button class="prestige-button" @click="prestige.didConfirm()">
        Confirm Prestige<small>This cannot be undone</small>
      </button>
      <button class="cancel" @click="prestige.disarm()">Cancel</button>
    </div>
  </section>
</template>

<style scoped>
.prestige-section {
  --gold: #f5b73b;
  padding: 0.85rem;
  border: 1px solid var(--gold);
  border-radius: 10px;
  background: linear-gradient(180deg, rgba(245, 183, 59, 0.16), rgba(245, 183, 59, 0.04));
  box-shadow: 0 0 18px rgba(245, 183, 59, 0.18);
}

.prestige-section h3 {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--gold);
  margin-bottom: 0.55rem;
}

.lines {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.75rem;
  font-size: 0.8rem;
}

.lines li {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
}

.lines li span:first-child {
  opacity: 0.75;
}

.lines li span:last-child {
  font-weight: 600;
}

.reward span:last-child {
  color: var(--gold);
}

.cost span:last-child {
  color: #ff8a8a;
}

.confirm-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.5rem;
}

.prestige-button {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  padding: 0.8rem 0.5rem;
  font: inherit;
  font-weight: 700;
  color: #2a1a00;
  background: linear-gradient(180deg, #ffd27a, var(--gold));
  border: 1px solid var(--gold);
  border-radius: 10px;
  cursor: pointer;
  transition:
    transform 0.15s,
    box-shadow 0.2s;
}

.prestige-button small {
  font-weight: 400;
  font-size: 0.68rem;
  opacity: 0.8;
}

.prestige-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 16px rgba(245, 183, 59, 0.55);
}

.armed .prestige-button {
  animation: armed-pulse 1.2s ease-in-out infinite;
}

@keyframes armed-pulse {
  0%,
  100% {
    box-shadow: 0 0 6px var(--gold);
  }
  50% {
    box-shadow: 0 0 20px var(--gold);
  }
}

.cancel {
  padding: 0 0.9rem;
  font: inherit;
  color: inherit;
  background: var(--color-background-mute);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  cursor: pointer;
}
</style>
