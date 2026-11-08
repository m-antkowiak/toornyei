<script setup lang="ts">
import { computed } from 'vue'
import { formatNumber } from '@/domain/format'
import type { ChampionUpgradeKind } from '@/domain/championUpgrade'
import { PASSIVE_GROWTH_RULES, type ActionSource } from '@/domain/passiveGrowth'
import { useShopStore } from '@/stores/shop'

const properties = defineProps<{ kind: ChampionUpgradeKind }>()

const shop = useShopStore()

const actionSourceLabels: Record<ActionSource, string> = {
  damageDealt: 'damage dealt',
  damageTaken: 'damage taken',
  hpRegenerated: 'HP regenerated',
}

const offer = computed(() => shop.passiveUnlocks[properties.kind])

const sourceLabel = computed(() => {
  const source = PASSIVE_GROWTH_RULES[properties.kind].source
  return source ? actionSourceLabels[source] : ''
})
</script>

<template>
  <div v-if="offer" class="passive-unlock-row">
    <span class="passive-unlock-text">Passive growth from {{ sourceLabel }}</span>
    <button
      class="passive-unlock-button"
      :class="{ affordable: offer.affordable }"
      :disabled="!offer.affordable"
      @click.stop="shop.didUnlockPassive(kind)"
    >
      Unlock {{ formatNumber(offer.cost) }} exp
    </button>
  </div>
</template>

<style scoped>
.passive-unlock-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--color-border);
}

.passive-unlock-text {
  font-size: 0.75rem;
  opacity: 0.85;
}

.passive-unlock-button {
  flex-shrink: 0;
  padding: 0.2rem 0.5rem;
  font-size: 0.75rem;
  color: var(--color-heading);
  background: var(--color-background-mute);
  border: 1px solid var(--color-border-hover);
  border-radius: 6px;
  cursor: not-allowed;
  opacity: 0.6;
}

.passive-unlock-button.affordable {
  cursor: pointer;
  opacity: 1;
  border-color: var(--hue, var(--color-border-hover));
}
</style>
