export interface PricedOffer {
  cost: number
  affordable: boolean
  shortfall: number
}

export function priceOffer(cost: number, experience: number): PricedOffer {
  return {
    cost,
    affordable: experience >= cost,
    shortfall: Math.max(0, cost - experience),
  }
}
