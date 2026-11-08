<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { CHAMPION_UPGRADE_LOOKS } from '@/components/championUpgradeLooks'
import { CHAMPION_UPGRADE_KINDS, type BuyQuantity } from '@/domain/championUpgrade'
import { formatNumber } from '@/domain/format'
import { useProgressionStore } from '@/stores/progression'
import { useShopStore } from '@/stores/shop'

const shop = useShopStore()
const progression = useProgressionStore()
const drawerElement = useTemplateRef<HTMLElement>('drawer')

const isOpen = computed(() => shop.openDrawer === 'shop')

function quantityLabel(quantity: BuyQuantity): string {
  return quantity === 'max' ? 'Max' : `×${formatNumber(quantity)}`
}

function closeOnOutsideClick(event: MouseEvent) {
  if (!isOpen.value || !drawerElement.value) return
  if (event.composedPath().includes(drawerElement.value)) return
  shop.closeDrawer()
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) shop.closeDrawer()
}

onMounted(() => {
  document.addEventListener('click', closeOnOutsideClick)
  document.addEventListener('keydown', closeOnEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeOnOutsideClick)
  document.removeEventListener('keydown', closeOnEscape)
})
</script>

<template>
  <aside
    ref="drawer"
    class="shop-drawer"
    :class="{ open: isOpen, attention: shop.isAnyAffordable }"
    aria-label="Champion Upgrades"
  >
    <div class="drawer-tab">
      <button class="flag" :aria-expanded="isOpen" @click="shop.toggleDrawer('shop')">Shop</button>
    </div>

    <header class="drawer-head">
      <h2>Upgrades</h2>
      <span class="chip">{{ formatNumber(progression.experience) }} exp</span>
    </header>

    <div class="quantity-selector" role="radiogroup" aria-label="Buy quantity">
      <button
        v-for="quantity in shop.buyQuantities"
        :key="quantity"
        role="radio"
        :aria-checked="shop.buyQuantity === quantity"
        :class="{ chosen: shop.buyQuantity === quantity }"
        @click="shop.selectBuyQuantity(quantity)"
      >
        {{ quantityLabel(quantity) }}
      </button>
    </div>

    <div class="drawer-body">
      <section
        v-for="kind in CHAMPION_UPGRADE_KINDS"
        :key="kind"
        class="stat-row"
        :class="{ affordable: shop.previews[kind].affordable }"
        :style="{ '--hue': CHAMPION_UPGRADE_LOOKS[kind].hue }"
      >
        <div class="stat-head">
          <span class="stat-icon">{{ CHAMPION_UPGRADE_LOOKS[kind].icon }}</span>
          <strong>{{ CHAMPION_UPGRADE_LOOKS[kind].label }}</strong>
          <span class="level-change"
            >Lv {{ formatNumber(shop.previews[kind].levelBefore) }} →
            {{ formatNumber(shop.previews[kind].levelAfter) }}</span
          >
        </div>
        <div class="stat-change">
          {{
            formatNumber(shop.previews[kind].statBefore, CHAMPION_UPGRADE_LOOKS[kind].statDecimals)
          }}
          →
          <b>{{
            formatNumber(shop.previews[kind].statAfter, CHAMPION_UPGRADE_LOOKS[kind].statDecimals)
          }}</b>
        </div>
        <div class="exp-bar">
          <div class="exp-fill" :style="{ width: shop.previews[kind].ringFill * 100 + '%' }" />
        </div>
        <div class="stat-foot">
          <small
            >{{ formatNumber(progression.experience) }} /
            {{ formatNumber(shop.previews[kind].cost) }} exp ({{
              formatNumber(shop.previews[kind].ringFill * 100, 0)
            }}%)</small
          >
          <button
            class="buy"
            :disabled="!shop.previews[kind].affordable"
            :aria-label="`Buy ${CHAMPION_UPGRADE_LOOKS[kind].label} ×${formatNumber(shop.previews[kind].count)}`"
            @click="shop.didBuy(kind)"
          >
            Buy ×{{ formatNumber(shop.previews[kind].count) }}
          </button>
        </div>
      </section>
    </div>
  </aside>
</template>

<style scoped>
.shop-drawer {
  display: none;
}

@media (max-width: 640px) {
  .shop-drawer {
    --drawer-accent: #f5b73b;
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: min(340px, 85vw);
    z-index: 20;
    display: flex;
    flex-direction: column;
    background: var(--color-background-soft);
    border-left: 1px solid var(--color-border);
    transform: translateX(100%);
    transition: transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1);
  }
}

.shop-drawer.open {
  transform: translateX(0);
  box-shadow: -8px 0 30px rgba(0, 0, 0, 0.45);
}

.drawer-tab {
  position: absolute;
  top: 40%;
  right: 100%;
  z-index: 21;
}

.flag {
  writing-mode: vertical-rl;
  text-orientation: upright;
  padding: 1rem 0.55rem;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-text);
  opacity: 0.85;
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-right: 0;
  border-radius: 12px 0 0 12px;
  cursor: pointer;
}

.shop-drawer.open .flag {
  opacity: 1;
  color: #0b1230;
  background: linear-gradient(180deg, #ffd27a, var(--drawer-accent));
  border-color: var(--drawer-accent);
}

.shop-drawer.attention:not(.open) .flag {
  opacity: 1;
  border-color: var(--drawer-accent);
  animation: flag-pulse 1.6s ease-in-out infinite;
}

@keyframes flag-pulse {
  0%,
  100% {
    box-shadow: 0 0 6px var(--drawer-accent);
  }
  50% {
    box-shadow: 0 0 22px var(--drawer-accent);
  }
}

.drawer-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.1rem 1.1rem 0.9rem;
  border-bottom: 1px solid var(--color-border);
}

.drawer-head h2 {
  font-size: 1rem;
  letter-spacing: 0.02em;
}

.chip {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: var(--color-background-mute);
}

.quantity-selector {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.3rem;
  padding: 0.75rem 1.1rem;
  border-bottom: 1px solid var(--color-border);
}

.quantity-selector button {
  padding: 0.5rem 0;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-text);
  background: var(--color-background-mute);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  cursor: pointer;
}

.quantity-selector button.chosen {
  color: #0b1230;
  background: linear-gradient(90deg, #e6e6e6, #ffffff);
  border-color: #ffffff;
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 0.9rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.stat-row {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.7rem 0.8rem;
  background: var(--color-background-mute);
  border: 1px solid var(--color-border);
  border-left: 3px solid var(--hue);
  border-radius: 10px;
}

.stat-head {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.stat-icon {
  color: var(--hue);
}

.level-change {
  margin-left: auto;
  font-size: 0.75rem;
  opacity: 0.8;
}

.stat-change {
  font-size: 0.85rem;
}

.exp-bar {
  height: 6px;
  overflow: hidden;
  background: var(--color-background);
  border-radius: 3px;
}

.exp-fill {
  height: 100%;
  background: var(--hue);
}

.stat-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.stat-foot small {
  font-size: 0.72rem;
  opacity: 0.8;
}

.buy {
  padding: 0.5rem 0.9rem;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  color: #0b1230;
  background: var(--hue);
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}

.buy:disabled {
  color: var(--color-text);
  background: var(--color-background);
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
