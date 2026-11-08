<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import UpgradeTab, { type UpgradeTabLook } from '@/components/UpgradeTab.vue'
import { formatNumber } from '@/domain/format'
import {
  CHAMPION_UPGRADE_KINDS,
  type BuyQuantity,
  type ChampionUpgradeKind,
} from '@/domain/championUpgrade'
import { useProgressionStore } from '@/stores/progression'
import { useShopStore } from '@/stores/shop'

interface Spark {
  id: number
  x: number
  y: number
  dx: number
  dy: number
}

const DENIAL_DURATION_MS = 1200
const SPARK_DURATION_MS = 700
const SPARKS_PER_PURCHASE = 10
const SPARK_DISTANCE_PX = 40

const shop = useShopStore()
const progression = useProgressionStore()

const tabLooks: Record<ChampionUpgradeKind, UpgradeTabLook> = {
  damage: { label: 'Damage', icon: '⚔', hue: '#f59e3b', statDecimals: 1 },
  attackSpeed: { label: 'Attack Speed', icon: '⚡', hue: '#7aa7ff', statDecimals: 2 },
  hp: { label: 'HP', icon: '♥', hue: '#3ccf8e', statDecimals: 1 },
  regen: { label: 'Regen', icon: '✚', hue: '#c08cff', statDecimals: 2 },
}

const deniedKind = ref<ChampionUpgradeKind>()
const denialShortfall = ref(0)
const denialTimer = ref<ReturnType<typeof setTimeout>>()

const sparks = ref<Spark[]>([])
const nextSparkId = ref(0)

function quantityLabel(quantity: BuyQuantity): string {
  return quantity === 'max' ? 'Max' : formatNumber(quantity)
}

function clearDenial() {
  clearTimeout(denialTimer.value)
  deniedKind.value = undefined
}

function deny(kind: ChampionUpgradeKind) {
  clearDenial()
  denialShortfall.value = shop.previews[kind].shortfall
  requestAnimationFrame(() => {
    deniedKind.value = kind
    denialTimer.value = setTimeout(clearDenial, DENIAL_DURATION_MS)
  })
}

function burstSparks(event: MouseEvent) {
  const burst = Array.from({ length: SPARKS_PER_PURCHASE }, (_, index) => {
    const angle = (index / SPARKS_PER_PURCHASE) * Math.PI * 2
    return {
      id: nextSparkId.value + index,
      x: event.clientX,
      y: event.clientY,
      dx: Math.cos(angle) * SPARK_DISTANCE_PX,
      dy: Math.sin(angle) * SPARK_DISTANCE_PX,
    }
  })
  nextSparkId.value += SPARKS_PER_PURCHASE
  sparks.value.push(...burst)
  const burstIds = new Set(burst.map((spark) => spark.id))
  setTimeout(() => {
    sparks.value = sparks.value.filter((spark) => !burstIds.has(spark.id))
  }, SPARK_DURATION_MS)
}

function buy(kind: ChampionUpgradeKind, event: MouseEvent) {
  if (shop.didBuy(kind)) {
    if (deniedKind.value === kind) clearDenial()
    burstSparks(event)
  } else {
    deny(kind)
  }
}

onBeforeUnmount(clearDenial)
</script>

<template>
  <nav class="upgrade-tabs" aria-label="Champion Upgrades">
    <div class="quantity-selector" role="radiogroup" aria-label="Buy quantity">
      <button
        v-for="quantity in shop.buyQuantities"
        :key="quantity"
        role="radio"
        :aria-checked="shop.buyQuantity === quantity"
        :class="{ chosen: shop.buyQuantity === quantity }"
        @click="shop.selectBuyQuantity(quantity)"
      >
        <span class="quantity-prefix">{{ quantity === 'max' ? 'Buy' : 'Buy ×' }}</span>
        <span>{{ quantityLabel(quantity) }}</span>
      </button>
    </div>

    <UpgradeTab
      v-for="kind in CHAMPION_UPGRADE_KINDS"
      :key="kind"
      :kind="kind"
      :look="tabLooks[kind]"
      :preview="shop.previews[kind]"
      :experience="progression.experience"
      :is-denied="deniedKind === kind"
      :denial-shortfall="denialShortfall"
      @buy="buy"
    />

    <Teleport to="body">
      <div
        v-for="spark in sparks"
        :key="spark.id"
        class="spark"
        :style="{
          left: spark.x + 'px',
          top: spark.y + 'px',
          '--dx': spark.dx + 'px',
          '--dy': spark.dy + 'px',
        }"
      />
    </Teleport>
  </nav>
</template>

<style scoped>
.upgrade-tabs {
  position: fixed;
  top: 50%;
  right: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.4rem;
  transform: translateY(-50%);
}

.quantity-selector {
  display: flex;
  overflow: hidden;
  border-radius: 10px 0 0 10px;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.5));
}

.quantity-selector button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 2.4rem;
  max-width: 4rem;
  margin-left: -8px;
  padding: 0.35rem 0.9rem;
  overflow: hidden;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  white-space: nowrap;
  color: var(--color-text);
  background: var(--color-background-mute);
  border: 0;
  border-radius: 0;
  cursor: pointer;
  clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
  transition:
    max-width 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    min-width 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    padding 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    margin 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    opacity 0.25s,
    background 0.2s,
    color 0.2s,
    transform 0.35s;
}

.quantity-selector button:first-child {
  margin-left: 0;
  clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
}

.quantity-selector button:last-child {
  clip-path: polygon(10px 0, 100% 0, 100% 100%, 0 100%);
}

.quantity-selector button:hover {
  color: var(--color-heading);
  background: var(--color-border-hover);
}

.quantity-selector button.chosen,
.quantity-selector button.chosen:hover {
  z-index: 1;
  color: #0b1230;
  background: linear-gradient(90deg, #e6e6e6, #ffffff);
  transform: scale(1.06);
}

.quantity-prefix {
  display: inline-block;
  max-width: 0;
  overflow: hidden;
  font-weight: 500;
  opacity: 0;
  transition:
    max-width 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    opacity 0.35s,
    margin 0.35s;
}

.quantity-selector:not(:hover) button:not(.chosen) {
  min-width: 0;
  max-width: 0;
  margin-left: 0;
  padding-inline: 0;
  opacity: 0;
}

.quantity-selector:not(:hover) button.chosen {
  max-width: 9rem;
  margin-left: 0;
  border-radius: 10px 0 0 10px;
  clip-path: none;
  transform: none;
}

.quantity-selector:not(:hover) button.chosen .quantity-prefix {
  max-width: 3rem;
  margin-right: 0.2rem;
  opacity: 0.7;
}

.spark {
  position: fixed;
  z-index: 200;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #f5b73b;
  pointer-events: none;
  animation: spark 0.6s ease-out forwards;
}

@keyframes spark {
  from {
    transform: translate(0, 0) scale(1);
    opacity: 1;
  }
  to {
    transform: translate(var(--dx), var(--dy)) scale(0);
    opacity: 0;
  }
}
</style>
