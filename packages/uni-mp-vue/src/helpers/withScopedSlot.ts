import { getValueByDataPath } from '@dcloudio/uni-shared'
import type { ComponentInternalInstance } from 'vue'
//@ts-expect-error
import { diff, getCurrentInstance, setCurrentRenderingInstance } from 'vue'

export interface ScopedSlotInvokers {
  [vueId: string]: ScopedSlotInvoker
}

interface ScopedSlotFn {
  (
    args: Data,
    slotName: string,
    rowId: number | string,
    position?: number
  ): Record<string, any>
  path: string
  indexed?: boolean
}

interface ScopedSlotInvoker {
  (slotName: string, args: Data, index?: number | string): void
  slots: {
    [slotName: string]: {
      fn: ScopedSlotFn
    }
  }
}

interface ScopedSlotPositionState {
  map: Map<string, number>
  lastQueuedIndex: number
}

const scopedSlotPositionStates = new WeakMap<
  ComponentInternalInstance,
  Map<string, ScopedSlotPositionState>
>()

export function withScopedSlot(
  fn: ScopedSlotFn,
  {
    name,
    path,
    vueId,
    indexed = false,
  }: {
    name: string
    path: string
    vueId: string
    indexed?: boolean
  }
) {
  const instance = getCurrentInstance() as ComponentInternalInstance
  fn.path = path
  if (__X__) {
    fn.indexed = indexed
  }
  const scopedSlots = ((instance as any).$ssi ||
    (((instance as any).$ssi as ScopedSlotInvokers) = {})) as ScopedSlotInvokers
  const invoker =
    scopedSlots[vueId] ||
    (scopedSlots[vueId] = createScopedSlotInvoker(instance))
  if (!invoker.slots[name]) {
    invoker.slots[name] = {
      fn,
    }
  } else {
    invoker.slots[name].fn = fn
  }
  return getValueByDataPath((instance as any).ctx.$scope.data, path)
}

function createScopedSlotInvoker(instance: ComponentInternalInstance) {
  const invoker: ScopedSlotInvoker = (
    slotName: string,
    args: Data,
    index?: number | string
  ) => {
    const slot = invoker.slots[slotName]
    if (!slot) {
      // slot 可能不存在 https://github.com/dcloudio/uni-app/issues/3346
      return
    }
    const hasIndex = typeof index !== 'undefined'
    index = index || 0
    const nativeSlotName = slotName + (hasIndex ? '-' + index : '')
    const indexed = __X__ && slot.fn.indexed === true
    let rowId = index
    let position: number | undefined
    let state: ScopedSlotPositionState | undefined
    let scopedSlotsData = instance.$scopedSlotsData as
      | ScopedSlotData[]
      | undefined

    if (indexed) {
      rowId = hasIndex ? `k${encodeScopedSlotKey(String(index))}` : 'd'
      state = getScopedSlotPositionState(instance, slot.fn.path)
      scopedSlotsData = (instance.$scopedSlotsData ||
        (instance.$scopedSlotsData = [])) as ScopedSlotData[]
      const oldData = getValueByDataPath(
        (instance as any).ctx.$scope.data,
        slot.fn.path
      )
      const hasPending =
        state.lastQueuedIndex >= 0 &&
        scopedSlotsData[state.lastQueuedIndex]?.path === slot.fn.path
      if (
        (oldData == null || (Array.isArray(oldData) && oldData.length === 0)) &&
        !hasPending
      ) {
        state.map.clear()
      }
      position = state.map.get(rowId as string)
      if (position === undefined) {
        position = state.map.size
      }
    }

    // 确保当前 slot 的上下文，类似 withCtx
    const prevInstance = setCurrentRenderingInstance(instance)
    const data = __X__
      ? slot.fn(args, nativeSlotName, rowId, position)
      : slot.fn(args, slotName + (hasIndex ? '-' + index : ''), index)
    const path = slot.fn.path
    setCurrentRenderingInstance(prevInstance)
    if (
      indexed &&
      state &&
      position !== undefined &&
      !state.map.has(rowId as string)
    ) {
      state.map.set(rowId as string, position)
    }
    scopedSlotsData =
      scopedSlotsData ||
      ((instance.$scopedSlotsData ||
        (instance.$scopedSlotsData = [])) as ScopedSlotData[])
    scopedSlotsData.push({
      path,
      index: indexed ? position! : index,
      data,
    })
    if (indexed && state) {
      state.lastQueuedIndex = scopedSlotsData.length - 1
    }
    instance.$updateScopedSlots()
  }
  invoker.slots = {}
  return invoker
}

interface ScopedSlotData {
  path: string
  index: number | string
  data: Data
}

function getScopedSlotPositionState(
  instance: ComponentInternalInstance,
  path: string
): ScopedSlotPositionState {
  let states = scopedSlotPositionStates.get(instance)
  if (!states) {
    states = new Map()
    scopedSlotPositionStates.set(instance, states)
  }
  let state = states.get(path)
  if (!state) {
    state = { map: new Map(), lastQueuedIndex: -1 }
    states.set(path, state)
  }
  return state
}

function encodeScopedSlotKey(value: string) {
  return value.replace(
    /[^A-Za-z0-9]/g,
    (char) => `_${char.charCodeAt(0).toString(16)}_`
  )
}

const numberRE = /^\d+$/

function isInteger(str: unknown): str is number {
  return numberRE.test(str as string)
}

/**
 * 暂时没啥用，原本计划仅对 scoped slot 数据部分做 diff 更新，现在还是先简单的 forceUpdate，让宿主整体更新吧
 * @param path
 * @param scopedSlotData
 * @param data
 * @returns
 */
export function initScopedSlotDataByPath(
  path: string,
  scopedSlotData: Data,
  data: Data | Data[]
): void {
  const parts = path.split('.')
  const len = parts.length
  const key: string = parts[0]
  if (len === 1) {
    ;(data as Data)[key] = [scopedSlotData]
    return
  }
  const next: string = parts[1]
  let nextData: Data | Data[]
  if (isInteger(next)) {
    // a.0 => {a:[]}
    ;(data as Data)[key] = nextData = []
  } else {
    ;(data as Data)[key] = nextData = {}
  }
  return initScopedSlotDataByPath(
    parts.slice(1).join('.'),
    scopedSlotData,
    nextData
  )
}
