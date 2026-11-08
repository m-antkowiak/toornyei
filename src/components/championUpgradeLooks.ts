import type { ChampionUpgradeKind } from '@/domain/championUpgrade'

export interface ChampionUpgradeLook {
  label: string
  icon: string
  hue: string
  statDecimals: number
}

export const CHAMPION_UPGRADE_LOOKS: Record<ChampionUpgradeKind, ChampionUpgradeLook> = {
  damage: { label: 'Damage', icon: '⚔', hue: '#f59e3b', statDecimals: 1 },
  attackSpeed: { label: 'Attack Speed', icon: '⚡', hue: '#7aa7ff', statDecimals: 2 },
  hp: { label: 'HP', icon: '♥', hue: '#3ccf8e', statDecimals: 1 },
  regen: { label: 'Regen', icon: '✚', hue: '#c08cff', statDecimals: 2 },
}
