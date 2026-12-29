import {
  EventChannel,
  SLOT_DEFAULT_NAME,
  VIRTUAL_HOST_ID,
  invokeArrayFns,
} from '@dcloudio/uni-shared'
import { capitalize, hasOwn, isArray, isFunction } from '@vue/shared'

import {
  type ComponentInternalInstance,
  type ComponentPublicInstance,
  // @ts-expect-error
  destroyUniElements,
  // @ts-expect-error
  devtoolsComponentAdded,
  // @ts-expect-error
  devtoolsComponentRemoved,
  onUnmounted,
  onUpdated,
  // @ts-expect-error
  pruneUniElements,
} from 'vue'
import type { MPComponentInstance } from './component'
import { getTriggerEventDetail } from './util'

declare const my: any

const MP_METHODS = [
  'createSelectorQuery',
  'createIntersectionObserver',
  'selectAllComponents',
  'selectComponent',
]

function createEmitFn(oldEmit: Function, ctx: Record<string, any>) {
  return function emit(
    this: ComponentPublicInstance,
    event: string,
    ...args: any[]
  ) {
    const scope = ctx.$scope as MPComponentInstance
    if (scope && event) {
      const detail: Record<string, any> = { __args__: args }
      // 百度小程序，快手小程序，自定义组件不能绑定动态事件
      if (
        __PLATFORM__ === 'mp-baidu' ||
        __PLATFORM__ === 'mp-kuaishou' ||
        __PLATFORM__ === 'mp-xhs'
      ) {
        detail.__ins__ = scope
      }
      if (__PLATFORM__ === 'mp-jd') {
        // 京东小程序 triggerEvent 只读
        ;(scope._triggerEvent || scope.triggerEvent)(event, detail)
      } else {
        scope.triggerEvent(event, detail)
      }
    }
    if (__PLATFORM__ === 'mp-alipay') {
      const props = scope.props as unknown as Record<string, unknown>
      if (props && props[`on${capitalize(event)}`]) {
        return
      }
    }
    return oldEmit.apply(this, [event, ...args])
  }
}

export interface CreateComponentOptions {
  mpType: 'app' | 'page' | 'component'
  mpInstance: any
  slots?: (string | [string] | null | undefined)[]
  parentComponent?: ComponentInternalInstance
  onBeforeSetup?: Function
}

const textSlot = /*#__PURE__*/ Object.freeze({ returnType: 'string' })

