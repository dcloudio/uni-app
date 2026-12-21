import {
  NOOP,
  extend,
  hasOwn,
  isArray,
  isPlainObject,
  isPromise,
  isString,
} from '@vue/shared'
import {
  type ComponentInternalInstance,
  callWithAsyncErrorHandling,
  getCurrentInstance,
} from 'vue'
import { createEventTarget } from '../dom/utils'
import { RuntimeEventFlags } from '@dcloudio/uni-shared'

type EventValue = Function | Function[]

interface Invoker {
  (evt: MPEvent): unknown
  value: EventValue
  isAlipayPicker?: boolean
  once: boolean
  called: boolean
}

export function vOn(
  value: EventValue | undefined,
  key?: number | string,
  flags: number = 0,
  isAlipayPicker?: boolean
) {
  const instance = getCurrentInstance()! as unknown as {
    $ei: number
    ctx: { $scope: Record<string, any>; $mpPlatform: UniApp.PLATFORM }
  }
  const ctx = instance.ctx
  // 微信小程序，QQ小程序，当 setData diff 的时候，若事件不主动同步过去，会导致事件绑定不更新，（question/137217）
  const extraKey =
    typeof key !== 'undefined' &&
    (ctx.$mpPlatform === 'mp-weixin' ||
      ctx.$mpPlatform === 'mp-qq' ||
      ctx.$mpPlatform === 'mp-xhs') &&
    (isString(key) || typeof key === 'number')
      ? '_' + key
      : ''

  const name = 'e' + instance.$ei++ + extraKey

  const mpInstance = ctx.$scope
  if (!value) {
    // remove
    delete mpInstance[name]
    return name
  }
  const existingInvoker = mpInstance[name] as Invoker
  if (existingInvoker) {
    // patch
    existingInvoker.value = value
  } else {
    // add
    mpInstance[name] = createInvoker(
      value,
      instance as unknown as ComponentInternalInstance,
      (flags & RuntimeEventFlags.Once) !== 0
    )
  }
  if (__X__ && ctx.$mpPlatform === 'mp-alipay') {
    mpInstance[name].isAlipayPicker = isAlipayPicker
  }
  return name
}

export interface MPEvent extends WechatMiniprogram.BaseEvent {
  detail: Record<string, any> & {
    __args__?: unknown[]
  }
  preventDefault: () => void
  stopPropagation: () => void
  stopImmediatePropagation: () => void
  // @internal
  _target?: any
  // @internal
  _currentTarget?: any
}

