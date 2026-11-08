import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { usePrestigeStore } from '../prestige'
import { useProgressionStore } from '../progression'
import { useRunStore } from '../run'
import { useSetupStore, ENEMY_SLOT_COUNT } from '../setup'
import { ENEMY_CATALOG } from '@/domain/catalog'

const WHOLE_BRACKET_MS = 60_000

function placeGrunts() {
  const setup = useSetupStore()
  for (let slot = 0; slot < ENEMY_SLOT_COUNT; slot++) setup.didPlaceType(slot, 'grunt')
}

function loseRun() {
  const run = useRunStore()
  run.champion.baseStats.damage = 5
  run.champion.baseStats.hp = 10
  useProgressionStore().enemyProgress[
    ENEMY_CATALOG.findIndex((type) => type.id === 'grunt')
  ]!.baseStats.damage = 1000
  run.commitToFight()
  vi.advanceTimersByTime(WHOLE_BRACKET_MS)
}

function winRun() {
  const run = useRunStore()
  run.champion.baseStats.damage = 1000
  run.champion.baseStats.hp = 100_000
  run.commitToFight()
  vi.advanceTimersByTime(WHOLE_BRACKET_MS)
}

describe('prestige store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    vi.useFakeTimers()
    placeGrunts()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('availability', () => {
    it('is available only after a victory', () => {
      const prestige = usePrestigeStore()
      expect(prestige.isAvailable).toBe(false)

      loseRun()
      expect(prestige.isAvailable).toBe(false)

      useRunStore().edit()
      winRun()
      expect(prestige.isAvailable).toBe(true)
    })
  })

  describe('two-step confirm', () => {
    it('does nothing on a confirm that was not armed first', () => {
      const prestige = usePrestigeStore()
      winRun()

      expect(prestige.didConfirm()).toBe(false)
      expect(useRunStore().runStatus).toBe('victorious')
      expect(useProgressionStore().prestigeTokens).toBe(0)
    })

    it('prestiges on a confirm after arming', () => {
      const prestige = usePrestigeStore()
      winRun()

      prestige.arm()
      expect(prestige.isArmed).toBe(true)
      expect(prestige.didConfirm()).toBe(true)

      expect(useRunStore().runStatus).toBe('setup')
      expect(useProgressionStore().prestigeTokens).toBe(1)
      expect(useProgressionStore().ladderLevel).toBe(1)
      expect(prestige.isArmed).toBe(false)
    })

    it('needs arming again after a cancel', () => {
      const prestige = usePrestigeStore()
      winRun()

      prestige.arm()
      prestige.disarm()

      expect(prestige.isArmed).toBe(false)
      expect(prestige.didConfirm()).toBe(false)
      expect(useRunStore().runStatus).toBe('victorious')
    })

    it('cannot arm while Prestige is unavailable', () => {
      const prestige = usePrestigeStore()
      loseRun()

      prestige.arm()

      expect(prestige.isArmed).toBe(false)
    })

    it('disarms when the victorious Run is left another way', () => {
      const prestige = usePrestigeStore()
      winRun()
      prestige.arm()

      useRunStore().restart()

      expect(prestige.isArmed).toBe(false)
    })
  })

  describe('preview', () => {
    it('lists the reward and what Prestige clears', () => {
      const prestige = usePrestigeStore()
      const progression = useProgressionStore()
      winRun()
      progression.prestigeTokens = 2
      progression.ladderLevel = 4
      progression.experience = 137.5
      progression.championUpgrades = { damage: 3, attackSpeed: 1, hp: 0, regen: 2 }
      progression.passiveGrowth.damage.unlocked = true
      progression.passiveGrowth.hp.unlocked = true

      expect(prestige.preview).toEqual({
        tokensBefore: 2,
        tokensAfter: 3,
        ladderLevelBefore: 4,
        ladderLevelAfter: 5,
        experienceLost: 137.5,
        championUpgradeLevelsLost: 6,
        passiveUnlocksLost: 2,
      })
    })
  })
})
