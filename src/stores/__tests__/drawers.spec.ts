import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useDrawersStore } from '../drawers'
import { useProgressionStore } from '../progression'
import { useRunStore } from '../run'
import { useSetupStore, ENEMY_SLOT_COUNT } from '../setup'
import { ENEMY_CATALOG } from '@/domain/catalog'

const WHOLE_BRACKET_MS = 60_000

function placeGrunts() {
  const setup = useSetupStore()
  for (let slot = 0; slot < ENEMY_SLOT_COUNT; slot++) setup.didPlaceType(slot, 'grunt')
}

function gruntProgress() {
  return useProgressionStore().enemyProgress[
    ENEMY_CATALOG.findIndex((type) => type.id === 'grunt')
  ]!
}

function loseRun() {
  const run = useRunStore()
  run.champion.baseStats.damage = 5
  run.champion.baseStats.hp = 10
  gruntProgress().baseStats.damage = 1000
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

describe('drawers store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  describe('opening and closing', () => {
    it('starts with every drawer closed', () => {
      const drawers = useDrawersStore()
      expect(drawers.openDrawer).toBeUndefined()
    })

    it('opens the utility drawer on a toggle and closes it on the next', () => {
      const drawers = useDrawersStore()

      drawers.toggle('utility')
      expect(drawers.openDrawer).toBe('utility')

      drawers.toggle('utility')
      expect(drawers.openDrawer).toBeUndefined()
    })

    it('keeps at most one drawer open, so opening one closes the other', () => {
      const drawers = useDrawersStore()

      drawers.toggle('shop')
      expect(drawers.openDrawer).toBe('shop')

      drawers.toggle('utility')
      expect(drawers.openDrawer).toBe('utility')

      drawers.toggle('shop')
      expect(drawers.openDrawer).toBe('shop')
    })

    it('closes the open drawer', () => {
      const drawers = useDrawersStore()
      drawers.toggle('utility')

      drawers.close()
      expect(drawers.openDrawer).toBeUndefined()
    })
  })

  describe('viewport width', () => {
    it('closes the shop drawer once the viewport is wide', () => {
      const drawers = useDrawersStore()
      drawers.toggle('shop')

      drawers.adaptToViewport(false)
      expect(drawers.openDrawer).toBeUndefined()
    })

    it('keeps the shop drawer open on a narrow viewport', () => {
      const drawers = useDrawersStore()
      drawers.toggle('shop')

      drawers.adaptToViewport(true)
      expect(drawers.openDrawer).toBe('shop')
    })

    it('keeps the utility drawer open on a wide viewport', () => {
      const drawers = useDrawersStore()
      drawers.toggle('utility')

      drawers.adaptToViewport(false)
      expect(drawers.openDrawer).toBe('utility')
    })
  })

  describe('utility drawer on Run end', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      placeGrunts()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('opens when a Run ends in defeat', () => {
      const drawers = useDrawersStore()

      loseRun()

      expect(useRunStore().runStatus).toBe('defeated')
      expect(drawers.openDrawer).toBe('utility')
    })

    it('opens when a Run ends in victory', () => {
      const drawers = useDrawersStore()

      winRun()

      expect(useRunStore().runStatus).toBe('victorious')
      expect(drawers.openDrawer).toBe('utility')
    })

    it('swaps an open shop drawer for the utility drawer when a Run ends', () => {
      const drawers = useDrawersStore()
      drawers.toggle('shop')

      loseRun()

      expect(drawers.openDrawer).toBe('utility')
    })

    it('never opens the shop drawer on its own', () => {
      const drawers = useDrawersStore()
      const run = useRunStore()
      const progression = useProgressionStore()
      const openedDrawers: unknown[] = []
      drawers.$subscribe(
        () => {
          openedDrawers.push(drawers.openDrawer)
        },
        { flush: 'sync' },
      )

      progression.grantExperience(1000)
      run.commitToFight()
      vi.advanceTimersByTime(500)
      loseRun()
      drawers.close()
      run.restart()
      vi.advanceTimersByTime(WHOLE_BRACKET_MS)
      run.edit()
      winRun()

      expect(openedDrawers).not.toContain('shop')
    })

    it('stays closed on committing, fighting, Restart and Edit', () => {
      const drawers = useDrawersStore()
      const run = useRunStore()

      run.commitToFight()
      vi.advanceTimersByTime(500)
      expect(drawers.openDrawer).toBeUndefined()

      loseRun()
      drawers.close()
      run.restart()
      expect(drawers.openDrawer).toBeUndefined()

      vi.advanceTimersByTime(WHOLE_BRACKET_MS)
      drawers.close()
      run.edit()
      expect(drawers.openDrawer).toBeUndefined()
    })

    it('calls for attention while closed after a Run ended, until the next Run begins', () => {
      const drawers = useDrawersStore()
      const run = useRunStore()
      expect(drawers.isRunEndPending).toBe(false)

      loseRun()
      expect(drawers.isRunEndPending).toBe(false)

      drawers.close()
      expect(drawers.isRunEndPending).toBe(true)

      run.edit()
      expect(drawers.isRunEndPending).toBe(false)
    })
  })
})