export interface MPTapEvent extends MPEvent {
  touches: {
    clientX: number
    clientY: number
    force: number
    identifier: number
    pageX: number
    pageY: number
    screenX: number
    screenY: number
  }[]
  x: number
  y: number
  clientX: number
  clientY: number
  pageX: number
  pageY: number
  screenX: number
  screenY: number
}
function createInvoker(
  initialValue: EventValue,
  instance: ComponentInternalInstance | null,
  isOnce: boolean = false
) {
  const invoker: Invoker = (e: MPEvent) => {
    if (invoker.once && invoker.called) {
      return
    }
    invoker.called = true
    if (__X__ && invoker.isAlipayPicker && e.type === 'change') {
      // 支付宝日期选择器返回的年月、年月日以斜杠分隔
      const value = e.detail.value
      if (value && isString(value) && value.includes('/')) {
        e.detail.value = value.replace(/\//g, '-')
      }
    }
    patchMPEvent(e, instance)
    let args: unknown[] = [e]
    if (instance && (instance as any).ctx.$getTriggerEventDetail) {
      if (typeof e.detail === 'number') {
        e.detail = (instance as any).ctx.$getTriggerEventDetail(e.detail)
      }
    }
    if ((e as MPEvent).detail && (e as MPEvent).detail.__args__) {
      args = (e as MPEvent).detail.__args__!
    }
    const eventValue = invoker.value
    const invoke = () =>
      callWithAsyncErrorHandling(
        patchStopImmediatePropagation(e, eventValue),
        instance,
        5 /* ErrorCodes.NATIVE_EVENT_HANDLER */,
        args
      )

    // 冒泡事件触发时，启用延迟策略，避免同一批次的事件执行时机不正确，对性能可能有略微影响 https://github.com/dcloudio/uni-app/issues/3228
    const eventTarget = (e as MPEvent).target
    const eventSync = eventTarget
      ? eventTarget.dataset
        ? String(eventTarget.dataset.eventsync) === 'true'
        : false
      : false
    if (bubbles.includes(e.type) && !eventSync) {
      setTimeout(invoke)
    } else {
      const res = invoke()
      if (e.type === 'input' && (isArray(res) || isPromise(res))) {
        return
      }
      return res
    }
  }
  invoker.once = isOnce
  invoker.called = false
  invoker.value = initialValue
  return invoker
}
// 冒泡事件列表
const bubbles = [
  // touch事件暂不做延迟，否则在 Android 上会影响性能，比如一些拖拽跟手手势等
  // 'touchstart',
  // 'touchmove',
  // 'touchcancel',
  // 'touchend',
  'tap',
  'longpress',
  'longtap',
  'transitionend',
  'animationstart',
  'animationiteration',
  'animationend',
  'touchforcechange',
]

function isMPTapEvent(event: MPEvent): event is MPTapEvent {
  return event.type === 'tap'
}

function normalizeAlipayTapEventPosition(event: MPTapEvent) {
  // 支付宝小程序点击事件没有 touches
  event.x = event.detail.clientX
  event.y = event.detail.clientY
  event.clientX = event.detail.clientX
  event.clientY = event.detail.clientY
  event.pageX = event.detail.pageX
  event.pageY = event.detail.pageY
}

function normalizeXEvent(
  event: MPEvent,
  instance?: ComponentInternalInstance | null,
  originalTarget: WechatMiniprogram.IAnyObject = event.target,
  originalCurrentTarget: WechatMiniprogram.IAnyObject = event.currentTarget
) {
  if (isMPTapEvent(event)) {
    const ctx = (instance as any)?.ctx
    if (ctx?.$mpPlatform === 'mp-alipay') {
      normalizeAlipayTapEventPosition(event)
    } else {
      // 微信 tap 的 detail.x/y 在部分环境下包含页面滚动距离；优先使用触点的窗口坐标 clientX/clientY，缺失时保留原 detail 回退。
      const touch0 = event.touches && event.touches[0]
      event.x = event.clientX = touch0?.clientX ?? event.detail.x
      event.y = event.clientY = touch0?.clientY ?? event.detail.y
      if (touch0) {
        event.pageX = touch0.pageX
        event.pageY = touch0.pageY
        event.screenX = touch0.screenX
        event.screenY = touch0.screenY
      }
    }
  }
  if (originalTarget) {
    const oldTarget = originalTarget
    Object.defineProperty(event, 'target', {
      get() {
        if (!event._target) {
          event._target = createEventTarget(oldTarget, instance || undefined)
        }
        return event._target
      },
    })
  }
  if (originalCurrentTarget) {
    const oldCurrentTarget = originalCurrentTarget
    Object.defineProperty(event, 'currentTarget', {
      get() {
        if (!event._currentTarget) {
          event._currentTarget = createEventTarget(
            oldCurrentTarget,
            instance || undefined
          )
        }
        return event._currentTarget
      },
    })
  }
}

export function patchMPEvent(
  event: MPEvent,
  instance?: ComponentInternalInstance | null
) {
  if (event.type && event.target) {
    const originalTarget = event.target
    const originalCurrentTarget = event.currentTarget
    event.preventDefault = NOOP
    event.stopPropagation = NOOP
    event.stopImmediatePropagation = NOOP
    if (!hasOwn(event, 'detail')) {
      event.detail = {}
    }
    if (hasOwn(event, 'markerId')) {
      event.detail = typeof event.detail === 'object' ? event.detail : {}
      event.detail.markerId = (event as any).markerId
    }

    // mp-baidu，checked=>value
    if (
      isPlainObject(event.detail) &&
      hasOwn(event.detail, 'checked') &&
      !hasOwn(event.detail, 'value')
    ) {
      event.detail.value = event.detail.checked
    }

    if (isPlainObject(event.detail)) {
      event.target = extend({}, event.target, event.detail)
    }

    if (__X__) {
      normalizeXEvent(event, instance, originalTarget, originalCurrentTarget)
    }
  }
}

function patchStopImmediatePropagation(
  e: MPEvent,
  value: EventValue
): EventValue {
  if (isArray(value)) {
    const originalStop = e.stopImmediatePropagation
    e.stopImmediatePropagation = () => {
      originalStop && originalStop.call(e)
      ;(e as any)._stopped = true
    }
    // 模型处理器与用户处理器数组合并后，展开一层再调用。
    return ([] as Function[])
      .concat(...value)
      .map((fn) => (e: Event) => !(e as any)._stopped && fn(e))
  } else {
    return value
  }
}
