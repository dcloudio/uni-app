import { type Ref, computed, onMounted, onUnmounted, ref } from 'vue'

export type _Element = HTMLElement

export function useLoadingStyle(targetElement : Ref<_Element | null>, bold : Ref<boolean>) {
  const minSide = ref(16)
  const loadingSize = computed(() => `${minSide.value}px`)
  const loadingBorderWidth = computed(() => `${minSide.value / 16 * (bold.value ? 2 : 1)}px`)
  let observer : ResizeObserver | MutationObserver | null = null

  onMounted(() => {
    const el = targetElement.value
    if (!el) return

    // getBoundingClientRect 返回旋转后的外接矩形，圆环直径和线宽应取变换前的布局短边。
    const measure = (size ?: ResizeObserverSize) => {
      minSide.value = Math.min(size?.inlineSize ?? el.offsetWidth, size?.blockSize ?? el.offsetHeight)
    }
    if (typeof ResizeObserver === 'undefined') {
      measure()
      observer = new MutationObserver(() => measure())
      observer.observe(el, { attributeFilter: ['style', 'class'] })
      return
    }

    observer = new ResizeObserver(([{ borderBoxSize }]) => {
      // 旧版 Firefox 返回单个尺寸对象，其他浏览器通常返回数组。
      measure(Array.isArray(borderBoxSize) ? borderBoxSize[0] : borderBoxSize)
    })
    observer.observe(el, { box: 'border-box' })
  })

  onUnmounted(() => {
    observer?.disconnect()
  })

  return {
    width: loadingSize,
    height: loadingSize,
    borderWidth: loadingBorderWidth,
  }
}
