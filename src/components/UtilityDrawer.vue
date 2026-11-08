<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { useRunStore } from '@/stores/run'
import { useShopStore } from '@/stores/shop'
import { usePrestigeStore } from '@/stores/prestige'
import PrestigeSection from '@/components/PrestigeSection.vue'
import SetupSection from '@/components/SetupSection.vue'
import DevelopmentHardReset from '@/components/DevelopmentHardReset.vue'

const run = useRunStore()
const shop = useShopStore()
const prestige = usePrestigeStore()
const drawerElement = useTemplateRef<HTMLElement>('drawer')

const isOpen = computed(() => shop.openDrawer === 'utility')
const isRunOver = computed(() => run.runStatus === 'defeated' || run.runStatus === 'victorious')

const runStatusLabels = {
  setup: 'Setup',
  active: 'Fighting',
  defeated: 'Defeated',
  victorious: 'Victorious',
} as const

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
    class="utility-drawer"
    :class="{ open: isOpen, attention: shop.isRunEndPending }"
    aria-label="Run menu"
  >
    <div class="drawer-tab">
      <button class="flag" :aria-expanded="isOpen" @click="shop.toggleDrawer('utility')">
        Menu
      </button>
      <span v-if="prestige.isAvailable" class="prestige-badge" aria-label="Prestige available"
        >★</span
      >
    </div>

    <header class="drawer-head">
      <h2>Run menu</h2>
      <span class="chip" :class="{ ended: isRunOver }">{{ runStatusLabels[run.runStatus] }}</span>
    </header>

    <div class="drawer-body">
      <PrestigeSection />
      <section v-if="isRunOver" class="drawer-section">
        <h3>Run finished</h3>
        <div class="big-actions">
          <button class="primary" @click="run.restart()">
            Restart<small>Fresh Run, no rewards</small>
          </button>
          <button @click="run.edit()">Edit<small>Change your Setup</small></button>
        </div>
      </section>
      <SetupSection v-if="run.runStatus === 'setup'" />
    </div>

    <footer class="drawer-foot">
      <DevelopmentHardReset />
      <p class="hint">Esc or click outside to close</p>
    </footer>
  </aside>
</template>

<style scoped>
.utility-drawer {
  --drawer-accent: #7aa7ff;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  width: min(300px, 85vw);
  z-index: 20;
  display: flex;
  flex-direction: column;
  background: var(--color-background-soft);
  border-right: 1px solid var(--color-border);
  transform: translateX(-100%);
  transition: transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1);
}

.utility-drawer.open {
  transform: translateX(0);
  box-shadow: 8px 0 30px rgba(0, 0, 0, 0.45);
}

.drawer-tab {
  position: absolute;
  top: 40%;
  left: 100%;
  z-index: 21;
}

.prestige-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  display: grid;
  place-items: center;
  width: 1.15rem;
  height: 1.15rem;
  font-size: 0.7rem;
  color: #2a1a00;
  background: #f5b73b;
  border-radius: 999px;
  box-shadow: 0 0 10px rgba(245, 183, 59, 0.8);
  pointer-events: none;
}

.flag {
  writing-mode: vertical-rl;
  text-orientation: upright;
  padding: 1rem 0.55rem;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
  color: var(--color-text);
  opacity: 0.85;
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-left: 0;
  border-radius: 0 12px 12px 0;
  cursor: pointer;
  transition:
    padding 0.3s cubic-bezier(0.2, 0.9, 0.3, 1),
    color 0.2s,
    background 0.2s,
    border-color 0.2s,
    box-shadow 0.3s;
}

.flag:hover {
  opacity: 1;
  padding-right: 1.15rem;
  border-color: var(--drawer-accent);
  box-shadow: 0 0 14px rgba(122, 167, 255, 0.55);
}

.utility-drawer.open .flag {
  opacity: 1;
  color: #0b1230;
  background: linear-gradient(180deg, #9bbcff, var(--drawer-accent));
  border-color: var(--drawer-accent);
}

.utility-drawer.open .flag:hover {
  padding-right: 0.55rem;
  box-shadow: none;
}

.utility-drawer.attention:not(.open) .flag {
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
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: var(--color-background-mute);
}

.chip.ended {
  background: rgba(255, 92, 92, 0.18);
  color: #ff8a8a;
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.drawer-section h3 {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  opacity: 0.7;
  margin-bottom: 0.55rem;
}

.big-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}

.big-actions button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  padding: 0.8rem 0.5rem;
  font: inherit;
  font-weight: 700;
  color: inherit;
  background: var(--color-background-mute);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  cursor: pointer;
  transition:
    transform 0.15s,
    background 0.2s,
    border-color 0.2s;
}

.big-actions button small {
  font-weight: 400;
  font-size: 0.68rem;
  opacity: 0.7;
}

.big-actions button:hover {
  transform: translateY(-2px);
  border-color: var(--drawer-accent);
}

.big-actions .primary {
  background: linear-gradient(180deg, #8fb2ff, #6f98f5);
  color: #0b1230;
  border-color: var(--drawer-accent);
}

.drawer-foot {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.9rem 1.1rem;
  border-top: 1px solid var(--color-border);
}

.hint {
  font-size: 0.68rem;
  opacity: 0.6;
  text-align: center;
}
</style>
