import { computed, ref } from 'vue'
import { defineStore, acceptHMRUpdate } from 'pinia'
import {
  applyChampionUpgrades,
  BUY_QUANTITIES,
  CHAMPION_UPGRADE_KINDS,
  championUpgradeCost,
  type BuyQuantity,
  type ChampionUpgradeKind,
  type ChampionUpgradeLevels,
} from '@/domain/championUpgrade'
import { applyPassiveGrowth, hasPassiveSource } from '@/domain/passiveGrowth'
import { priceOffer, type PricedOffer } from '@/domain/pricedOffer'
import { applyTraits } from '@/domain/trait'
import { useProgressionStore } from '@/stores/progression'
import { useRunStore } from '@/stores/run'

export interface ChampionUpgradePreview extends PricedOffer {
  count: number
  levelBefore: number
  levelAfter: number
  statBefore: number
  statAfter: number
  progress: number
}

export const useShopStore = defineStore('shop', () => {
  const progression = useProgressionStore()
  const run = useRunStore()

  const buyQuantity = ref<BuyQuantity>(1)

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
      ...priceOffer(cost, experience),
      count,
      levelBefore,
      levelAfter,
      statBefore: grownStatAt(kind, levels),
      statAfter: grownStatAt(kind, { ...levels, [kind]: levelAfter }),
      progress: Math.min(1, experience / cost),
    }
  }

  const previews = computed(
    () =>
      Object.fromEntries(CHAMPION_UPGRADE_KINDS.map((kind) => [kind, previewOf(kind)])) as Record<
        ChampionUpgradeKind,
        ChampionUpgradePreview
      >,
  )

  const isAnyAffordable = computed(() =>
    CHAMPION_UPGRADE_KINDS.some(
      (kind) =>
        progression.experience >= championUpgradeCost(kind, progression.championUpgrades[kind]),
    ),
  )

  function passiveUnlockOfferOf(kind: ChampionUpgradeKind): PricedOffer | undefined {
    if (!hasPassiveSource(kind) || progression.passiveGrowth[kind].unlocked) return undefined
    return priceOffer(progression.passiveUnlockCostOf(kind), progression.experience)
  }

  const passiveUnlocks = computed(() => {
    const offers: Partial<Record<ChampionUpgradeKind, PricedOffer>> = {}
    for (const kind of CHAMPION_UPGRADE_KINDS) {
      const offer = passiveUnlockOfferOf(kind)
      if (offer) offers[kind] = offer
    }
    return offers
  })

  function didBuy(kind: ChampionUpgradeKind): boolean {
    return progression.didPurchaseChampionUpgrade(kind, buyQuantity.value)
  }

  return {
    buyQuantities: BUY_QUANTITIES,
    buyQuantity,
    selectBuyQuantity,
    previews,
    isAnyAffordable,
    didBuy,
    passiveUnlocks,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useShopStore, import.meta.hot))
}
