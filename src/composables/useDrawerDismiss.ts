import { onBeforeUnmount, onMounted, toValue, type MaybeRefOrGetter, type Ref } from 'vue'

export function useDrawerDismiss(
  drawerElement: Readonly<Ref<HTMLElement | null>>,
  isOpen: MaybeRefOrGetter<boolean>,
  close: () => void,
) {
  function closeOnOutsideClick(event: MouseEvent) {
    if (!toValue(isOpen) || !drawerElement.value) return
    if (event.composedPath().includes(drawerElement.value)) return
    close()
  }

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key === 'Escape' && toValue(isOpen)) close()
  }

  onMounted(() => {
    document.addEventListener('click', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', closeOnOutsideClick)
    document.removeEventListener('keydown', closeOnEscape)
  })
}
