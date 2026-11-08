import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useShopStore } from '../shop'
import { useProgressionStore } from '../progression'

describe('shop store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  describe('buy quantity', () => {
    it('starts at a single level', () => {
      const shop = useShopStore()
      expect(shop.buyQuantity).toBe(1)
    })

    it('accepts every offered quantity', () => {
      const shop = useShopStore()
      expect(shop.buyQuantities).toEqual([1, 2, 5, 10, 'max'])
      for (const quantity of shop.buyQuantities) {
        shop.selectBuyQuantity(quantity)
        expect(shop.buyQuantity).toBe(quantity)
      }
    })
  })

  describe('previews', () => {
    it('reports the level, stat and cost change of the chosen quantity', () => {
      const shop = useShopStore()
      useProgressionStore().grantExperience(30)
      shop.selectBuyQuantity(2)

      expect(shop.previews.damage).toEqual({
        count: 2,
        levelBefore: 0,
        levelAfter: 2,
        statBefore: 20,
        statAfter: 24,
        cost: 24,
        progress: 1,
        shortfall: 0,
        affordable: true,
      })
    })

    it('reports the shortfall and partial progress of an unaffordable fixed batch', () => {
      const shop = useShopStore()
      useProgressionStore().grantExperience(30)
      shop.selectBuyQuantity(5)

      expect(shop.previews.damage).toMatchObject({
        count: 5,
        cost: 100,
        progress: 0.3,
        shortfall: 70,
        affordable: false,
      })
    })

    it('previews the affordable count on Max', () => {
      const shop = useShopStore()
      useProgressionStore().grantExperience(41)
      shop.selectBuyQuantity('max')

      expect(shop.previews.damage).toMatchObject({
        count: 2,
        levelAfter: 2,
        cost: 24,
        affordable: true,
      })
    })

    it('previews one level on Max when none is affordable', () => {
      const shop = useShopStore()
      useProgressionStore().grantExperience(4)
      shop.selectBuyQuantity('max')

      expect(shop.previews.damage).toMatchObject({
        count: 1,
        levelAfter: 1,
        cost: 10,
        progress: 0.4,
        shortfall: 6,
        affordable: false,
      })
    })

    it('includes passive growth in the stat change', () => {
      const shop = useShopStore()
      useProgressionStore().passiveGrowth.damage.level = 2

      expect(shop.previews.damage.statBefore).toBeCloseTo(22)
      expect(shop.previews.damage.statAfter).toBeCloseTo(24.2)
    })

    it('reports whether any stat has one level affordable, whatever the chosen quantity', () => {
      const shop = useShopStore()
      const progression = useProgressionStore()
      expect(shop.isAnyAffordable).toBe(false)

      progression.grantExperience(10)
      expect(shop.isAnyAffordable).toBe(true)

      shop.selectBuyQuantity(10)
      expect(shop.previews.damage.affordable).toBe(false)
      expect(shop.isAnyAffordable).toBe(true)
    })

    it('follows the experience and quantity as they change', () => {
      const shop = useShopStore()
      const progression = useProgressionStore()
      expect(shop.previews.hp.affordable).toBe(false)

      progression.grantExperience(10)
      expect(shop.previews.hp.affordable).toBe(true)

      shop.selectBuyQuantity(2)
      expect(shop.previews.hp.affordable).toBe(false)
    })
  })

  describe('buying', () => {
    it('buys the whole chosen batch when it is affordable', () => {
      const shop = useShopStore()
      const progression = useProgressionStore()
      progression.grantExperience(30)
      shop.selectBuyQuantity(2)

      expect(shop.didBuy('damage')).toBe(true)
      expect(progression.championUpgrades.damage).toBe(2)
      expect(progression.experience).toBe(6)
    })

    it('buys nothing when the fixed batch is not fully affordable', () => {
      const shop = useShopStore()
      const progression = useProgressionStore()
      progression.grantExperience(30)
      shop.selectBuyQuantity(5)

      expect(shop.didBuy('damage')).toBe(false)
      expect(progression.championUpgrades.damage).toBe(0)
      expect(progression.experience).toBe(30)
    })

    it('buys every affordable level on Max and nothing when none is', () => {
      const shop = useShopStore()
      const progression = useProgressionStore()
      shop.selectBuyQuantity('max')
      progression.grantExperience(4)

      expect(shop.didBuy('damage')).toBe(false)

      progression.grantExperience(37)
      expect(shop.didBuy('damage')).toBe(true)
      expect(progression.championUpgrades.damage).toBe(2)
      expect(progression.experience).toBe(17)
    })
  })

  describe('passive unlocks', () => {
    it('offers an unlock for each locked stat with an action source', () => {
      const shop = useShopStore()
      expect(shop.passiveUnlocks.damage).toEqual({ cost: 50, affordable: false, shortfall: 50 })
      expect(shop.passiveUnlocks.hp).toBeDefined()
      expect(shop.passiveUnlocks.regen).toBeDefined()
      expect(shop.passiveUnlocks.attackSpeed).toBeUndefined()
    })

    it('marks the unlock affordable once experience covers the cost', () => {
      const shop = useShopStore()
      useProgressionStore().grantExperience(30)
      expect(shop.passiveUnlocks.damage).toEqual({ cost: 50, affordable: false, shortfall: 20 })

      useProgressionStore().grantExperience(20)
      expect(shop.passiveUnlocks.damage).toEqual({ cost: 50, affordable: true, shortfall: 0 })
    })

    it('buying the unlock removes its offer and spends the experience', () => {
      const shop = useShopStore()
      const progression = useProgressionStore()
      progression.grantExperience(70)

      expect(progression.didUnlockPassive('damage')).toBe(true)
      expect(shop.passiveUnlocks.damage).toBeUndefined()
      expect(progression.experience).toBe(20)
      expect(shop.passiveUnlocks.hp).toEqual({ cost: 50, affordable: false, shortfall: 30 })
    })

    it('refuses an unlock the player cannot afford', () => {
      const shop = useShopStore()
      const progression = useProgressionStore()
      progression.grantExperience(10)

      expect(progression.didUnlockPassive('damage')).toBe(false)
      expect(shop.passiveUnlocks.damage).toBeDefined()
    })
  })
})
