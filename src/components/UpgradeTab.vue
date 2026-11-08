<script setup lang="ts">
import { computed } from 'vue'
import PassiveUnlockRow from '@/components/PassiveUnlockRow.vue'
import { formatNumber } from '@/domain/format'
import type { ChampionUpgradeKind } from '@/domain/championUpgrade'
import type { ChampionUpgradePreview } from '@/stores/shop'

export interface UpgradeTabLook {
  label: string
  icon: string
  hue: string
  statDecimals: number
}

const properties = defineProps<{
  kind: ChampionUpgradeKind
  look: UpgradeTabLook
  preview: ChampionUpgradePreview
  experience: number
  isDenied: boolean
  denialShortfall: number
}>()

const emit = defineEmits<{ buy: [kind: ChampionUpgradeKind, event: MouseEvent] }>()

const fillPercent = computed(() => properties.preview.ringFill * 100)

const statGain = computed(() => properties.preview.statAfter - properties.preview.statBefore)

const formatStat = (value: number) => formatNumber(value, properties.look.statDecimals)
</script>

<template>
  <div
    class="upgrade-tab"
    :class="{ affordable: preview.affordable, denied: isDenied }"
    :style="{ '--hue': look.hue, '--fill': fillPercent + '%' }"
  >
    <div class="tab-card" role="tooltip">
      <strong
        >{{ look.label }} (Lv {{ formatNumber(preview.levelBefore) }} →
        {{ formatNumber(preview.levelAfter) }})</strong
      >
      <div class="stat-change">
        {{ formatStat(preview.statBefore) }} →
        <b>{{ formatStat(preview.statAfter) }}</b>
        <span class="stat-gain">(+{{ formatStat(statGain) }})</span>
      </div>
      <div class="exp-bar">
        <div class="exp-fill" :style="{ width: fillPercent + '%' }" />
      </div>
      <small v-if="isDenied" class="denial-note"
        >Not enough exp: need {{ formatNumber(denialShortfall) }} more</small
      >
      <small v-else
        >{{ formatNumber(experience) }} / {{ formatNumber(preview.cost) }} exp ({{
          formatNumber(fillPercent, 0)
        }}%)</small
      >
      <PassiveUnlockRow :kind="kind" />
    </div>
    <button
      class="tab-body"
      :aria-label="`Buy ${look.label} ×${formatNumber(preview.count)}`"
      @click="emit('buy', kind, $event)"
    >
      <span class="tab-icon">{{ look.icon }}</span>
    </button>
  </div>
</template>

<style scoped>
.upgrade-tab {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 66px;
  height: 66px;
}

.tab-body {
  position: relative;
  width: 48px;
  height: 48px;
  padding: 0;
  display: grid;
  place-items: center;
  font-size: 1.2rem;
  color: var(--color-heading);
  border: 0;
  border-radius: 999px 0 0 999px;
  background: conic-gradient(from 0deg, var(--hue) var(--fill), var(--color-border-hover) 0);
  cursor: pointer;
  transition:
    width 0.25s,
    height 0.25s,
    font-size 0.25s;
}

.tab-body::before {
  content: '';
  position: absolute;
  inset: 3px 0 3px 3px;
  border-radius: 999px 0 0 999px;
  background: var(--color-background-soft);
}

.tab-icon {
  position: relative;
}

.upgrade-tab:hover .tab-body {
  width: 56px;
}

.upgrade-tab.affordable .tab-body {
  width: 66px;
  height: 66px;
  font-size: 1.7rem;
  background: var(--hue);
  animation: pulse 1.4s ease-in-out infinite;
}

.upgrade-tab.affordable .tab-body::before {
  background: radial-gradient(
    circle at 30% 30%,
    color-mix(in srgb, var(--hue) 70%, white),
    color-mix(in srgb, var(--hue) 55%, black)
  );
}

.tab-card {
  position: absolute;
  right: 100%;
  top: 50%;
  z-index: 30;
  width: 230px;
  margin-right: 0.5rem;
  padding: 0.6rem 0.8rem;
  font-size: 0.8rem;
  background: var(--color-background-soft);
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  opacity: 0;
  pointer-events: none;
  transform: translate(10px, -50%);
  transition:
    opacity 0.2s,
    transform 0.2s;
}

.tab-card::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 100%;
  width: 0.5rem;
}

.upgrade-tab:hover .tab-card {
  z-index: 31;
  opacity: 1;
  pointer-events: auto;
  transform: translate(0, -50%);
}

.stat-change {
  margin: 0.4rem 0;
  font-size: 1rem;
}

.stat-change b,
.stat-gain {
  color: var(--hue);
}

.exp-bar {
  height: 6px;
  overflow: hidden;
  background: var(--color-background-mute);
  border-radius: 999px;
}

.exp-fill {
  height: 100%;
  background: var(--hue);
}

.tab-card small {
  display: block;
  margin-top: 0.25rem;
  opacity: 0.8;
}

.upgrade-tab.denied .tab-body {
  animation:
    shake 0.4s,
    deny-ring 1.2s ease-out;
}

.upgrade-tab.denied .tab-card {
  animation: deny-card 1.2s ease-out;
}

.denial-note {
  color: #ff8a8a;
}

@keyframes pulse {
  0%,
  100% {
    box-shadow: 0 0 6px var(--hue);
  }
  50% {
    box-shadow: 0 0 22px var(--hue);
  }
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-7px);
  }
  40% {
    transform: translateX(6px);
  }
  60% {
    transform: translateX(-4px);
  }
  80% {
    transform: translateX(3px);
  }
}

@keyframes deny-ring {
  0%,
  35% {
    box-shadow:
      0 0 0 3px #ff5c5c,
      0 0 16px rgba(255, 80, 80, 0.8);
  }
}

@keyframes deny-card {
  0%,
  55% {
    opacity: 1;
    border-color: #ff5c5c;
    transform: translate(0, -50%);
  }
}
</style>
