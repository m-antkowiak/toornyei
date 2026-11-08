<script setup lang="ts">
import { formatNumber } from '@/domain/format'
import type { BuyQuantity } from '@/domain/championUpgrade'
import { useShopStore } from '@/stores/shop'

defineProps<{ layout: 'tabs' | 'drawer' }>()

const shop = useShopStore()

function prefixOf(quantity: BuyQuantity): string {
  return quantity === 'max' ? 'Buy' : 'Buy ×'
}

function valueOf(quantity: BuyQuantity): string {
  return quantity === 'max' ? 'Max' : formatNumber(quantity)
}
</script>

<template>
  <div class="quantity-selector" :class="layout" role="radiogroup" aria-label="Buy quantity">
    <button
      v-for="quantity in shop.buyQuantities"
      :key="quantity"
      role="radio"
      :aria-checked="shop.buyQuantity === quantity"
      :class="{ chosen: shop.buyQuantity === quantity }"
      @click="shop.selectBuyQuantity(quantity)"
    >
      <span class="quantity-prefix">{{ prefixOf(quantity) }}</span>
      <span>{{ valueOf(quantity) }}</span>
    </button>
  </div>
</template>

<style scoped>
.quantity-selector button {
  font: inherit;
  font-weight: 600;
  color: var(--color-text);
  background: var(--color-background-mute);
  cursor: pointer;
}

.quantity-selector button.chosen,
.quantity-selector button.chosen:hover {
  color: #0b1230;
  background: linear-gradient(90deg, #e6e6e6, #ffffff);
}

.quantity-selector.drawer {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.3rem;
  padding: 0.75rem 1.1rem;
  border-bottom: 1px solid var(--color-border);
}

.quantity-selector.drawer button {
  padding: 0.5rem 0;
  font-size: 0.78rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

.quantity-selector.drawer button.chosen {
  border-color: #ffffff;
}

.quantity-selector.drawer .quantity-prefix {
  display: none;
}

.quantity-selector.tabs {
  display: flex;
  overflow: hidden;
  border-radius: 10px 0 0 10px;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.5));
}

.quantity-selector.tabs button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 2.4rem;
  max-width: 4rem;
  margin-left: -8px;
  padding: 0.35rem 0.9rem;
  overflow: hidden;
  font-size: 0.72rem;
  letter-spacing: 0.03em;
  white-space: nowrap;
  border: 0;
  border-radius: 0;
  clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
  transition:
    max-width 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    min-width 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    padding 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    margin 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    opacity 0.25s,
    background 0.2s,
    color 0.2s,
    transform 0.35s;
}

.quantity-selector.tabs button:first-child {
  margin-left: 0;
  clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
}

.quantity-selector.tabs button:last-child {
  clip-path: polygon(10px 0, 100% 0, 100% 100%, 0 100%);
}

.quantity-selector.tabs button:hover {
  color: var(--color-heading);
  background: var(--color-border-hover);
}

.quantity-selector.tabs button.chosen,
.quantity-selector.tabs button.chosen:hover {
  z-index: 1;
  color: #0b1230;
  background: linear-gradient(90deg, #e6e6e6, #ffffff);
  transform: scale(1.06);
}

.quantity-selector.tabs .quantity-prefix {
  display: inline-block;
  max-width: 0;
  overflow: hidden;
  font-weight: 500;
  opacity: 0;
  transition:
    max-width 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    opacity 0.35s,
    margin 0.35s;
}

.quantity-selector.tabs:not(:hover) button:not(.chosen) {
  min-width: 0;
  max-width: 0;
  margin-left: 0;
  padding-inline: 0;
  opacity: 0;
}

.quantity-selector.tabs:not(:hover) button.chosen {
  max-width: 9rem;
  margin-left: 0;
  border-radius: 10px 0 0 10px;
  clip-path: none;
  transform: none;
}

.quantity-selector.tabs:not(:hover) button.chosen .quantity-prefix {
  max-width: 3rem;
  margin-right: 0.2rem;
  opacity: 0.7;
}
</style>
