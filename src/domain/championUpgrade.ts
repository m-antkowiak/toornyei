import type { CombatantStats } from './fight'

export type ChampionUpgradeKind = 'damage' | 'attackSpeed' | 'hp' | 'regen'

export type ChampionUpgradeLevels = Record<ChampionUpgradeKind, number>

export const CHAMPION_UPGRADE_KINDS: ChampionUpgradeKind[] = [
  'damage',
  'attackSpeed',
  'hp',
  'regen',
]

const STEP_PER_LEVEL: Record<ChampionUpgradeKind, number> = {
  damage: 2,
  attackSpeed: 0.05,
  hp: 20,
  regen: 1,
}

const BASE_COST: Record<ChampionUpgradeKind, number> = {
  damage: 10,
  attackSpeed: 15,
  hp: 10,
  regen: 20,
}

const COST_GROWTH: Record<ChampionUpgradeKind, number> = {
  damage: 1.35,
  attackSpeed: 1.4,
  hp: 1.3,
  regen: 1.4,
}

export function createChampionUpgradeLevels(): ChampionUpgradeLevels {
  return { damage: 0, attackSpeed: 0, hp: 0, regen: 0 }
}

export function championUpgradeCost(kind: ChampionUpgradeKind, level: number): number {
  return Math.round(BASE_COST[kind] * COST_GROWTH[kind] ** level)
}

export type BuyQuantity = 1 | 2 | 5 | 10 | 'max'

export const BUY_QUANTITIES: BuyQuantity[] = [1, 2, 5, 10, 'max']

export interface ChampionUpgradeBatch {
  count: number
  cost: number
}

export function championUpgradeBatch(
  kind: ChampionUpgradeKind,
  level: number,
  experience: number,
  quantity: BuyQuantity,
): ChampionUpgradeBatch {
  if (quantity !== 'max') {
    let cost = 0
    for (let offset = 0; offset < quantity; offset++)
      cost += championUpgradeCost(kind, level + offset)
    return { count: quantity, cost }
  }

  let count = 0
  let cost = 0
  for (;;) {
    const next = championUpgradeCost(kind, level + count)
    if (cost + next > experience) break
    cost += next
    count += 1
  }
  if (count === 0) return { count: 1, cost: championUpgradeCost(kind, level) }
  return { count, cost }
}

export function applyChampionUpgrades(
  stats: CombatantStats,
  levels: ChampionUpgradeLevels,
): CombatantStats {
  return {
    attackSpeed: stats.attackSpeed + STEP_PER_LEVEL.attackSpeed * levels.attackSpeed,
    damage: stats.damage + STEP_PER_LEVEL.damage * levels.damage,
    hp: stats.hp + STEP_PER_LEVEL.hp * levels.hp,
    regen: stats.regen + STEP_PER_LEVEL.regen * levels.regen,
  }
}
