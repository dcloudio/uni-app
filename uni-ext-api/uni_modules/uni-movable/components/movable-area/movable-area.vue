<template>
  <view ref="rootRef" class="uni-movable-area" @touchstart="onTouchStart" @touchmove="onTouchMove"
    @touchend="onTouchEnd" @touchcancel="onTouchCancel" <!-- #ifdef WEB -->
    :style="{ touchAction: props.scaleArea ? 'none' : 'auto' }"
    <!-- #endif -->
    >
    <slot></slot>
  </view>
</template>

<script setup lang="ts">
  import { MOVABLE_AREA_KEY, MovableAreaContext, MovableChild, MovableElement, MovableSize } from '../common.ts'
  import { UniMovableAreaElement } from './global.ts'

  defineOptions({
    name: 'movable-area',
    rootElement: {
      name: 'uni-movable-area-element',
      class: UniMovableAreaElement,
    },
  })
  const props = withDefaults(defineProps<{ scaleArea ?: boolean }>(), { scaleArea: false })
  const rootRef = ref<MovableElement | null>(null)
  const children : MovableChild[] = []
  let width = 0
  let height = 0
  let pinchDistance = 0
  let firstId = -1
  let secondId = -1
  let scalingChildren : MovableChild[] = []
  let disposed = false
  // #ifndef WEB
  let firstTouchChild : MovableChild | null = null
  // #endif
  // #ifdef WEB
  let observer : ResizeObserver | null = null
  // #endif
  // #ifndef WEB
  let observer : UniResizeObserver | null = null
  // #endif

  function resize() {
    const element = rootRef.value
    if (element == null || disposed) return
    // offset 尺寸不包含 transform，避免祖先或子节点缩放改变活动边界。
    width = element.offsetWidth
    height = element.offsetHeight
    for (let i = 0; i < children.length; i++) children[i].resize()
  }

  function register(child : MovableChild) {
    if (children.indexOf(child) < 0) children.push(child)
    resize()
  }

  function unregister(child : MovableChild) {
    // #ifndef WEB
    if (firstTouchChild == child) firstTouchChild = null
    // #endif
    const index = children.indexOf(child)
    if (index >= 0) children.splice(index, 1)
    const scalingIndex = scalingChildren.indexOf(child)
    if (scalingIndex >= 0) scalingChildren.splice(scalingIndex, 1)
  }

  function findChild(target : MovableElement | null) : MovableChild | null {
    let node = target
    while (node != null && node != rootRef.value) {
      for (let i = 0; i < children.length; i++) {
        if (children[i].element() == node) return children[i]
      }
      node = node.parentElement
    }
    return null
  }

  function endScale() {
    for (let i = 0; i < scalingChildren.length; i++) scalingChildren[i].endScale()
    scalingChildren = []
    pinchDistance = 0
    firstId = -1
    secondId = -1
    // #ifndef WEB
    firstTouchChild = null
    // #endif
  }

  // #ifdef WEB
  function onTouchStart(event : TouchEvent) {
    // #endif
    // #ifndef WEB
    function onTouchStart(event : UniTouchEvent) {
      // App 的 UniTouch 没有 target，需要从首次 touchstart 的事件目标记录所属视图。
      if (event.touches.length == 1) firstTouchChild = findChild(event.target as MovableElement | null)
      // #endif
      if (event.touches.length != 2 || pinchDistance > 0) return
      const first = event.touches[0]
      const second = event.touches[1]
      const dx = first.clientX - second.clientX
      const dy = first.clientY - second.clientY
      const distance = Math.sqrt(dx * dx + dy * dy)
      if (distance <= 0) return
      let candidates : MovableChild[] = []
      if (props.scaleArea) {
        candidates = children.slice()
      } else {
        // #ifdef WEB
        const child = findChild(first.target as MovableElement | null)
        if (child != null && child == findChild(second.target as MovableElement | null)) candidates.push(child)
        // #endif
        // #ifndef WEB
        const child = findChild(event.target as MovableElement | null)
        if (child != null && child == firstTouchChild) candidates.push(child)
        // #endif
      }
      for (let i = 0; i < candidates.length; i++) {
        if (candidates[i].beginScale()) scalingChildren.push(candidates[i])
      }
      if (scalingChildren.length == 0) return
      firstId = first.identifier
      secondId = second.identifier
      pinchDistance = distance
      event.stopPropagation()
    }

    // #ifdef WEB
    function onTouchMove(event : TouchEvent) {
      // #endif
      // #ifndef WEB
      function onTouchMove(event : UniTouchEvent) {
        // #endif
        if (pinchDistance <= 0) return
        let x1 = 0
        let y1 = 0
        let x2 = 0
        let y2 = 0
        let found = 0
        for (let i = 0; i < event.touches.length; i++) {
          const touch = event.touches[i]
          if (touch.identifier == firstId) { x1 = touch.clientX; y1 = touch.clientY; found++ }
          if (touch.identifier == secondId) { x2 = touch.clientX; y2 = touch.clientY; found++ }
        }
        if (found != 2) return
        event.stopPropagation()
        event.preventDefault()
        const dx = x1 - x2
        const dy = y1 - y2
        const ratio = Math.sqrt(dx * dx + dy * dy) / pinchDistance
        for (let i = 0; i < scalingChildren.length; i++) scalingChildren[i].setScale(ratio)
      }

      // #ifdef WEB
      function onTouchEnd(event : TouchEvent) {
        // #endif
        // #ifndef WEB
        function onTouchEnd(event : UniTouchEvent) {
          if (event.touches.length == 0) firstTouchChild = null
          // #endif
          if (pinchDistance <= 0) return
          for (let i = 0; i < event.changedTouches.length; i++) {
            const id = event.changedTouches[i].identifier
            if (id == firstId || id == secondId) { endScale(); return }
          }
        }

        function onTouchCancel() { endScale() }

        const context : MovableAreaContext = {
          element: () : MovableElement | null => rootRef.value,
          size: () : MovableSize => ({ width, height } as MovableSize),
          register,
          unregister
        }
        provide(MOVABLE_AREA_KEY, context)

        watch(() : boolean => props.scaleArea, () => { endScale() })

        onMounted(() => {
          resize()
          // #ifdef WEB
          observer = new ResizeObserver(() => { resize() })
          // #endif
          // #ifndef WEB
          observer = new UniResizeObserver((_entries : UniResizeObserverEntry[]) => { resize() })
          // #endif
          observer!.observe(rootRef.value!)
        })

        onBeforeUnmount(() => {
          disposed = true
          endScale()
          observer?.disconnect()
          observer = null
          children.splice(0, children.length)
        })
</script>

<style>
  .uni-movable-area {
    position: relative;
    width: 10px;
    height: 10px;
    /* #ifdef WEB */
    display: block;
    /* #endif */
  }
</style>
