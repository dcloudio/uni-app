<template>
  <view ref="rootRef" class="uni-movable-view" @touchstart="onTouchStart" @touchmove="onTouchMove"
    @touchend="onTouchEnd" @touchcancel="onTouchCancel" <!-- #ifdef WEB -->
    :style="{ touchAction: touchAction }"
    @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="onPointerCancel"
    @lostpointercapture="onPointerCancel" @dragstart.prevent
    <!-- #endif -->
    >
    <slot></slot>
  </view>
</template>

<script setup lang="ts">
  import { MovableController, MovableOptions } from '../controller.ts'
  import { toPixels } from '../physics.ts'
  import { MOVABLE_AREA_KEY, MovableAreaContext, MovableChild, MovableElement } from '../common.ts'
  import { UniMovableChangeEvent, UniMovableScaleEvent, UniMovableViewElement } from './global.ts'

  defineOptions({
    name: 'movable-view',
    rootElement: {
      name: 'uni-movable-view-element',
      class: UniMovableViewElement,
    },
  })

  const props = withDefaults(defineProps<{
    direction ?: string,
    inertia ?: boolean,
    outOfBounds ?: boolean,
    x ?: number | string,
    y ?: number | string,
    damping ?: number,
    friction ?: number,
    disabled ?: boolean,
    scale ?: boolean,
    scaleMin ?: number,
    scaleMax ?: number,
    scaleValue ?: number,
    animation ?: boolean
  }>(), {
    direction: 'none', inertia: false, outOfBounds: false, x: 0, y: 0,
    damping: 20, friction: 2, disabled: false, scale: false,
    scaleMin: 0.1, scaleMax: 10, scaleValue: 1, animation: true
  })
  const emit = defineEmits<{
    change : [event: UniMovableChangeEvent],
    scale : [event: UniMovableScaleEvent]
  }>()
  const rootRef = ref<MovableElement | null>(null)
  const area = inject<MovableAreaContext | null>(MOVABLE_AREA_KEY, null)
  let touchId = -1
  let initialised = false
  // #ifdef WEB
  let observer : ResizeObserver | null = null
  let pointerId = -1
  const touchAction = computed(() : string => {
    if (props.disabled) return 'auto'
    if (props.scale || props.direction == 'all') return 'none'
    if (props.direction == 'horizontal') return 'pan-y'
    if (props.direction == 'vertical') return 'pan-x'
    return 'auto'
  })
  // #endif
  // #ifndef WEB
  let observer : UniResizeObserver | null = null
  // #endif

  function getOptions() : MovableOptions {
    return {
      direction: props.direction, inertia: props.inertia, outOfBounds: props.outOfBounds,
      damping: props.damping, friction: props.friction, disabled: props.disabled,
      scale: props.scale, scaleMin: props.scaleMin, scaleMax: props.scaleMax, animation: props.animation
    } as MovableOptions
  }

  function render(x : number, y : number, scale : number, source : string, moved : boolean, scaled : boolean) {
    const element = rootRef.value
    if (element == null) return
    // 对齐 Web 的中心缩放：事件坐标是缩放后可见区域左上角，transform 需补偿中心偏移。
    const translateX = x + controller.width * (scale - 1) / 2
    const translateY = y + controller.height * (scale - 1) / 2
    element.style.setProperty('transform', `translateX(${translateX}px) translateY(${translateY}px) scale(${scale})`)
    if (moved) emit('change', new UniMovableChangeEvent(x, y, source))
    if (scaled) emit('scale', new UniMovableScaleEvent(x, y, scale))
  }

  const controller = new MovableController(getOptions(), render)

  function resize() {
    const element = rootRef.value
    if (element == null || area == null || controller.destroyed) return
    const size = area.size()
    if (size.width <= 0 || size.height <= 0 || element.offsetWidth <= 0 || element.offsetHeight <= 0) return
    controller.resize(size.width, size.height, element.offsetWidth, element.offsetHeight)
    if (!initialised) {
      initialised = true
      const ratio = uni.rpx2px(100) / 100
      // 首次布局仅渲染，不派发用户交互事件。
      const scale = controller.adjustScale(props.scaleValue)
      controller.apply(controller.limitX(toPixels(props.x, ratio), scale), controller.limitY(toPixels(props.y, ratio), scale), scale, '', false)
    }
  }

  function beginScale() : boolean {
    touchId = -1
    return controller.beginScale()
  }

  const child : MovableChild = {
    element: () : MovableElement | null => rootRef.value,
    resize,
    beginScale,
    setScale: (ratio : number) => { controller.setScale(ratio) },
    endScale: () => { controller.endScale() }
  }

  // #ifdef WEB
  function onTouchStart(event : TouchEvent) {
    // #endif
    // #ifndef WEB
    function onTouchStart(event : UniTouchEvent) {
      // #endif
      if (event.touches.length != 1) {
        controller.end(Date.now(), true)
        touchId = -1
        return
      }
      const touch = event.touches[0]
      if (controller.begin(touch.clientX, touch.clientY, Date.now())) touchId = touch.identifier
    }

    // #ifdef WEB
    function onTouchMove(event : TouchEvent) {
      // #endif
      // #ifndef WEB
      function onTouchMove(event : UniTouchEvent) {
        // #endif
        if (controller.scaling || event.touches.length != 1) return
        for (let i = 0; i < event.touches.length; i++) {
          const touch = event.touches[i]
          if (touch.identifier == touchId && controller.drag(touch.clientX, touch.clientY, Date.now())) {
            event.preventDefault()
            event.stopPropagation()
          }
        }
      }

      // #ifdef WEB
      function onTouchEnd(event : TouchEvent) {
        // #endif
        // #ifndef WEB
        function onTouchEnd(event : UniTouchEvent) {
          // #endif
          for (let i = 0; i < event.changedTouches.length; i++) {
            const touch = event.changedTouches[i]
            if (touch.identifier == touchId) {
              // 松手前提交最后坐标，避免快速手势最后一帧尚未执行导致丢失位移。
              controller.drag(touch.clientX, touch.clientY, Date.now())
              controller.end(Date.now())
              touchId = -1
              return
            }
          }
        }

        function onTouchCancel() {
          controller.end(Date.now(), true)
          touchId = -1
        }

        // #ifdef WEB
        function releasePointer() {
          const id = pointerId
          pointerId = -1
          window.removeEventListener('blur', onPointerCancel)
          const element = rootRef.value
          if (id >= 0 && element?.hasPointerCapture(id)) element.releasePointerCapture(id)
        }

        function onPointerDown(event : PointerEvent) {
          if (event.pointerType != 'mouse' || event.button != 0 || pointerId >= 0) return
          if (!controller.begin(event.clientX, event.clientY, Date.now())) return
          pointerId = event.pointerId
          rootRef.value!.setPointerCapture(pointerId)
          window.addEventListener('blur', onPointerCancel)
          event.preventDefault()
          event.stopPropagation()
        }

        function onPointerMove(event : PointerEvent) {
          if (event.pointerId != pointerId) return
          if (controller.drag(event.clientX, event.clientY, Date.now())) {
            event.preventDefault()
            event.stopPropagation()
          }
        }

        function onPointerUp(event : PointerEvent) {
          if (event.pointerId != pointerId) return
          controller.drag(event.clientX, event.clientY, Date.now())
          releasePointer()
          controller.end(Date.now())
          event.stopPropagation()
        }

        function onPointerCancel() {
          // 主动释放捕获也会触发 lostpointercapture，不能把正常松手再当成取消。
          if (pointerId < 0) return
          releasePointer()
          controller.end(Date.now(), true)
        }
        // #endif

        function updateOptions() {
          controller.options = getOptions()
          onTouchCancel()
          // #ifdef WEB
          onPointerCancel()
          // #endif
          controller.endScale()
          controller.moveTo(controller.targetX, controller.targetY, controller.adjustScale(controller.targetScale), '', false)
        }

        watch(() : string => props.direction, () => { updateOptions() })
        watch(() : boolean => props.disabled, () => { updateOptions() })
        watch(() : boolean => props.inertia, () => { controller.options = getOptions() })
        watch(() : boolean => props.outOfBounds, () => { updateOptions() })
        watch(() : boolean => props.animation, () => { updateOptions() })
        watch(() : number => props.damping, () => { controller.options = getOptions() })
        watch(() : number => props.friction, () => { controller.options = getOptions() })
        watch(() : boolean => props.scale, () => { updateOptions() })
        watch(() : number => props.scaleMin, () => { updateOptions() })
        watch(() : number => props.scaleMax, () => { updateOptions() })
        watch(() : (number | string)[] => [props.x, props.y, props.scaleValue], (values : (number | string)[], previous : (number | string)[]) => {
          if (!initialised) return
          // 同一轮可能同时改变 animation、缩放范围与坐标，不能依赖各 watcher 的执行顺序。
          controller.options = getOptions()
          const ratio = uni.rpx2px(100) / 100
          const x = controller.canX() && values[0] != previous[0] ? toPixels(props.x, ratio) : controller.targetX
          const y = controller.canY() && values[1] != previous[1] ? toPixels(props.y, ratio) : controller.targetY
          const scale = props.scale && values[2] != previous[2] ? props.scaleValue : controller.targetScale
          controller.moveTo(x, y, scale)
        })

        onMounted(() => {
          if (area == null) {
            console.warn('movable-view 必须在 movable-area 中使用')
            return
          }
          // 子组件 mounted 早于父组件，等待父区域完成第一次尺寸读取。
          nextTick(() => { if (!controller.destroyed) area.register(child) })
          // #ifdef WEB
          observer = new ResizeObserver(() => { resize() })
          // #endif
          // #ifndef WEB
          observer = new UniResizeObserver((_entries : UniResizeObserverEntry[]) => { resize() })
          // #endif
          observer!.observe(rootRef.value!)
        })

        onBeforeUnmount(() => {
          // #ifdef WEB
          releasePointer()
          // #endif
          observer?.disconnect()
          observer = null
          controller.destroy()
          area?.unregister(child)
        })
</script>

<style>
  .uni-movable-view {
    position: absolute;
    top: 0px;
    left: 0px;
    width: 10px;
    height: 10px;
    overflow: visible;
    transform-origin: center;
    /* #ifdef WEB */
    display: block;
    cursor: grab;
    user-select: none;
    /* #endif */
  }
</style>
