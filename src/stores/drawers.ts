import { computed, ref, watch } from 'vue'
import { defineStore, acceptHMRUpdate } from 'pinia'
import { useRunStore } from '@/stores/run'

export type Drawer = 'utility' | 'shop'

export const useDrawersStore = defineStore('drawers', () => {
  const run = useRunStore()

  const openDrawer = ref<Drawer>()

  function toggle(drawer: Drawer) {
    openDrawer.value = openDrawer.value === drawer ? undefined : drawer
  }

  function close() {
    openDrawer.value = undefined
  }

  function adaptToViewport(isNarrow: boolean) {
    if (!isNarrow && openDrawer.value === 'shop') close()
  }

  watch(
    () => run.isRunOver,
    (isOver) => {
      if (isOver) openDrawer.value = 'utility'
    },
    { flush: 'sync' },
  )

  const isRunEndPending = computed(() => run.isRunOver && openDrawer.value !== 'utility')

  return {
    openDrawer,
    toggle,
    close,
    adaptToViewport,
    isRunEndPending,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useDrawersStore, import.meta.hot))
}
