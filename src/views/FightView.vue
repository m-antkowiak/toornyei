<script setup lang="ts">
import BracketCanvas from '@/components/BracketCanvas.vue'
import RunHud from '@/components/RunHud.vue'
import MatchModifierTray from '@/components/MatchModifierTray.vue'
import UpgradeTabs from '@/components/UpgradeTabs.vue'
import UtilityDrawer from '@/components/UtilityDrawer.vue'
import ShopDrawer from '@/components/ShopDrawer.vue'
import DrawerBackdrop from '@/components/DrawerBackdrop.vue'
</script>

<template>
  <main class="fight-layout">
    <div class="main-column">
      <BracketCanvas />
    </div>

    <RunHud />

    <MatchModifierTray />

    <UpgradeTabs />

    <DrawerBackdrop />

    <UtilityDrawer />

    <ShopDrawer />
  </main>
</template>

<style scoped>
.fight-layout {
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
  height: calc(100vh - 2rem);
}

.main-column {
  flex: 0 0 50%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
}

@media (max-width: 640px) {
  .fight-layout {
    flex-direction: column;
    height: auto;
  }
}
</style>
