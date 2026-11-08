import { computed, ref, watch } from 'vue'
import { defineStore, acceptHMRUpdate } from 'pinia'
import {
  applyChampionUpgrades,
  BUY_QUANTITIES,
  CHAMPION_UPGRADE_KINDS,
  type BuyQuantity,
  type ChampionUpgradeKind,
  type ChampionUpgradeLevels,
} from '@/domain/championUpgrade'
import { applyPassiveGrowth } from '@/domain/passiveGrowth'
import { applyTraits } from '@/domain/trait'
import { useProgressionStore } from '@/stores/progression'
import { useRunStore } from '@/stores/run'

export interface ChampionUpgradePreview {
  count: number
  levelBefore: number
  levelAfter: number
  statBefore: number
  statAfter: number
  cost: number
  ringFill: number
  shortfall: number
  affordable: boolean
}

export type Drawer = 'utility'

export const useShopStore = defineStore('shop', () => {
  const progression = useProgressionStore()
  const run = useRunStore()

  const buyQuantity = ref<BuyQuantity>(1)
  const openDrawer = ref<Drawer>()

  function toggleDrawer(drawer: Drawer) {
    openDrawer.value = openDrawer.value === drawer ? undefined : drawer
  }

  function closeDrawer() {
    openDrawer.value = undefined
  }

  const isRunOver = computed(() => run.runStatus === 'defeated' || run.runStatus === 'victorious')

  watch(
    isRunOver,
    (isOver) => {
      if (isOver) openDrawer.value = 'utility'
    },
    { flush: 'sync' },
  )

  const isRunEndPending = computed(() => isRunOver.value && openDrawer.value !== 'utility')

  function selectBuyQuantity(quantity: BuyQuantity) {
    buyQuantity.value = quantity
  }

  function grownStatAt(kind: ChampionUpgradeKind, levels: ChampionUpgradeLevels): number {
    const traited = applyTraits(run.champion.baseStats, run.champion.traits)
    const bought = applyChampionUpgrades(traited, levels)
    return applyPassiveGrowth(bought, progression.passiveGrowth)[kind]
  }

  function previewOf(kind: ChampionUpgradeKind): ChampionUpgradePreview {
    const levels = progression.championUpgrades
    const experience = progression.experience
    const { count, cost } = progression.championUpgradeBatchOf(kind, buyQuantity.value)
    const levelBefore = levels[kind]
    const levelAfter = levelBefore + count
    return {
      count,
      levelBefore,
      levelAfter,
      statBefore: grownStatAt(kind, levels),
      statAfter: grownStatAt(kind, { ...levels, [kind]: levelAfter }),
      cost,
      ringFill: Math.min(1, experience / cost),
      shortfall: Math.max(0, cost - experience),
      affordable: experience >= cost,
    }
  }

  const previews = computed(
    () =>
      Object.fromEntries(CHAMPION_UPGRADE_KINDS.map((kind) => [kind, previewOf(kind)])) as Record<
        ChampionUpgradeKind,
        ChampionUpgradePreview
      >,
  )

  function hasStat(kind: ChampionUpgradeKind): boolean {
    if (kind !== 'regen') return true
    if (grownStatAt(kind, progression.championUpgrades) > 0) return true
    return progression.experience >= progression.championUpgradeCostOf(kind)
  }

  const visibleKinds = computed(() => CHAMPION_UPGRADE_KINDS.filter((kind) => hasStat(kind)))

  function didBuy(kind: ChampionUpgradeKind): boolean {
    return progression.didPurchaseChampionUpgrade(kind, buyQuantity.value)
  }

  return {
    buyQuantities: BUY_QUANTITIES,
    buyQuantity,
    selectBuyQuantity,
    previews,
    visibleKinds,
    didBuy,
    openDrawer,
    toggleDrawer,
    closeDrawer,
    isRunEndPending,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useShopStore, import.meta.hot))
}
