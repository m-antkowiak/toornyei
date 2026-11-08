import type { ChampionUpgradeKind } from '@/domain/championUpgrade'
import type { UpgradeTabLook } from '@/components/UpgradeTab.vue'

export const CHAMPION_UPGRADE_LOOKS: Record<ChampionUpgradeKind, UpgradeTabLook> = {
  damage: { label: 'Damage', icon: '⚔', hue: '#f59e3b', statDecimals: 1 },
  attackSpeed: { label: 'Attack Speed', icon: '⚡', hue: '#7aa7ff', statDecimals: 2 },
  hp: { label: 'HP', icon: '♥', hue: '#3ccf8e', statDecimals: 1 },
  regen: { label: 'Regen', icon: '✚', hue: '#c08cff', statDecimals: 2 },
}
