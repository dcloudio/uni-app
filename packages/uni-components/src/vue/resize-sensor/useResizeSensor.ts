import { nextTick, onActivated, onMounted, reactive, ref, watch } from 'vue'
import type { Ref, SetupContext } from 'vue'
import { extend } from '@vue/shared'

export const resizeSensorProps = {
  initial: {
    type: Boolean,
    default: false,
  },
}

type EnsureParentPosition = (rootEl: HTMLElement | null) => void

export function useResizeSensor(
  props: { initial: boolean },
  emit: SetupContext<['resize']>['emit'],
  ensureParentPosition?: EnsureParentPosition
) {
  const rootRef = ref<HTMLElement | null>(null)
  const reset = useResizeSensorReset(rootRef)
  const update = useResizeSensorUpdate(rootRef, emit, reset)
  useResizeSensorLifecycle(rootRef, props, update, reset, ensureParentPosition)
  return { rootRef, update }
}

function useResizeSensorUpdate(
  rootRef: Ref<HTMLElement | null>,
  emit: SetupContext<['resize']>['emit'],
  reset: () => void
) {
  const size = reactive({ width: -1, height: -1 })
  watch(
    () => extend({}, size),
    (value: typeof size) => emit('resize', value)
  )
  return () => {
    const rootEl = rootRef.value
    if (!rootEl) return
    // 使用 getBoundingClientRect 获取精确的浮点数高度，避免 offsetHeight 四舍五入导致累积误差
    const rect = rootEl.getBoundingClientRect()
    size.width = rect.width
    size.height = rect.height
    reset()
  }
}

function useResizeSensorReset(rootRef: Ref<HTMLElement | null>) {
  return () => {
    const { firstElementChild, lastElementChild } = rootRef.value!
    firstElementChild!.scrollLeft = 100000
    firstElementChild!.scrollTop = 100000
    lastElementChild!.scrollLeft = 100000
    lastElementChild!.scrollTop = 100000
  }
}

function useResizeSensorLifecycle(
  rootRef: Ref<HTMLElement | null>,
  props: { initial: boolean },
  update: () => void,
  reset: () => void,
  ensureParentPosition?: EnsureParentPosition
) {
  onActivated(() => {
    ensureParentPosition?.(rootRef.value)
    reset()
  })
  onMounted(() => {
    if (props.initial) {
      nextTick(update)
    }
    ensureParentPosition
      ? ensureParentPosition(rootRef.value)
      : ensureDefaultParentPosition(rootRef.value!)
    if (!('AnimationEvent' in window)) {
      reset()
    }
  })
}

function ensureDefaultParentPosition(rootEl: HTMLElement) {
  if (rootEl.offsetParent !== rootEl.parentElement) {
    rootEl.parentElement!.style.position = 'relative'
  }
}