export function initBaseInstance(
  instance: ComponentInternalInstance,
  options: CreateComponentOptions
) {
  const ctx = (instance as any).ctx
  // mp
  ctx.mpType = options.mpType // @deprecated
  ctx.$mpType = options.mpType
  ctx.$mpPlatform = __PLATFORM__
  ctx.$scope = options.mpInstance

  if (__X__) {
    Object.defineProperties(ctx, {
      $page: {
        get() {
          return instance.root.proxy?.$scope
        },
      },
    })
  }

  if (
    __PLATFORM__ === 'mp-weixin' ||
    __PLATFORM__ === 'mp-alipay' ||
    __PLATFORM__ === 'mp-toutiao'
  ) {
    // mergeVirtualHostAttributes
    Object.defineProperties(ctx, {
      // only id
      [VIRTUAL_HOST_ID]: {
        get() {
          const id = this.$scope.data[VIRTUAL_HOST_ID]
          // props in page can be undefined
          return id === undefined ? '' : id
        },
      },
    })
  }

  if (__PLATFORM__ === 'mp-harmony' || __PLATFORM__ === 'quickapp-webview') {
    ctx.$getTriggerEventDetail = getTriggerEventDetail
  }

  // TODO @deprecated
  ctx.$mp = {}
  if (__VUE_OPTIONS_API__) {
    ctx._self = {}
  }

  // slots
  const slots: Record<string, true | typeof textSlot> = (instance.slots = {})
  if (isArray(options.slots) && options.slots.length) {
    options.slots.forEach((slot) => {
      const isText = __X__ && isArray(slot)
      const name = (isText ? slot[0] : slot) as string | null | undefined
      // 与 uS observer 一致，初始化时忽略空转发占位，不改变已有的动态同步机制。
      if (name != null) {
        // 动态名称可能重复，同名插槽仅在全部是文本时标记。
        const value = isText && slots[name] !== true ? textSlot : true
        if (__X__ && name === '__proto__') {
          Object.defineProperty(slots, name, {
            value,
            enumerable: true,
            configurable: true,
            writable: true,
          })
        } else {
          slots[name] = value
        }
      }
    })
    if (slots[SLOT_DEFAULT_NAME]) {
      slots.default = slots[SLOT_DEFAULT_NAME]
    }
  }

  ctx.getOpenerEventChannel = function () {
    // 微信小程序使用自身getOpenerEventChannel
    if (__PLATFORM__ === 'mp-weixin') {
      return options.mpInstance.getOpenerEventChannel()
    }
    if (
      __PLATFORM__ === 'mp-alipay' &&
      my.canIUse('page.getOpenerEventChannel')
    ) {
      // getOpenerEventChannel 是页面实例方法 https://opendocs.alipay.com/mini/framework/page-detail#getOpenerEventChannel
      return options.mpInstance.getOpenerEventChannel()
    }
    if (!this.__eventChannel__) {
      this.__eventChannel__ = new EventChannel()
    }
    return this.__eventChannel__
  }

  ctx.$hasHook = hasHook
  ctx.$callHook = callHook

  // $emit
  instance.emit = createEmitFn(instance.emit, ctx)

  if (__X__) {
    onUpdated(() => {
      pruneUniElements(instance)
    }, instance)
    onUnmounted(() => {
      destroyUniElements(instance)
    }, instance)
  }
}

export function initComponentInstance(
  instance: ComponentInternalInstance,
  options: CreateComponentOptions
) {
  initBaseInstance(instance, options)

  const ctx = (instance as any).ctx
  MP_METHODS.forEach((method) => {
    ctx[method] = function (...args: any[]) {
      const mpInstance = ctx.$scope as MPComponentInstance
      if (mpInstance && mpInstance[method]) {
        return (mpInstance[method] as Function).apply(mpInstance, args)
      }
      if (__PLATFORM__ === 'mp-alipay') {
        return (my as any)[method] && (my as any)[method].apply(my, args)
      }
    }
  })
}

export function initMocks(
  instance: ComponentInternalInstance,
  mpInstance: MPComponentInstance,
  mocks: string[]
) {
  const ctx = (instance as any).ctx
  mocks.forEach((mock) => {
    if (hasOwn(mpInstance, mock)) {
      ;(instance as any)[mock] = ctx[mock] = mpInstance[mock]
    }
  })
}

function hasHook(this: ComponentPublicInstance, name: string) {
  const hooks = (this.$ as any)[name]
  if (hooks && hooks.length) {
    return true
  }
  return false
}

function callHook(this: ComponentPublicInstance, name: string, args?: unknown) {
  if (name === 'mounted') {
    callHook.call(this, 'bm') // beforeMount
    this.$.isMounted = true
    name = 'm'
  }
  if (__PLATFORM__ !== 'mp-weixin') {
    if (
      name === 'onLoad' &&
      args &&
      (args as any).__id__ &&
      isFunction(__GLOBAL__.getEventChannel)
    ) {
      ;(this as any).__eventChannel__ = __GLOBAL__.getEventChannel(
        (args as any).__id__
      )
      delete (args as any).__id__
    }
  }
  // 处理飞书小程序页面切换uni-vue-devtools无法更新数据问题
  if (
    __PLATFORM__ === 'mp-lark' &&
    __VUE_PROD_DEVTOOLS__ &&
    name === 'onShow'
  ) {
    devtoolsComponentRemoved(this.$)
    devtoolsComponentAdded(this.$)
  }
  const hooks = (this.$ as any)[name]
  return hooks && invokeArrayFns(hooks, args)
}
