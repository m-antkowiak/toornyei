<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRunStore } from '@/stores/run'
import { useMatchModifierStore } from '@/stores/matchModifier'
import { describeEffect, MODIFIER_DRAG_MIME, type MatchModifier } from '@/domain/matchModifier'

const run = useRunStore()
const modifiers = useMatchModifierStore()

const isCollapsed = ref(false)
const draggedModifierId = ref<string>()

const isOfferPending = computed(() => run.runStatus === 'setup' && modifiers.offer.length > 0)

watch(
  () => modifiers.offer,
  () => {
    isCollapsed.value = false
  },
)

function startOfferDrag(event: DragEvent, modifier: MatchModifier) {
  if (!event.dataTransfer) return
  event.dataTransfer.setData(MODIFIER_DRAG_MIME, JSON.stringify({ from: 'offer', id: modifier.id }))
  event.dataTransfer.effectAllowed = 'move'
  draggedModifierId.value = modifier.id
}

function endOfferDrag() {
  draggedModifierId.value = undefined
}
</script>

<template>
  <Transition name="tray-slide">
    <section
      v-if="isOfferPending"
      class="modifier-tray"
      :class="{ collapsed: isCollapsed, dragging: draggedModifierId !== undefined }"
      aria-label="Match modifier offer"
    >
      <button class="tray-handle" :aria-expanded="!isCollapsed" @click="isCollapsed = !isCollapsed">
        <span class="handle-grip" />
        <span>Match modifier offer</span>
        <span class="handle-chevron">{{ isCollapsed ? '▲' : '▼' }}</span>
      </button>

      <div class="tray-body">
        <p class="tray-hint">Drag one card onto a match node in the Bracket.</p>
        <ul class="tray-cards">
          <li
            v-for="modifier in modifiers.offer"
            :key="modifier.id"
            class="tray-card"
            :class="{ lifted: draggedModifierId === modifier.id }"
            draggable="true"
            @dragstart="startOfferDrag($event, modifier)"
            @dragend="endOfferDrag()"
          >
            <strong>{{ modifier.name }}</strong>
            <span v-for="effect in modifier.effects" :key="effect.parameter">{{
              describeEffect(effect)
            }}</span>
          </li>
        </ul>
        <div class="tray-footer">
          <p class="tray-warning">Committing to Fight drops this offer.</p>
          <button class="tray-skip" @click="modifiers.didSkipOffer()">Skip</button>
        </div>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.modifier-tray {
  position: fixed;
  left: 50%;
  bottom: 0;
  z-index: 15;
  width: min(36rem, calc(100vw - 2rem));
  transform: translate(-50%, 0);
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-bottom: 0;
  border-radius: 12px 12px 0 0;
  box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.45);
  transition:
    transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1),
    opacity 0.2s;
}

.modifier-tray.collapsed {
  transform: translate(-50%, calc(100% - 2.2rem));
}

.modifier-tray.dragging {
  opacity: 0.55;
}

.tray-handle {
  width: 100%;
  height: 2.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  font: inherit;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text);
  background: transparent;
  border: 0;
  cursor: pointer;
}

.handle-grip {
  width: 2rem;
  height: 4px;
  border-radius: 999px;
  background: var(--color-border-hover);
}

.handle-chevron {
  font-size: 0.6rem;
  opacity: 0.7;
}

.tray-body {
  padding: 0 1rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.tray-hint {
  margin: 0;
  font-size: 0.75rem;
  opacity: 0.7;
  text-align: center;
}

.tray-cards {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
}

.tray-card {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.6rem 0.7rem;
  font-size: 0.75rem;
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  cursor: grab;
  transition:
    transform 0.15s,
    border-color 0.2s,
    box-shadow 0.2s;
}

.tray-card strong {
  font-size: 0.85rem;
}

.tray-card:hover {
  transform: translateY(-3px);
  border-color: #7aa7ff;
  box-shadow: 0 0 14px rgba(122, 167, 255, 0.45);
}

.tray-card.lifted {
  border-color: #7aa7ff;
  cursor: grabbing;
}

.tray-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.tray-warning {
  margin: 0;
  font-size: 0.75rem;
  color: #ff8a8a;
}

.tray-skip {
  flex-shrink: 0;
}

.tray-slide-enter-from,
.tray-slide-leave-to {
  transform: translate(-50%, 100%);
}

@media (max-width: 640px) {
  .tray-cards {
    grid-template-columns: 1fr;
  }
}
</style>
