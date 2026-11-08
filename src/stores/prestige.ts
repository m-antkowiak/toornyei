import { computed, ref, watch } from 'vue'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { CHAMPION_UPGRADE_KINDS } from '@/domain/championUpgrade'
import { useProgressionStore } from '@/stores/progression'
import { useRunStore } from '@/stores/run'

export interface PrestigePreview {
  tokensBefore: number
  tokensAfter: number
  ladderLevelBefore: number
  ladderLevelAfter: number
  experienceLost: number
  championUpgradeLevelsLost: number
  passiveUnlocksLost: number
}

export const usePrestigeStore = defineStore('prestige', () => {
  const run = useRunStore()
  const progression = useProgressionStore()

  const isAvailable = computed(() => run.runStatus === 'victorious')
  const isArmed = ref(false)

  watch(
    isAvailable,
    (available) => {
      if (!available) isArmed.value = false
    },
    { flush: 'sync' },
  )

  function arm() {
    if (isAvailable.value) isArmed.value = true
  }

  function disarm() {
    isArmed.value = false
  }

  function didConfirm(): boolean {
    if (!isArmed.value || !isAvailable.value) return false
    run.prestige()
    return true
  }

  const preview = computed<PrestigePreview>(() => ({
    tokensBefore: progression.prestigeTokens,
    tokensAfter: progression.prestigeTokens + 1,
    ladderLevelBefore: progression.ladderLevel,
    ladderLevelAfter: progression.ladderLevel + 1,
    experienceLost: progression.experience,
    championUpgradeLevelsLost: CHAMPION_UPGRADE_KINDS.reduce(
      (total, kind) => total + progression.championUpgrades[kind],
      0,
    ),
    passiveUnlocksLost: CHAMPION_UPGRADE_KINDS.filter(
      (kind) => progression.passiveGrowth[kind].unlocked,
    ).length,
  }))

  return {
    isAvailable,
    preview,
    isArmed,
    arm,
    disarm,
    didConfirm,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePrestigeStore, import.meta.hot))
}
