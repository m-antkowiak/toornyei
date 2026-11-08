import { describe, it, expect } from 'vitest'
import { priceOffer } from '../pricedOffer'

describe('priceOffer', () => {
  it('reports the shortfall of an offer the experience does not cover', () => {
    expect(priceOffer(50, 30)).toEqual({ cost: 50, affordable: false, shortfall: 20 })
  })

  it('marks an offer affordable once the experience covers the cost exactly', () => {
    expect(priceOffer(50, 50)).toEqual({ cost: 50, affordable: true, shortfall: 0 })
  })

  it('never reports a negative shortfall', () => {
    expect(priceOffer(10, 70)).toEqual({ cost: 10, affordable: true, shortfall: 0 })
  })
})
