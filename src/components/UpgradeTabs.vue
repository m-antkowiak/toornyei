<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import BuyQuantitySelector from '@/components/BuyQuantitySelector.vue'
import UpgradeTab from '@/components/UpgradeTab.vue'
import { CHAMPION_UPGRADE_LOOKS } from '@/components/championUpgradeLooks'
import { CHAMPION_UPGRADE_KINDS, type ChampionUpgradeKind } from '@/domain/championUpgrade'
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

const deniedKind = ref<ChampionUpgradeKind>()
const denialShortfall = ref(0)
const denialTimer = ref<ReturnType<typeof setTimeout>>()

const sparks = ref<Spark[]>([])
const nextSparkId = ref(0)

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
    <BuyQuantitySelector layout="tabs" />

    <UpgradeTab
      v-for="kind in CHAMPION_UPGRADE_KINDS"
      :key="kind"
      :kind="kind"
      :look="CHAMPION_UPGRADE_LOOKS[kind]"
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

@media (max-width: 640px) {
  .upgrade-tabs {
    display: none;
  }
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
