<script setup lang="ts">
import { useShopStore } from '@/stores/shop'

const shop = useShopStore()
</script>

<template>
  <div
    class="drawer-backdrop"
    :class="{ visible: shop.openDrawer !== undefined }"
    aria-hidden="true"
    @click="shop.closeDrawer()"
  />
</template>

<style scoped>
.drawer-backdrop {
  display: none;
}

@media (max-width: 640px) {
  .drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 18;
    display: block;
    background: rgba(0, 0, 0, 0.55);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s;
  }

  .drawer-backdrop.visible {
    opacity: 1;
    pointer-events: auto;
  }
}
</style>
