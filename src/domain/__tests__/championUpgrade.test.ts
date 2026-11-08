import { describe, it, expect } from 'vitest'
import {
  applyChampionUpgrades,
  championUpgradeBatch,
  championUpgradeCost,
  createChampionUpgradeLevels,
} from '../championUpgrade'

describe('championUpgrade', () => {
  describe('championUpgradeCost', () => {
    it('returns the base cost for the first level of each kind', () => {
      expect(championUpgradeCost('damage', 0)).toBe(10)
      expect(championUpgradeCost('hp', 0)).toBe(10)
      expect(championUpgradeCost('attackSpeed', 0)).toBe(15)
    })

    it('grows the cost with each level already bought', () => {
      expect(championUpgradeCost('damage', 1)).toBeGreaterThan(championUpgradeCost('damage', 0))
      expect(championUpgradeCost('damage', 5)).toBeGreaterThan(championUpgradeCost('damage', 4))
    })
  })

  describe('championUpgradeBatch', () => {
    it('sums the compounding cost of a fixed quantity of levels', () => {
      expect(championUpgradeBatch('damage', 0, 0, 2)).toEqual({ count: 2, cost: 24 })
      expect(championUpgradeBatch('hp', 2, 0, 5)).toEqual({
        count: 5,
        cost: 17 + 22 + 29 + 37 + 48,
      })
    })

    it('buys as many levels as the experience covers on Max', () => {
      expect(championUpgradeBatch('damage', 0, 40, 'max')).toEqual({ count: 2, cost: 24 })
      expect(championUpgradeBatch('damage', 0, 42, 'max')).toEqual({ count: 3, cost: 42 })
    })

    it('previews one level on Max when none is affordable', () => {
      expect(championUpgradeBatch('damage', 1, 5, 'max')).toEqual({ count: 1, cost: 14 })
    })
  })

  describe('applyChampionUpgrades', () => {
    it('leaves stats unchanged at level zero', () => {
      const base = { attackSpeed: 1, damage: 20, hp: 200, regen: 0 }
      expect(applyChampionUpgrades(base, createChampionUpgradeLevels())).toEqual(base)
    })

    it('adds a fixed step per level to each stat independently', () => {
      const result = applyChampionUpgrades(
        { attackSpeed: 1, damage: 20, hp: 200, regen: 0 },
        { damage: 2, attackSpeed: 4, hp: 3, regen: 0 },
      )
      expect(result.damage).toBeCloseTo(24)
      expect(result.attackSpeed).toBeCloseTo(1.2)
      expect(result.hp).toBeCloseTo(260)
    })
  })
})
