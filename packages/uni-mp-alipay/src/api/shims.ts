import { isFunction } from '@vue/shared'

import { initGetProvider } from '@dcloudio/uni-mp-core'

import { $off, $on } from '@dcloudio/uni-api/src/service/base/eventBus'

//#if _X_
export {
  offAppRoute,
  offBeforeAppRoute,
  onAppRoute,
  onBeforeAppRoute,
  rewriteRoute,
} from '../x/api/appRoute'
//#endif

type OnKeyboardHeightChangeCallback = (result: { height: number }) => void

let onKeyboardHeightChangeCallback: undefined | OnKeyboardHeightChangeCallback

export const getProvider = initGetProvider({
  oauth: ['alipay'],
  share: ['alipay'],
  payment: ['alipay'],
  push: ['alipay'],
})

export function setStorageSync(key: string, data: any) {
  return my.setStorageSync({
    key,
    data,
  })
}

export function getStorageSync(key: string) {
  const result = my.getStorageSync({
    key,
  })
  // 支付宝平台会返回一个 success 值，但是目前测试的结果这个始终是 true。当没有存储数据的时候，其它平台会返回空字符串。
  return result.data !== null ? result.data : ''
}

export function removeStorageSync(key: string) {
  return my.removeStorageSync({
    key,
  })
}

export function startGyroscope(args: UniApp.StartGyroscopeOptions) {
  args.success &&
    args.success({
      errMsg: 'startGyroscope:ok',
    })
  args.complete &&
    args.complete({
      errMsg: 'startGyroscope:ok',
    })
}

function createExecCallback(execCallback: Function) {
  return function wrapperExecCallback(this: any, res: any) {
    this.actions.forEach((action: any, index: number) => {
      ;(action._$callbacks || []).forEach((callback: Function) => {
        callback(res[index])
      })
    })
    if (isFunction(execCallback)) {
      execCallback(res)
    }
  }
}

function addCallback(this: any, callback: Function) {
  if (isFunction(callback)) {
    const action = this.actions[this.actions.length - 1]
    if (action) {
      ;(action._$callbacks || (action._$callbacks = [])).push(callback)
    }
  }
}

export function createSelectorQuery() {
  const query = my.createSelectorQuery()

  const oldExec = query.exec
  const oldScrollOffset = query.scrollOffset
  const oldBoundingClientRect = query.boundingClientRect
  query.exec = function exec(callback: Function) {
    return oldExec.call(this, createExecCallback(callback).bind(this))
  }
  query.scrollOffset = function scrollOffset(callback?: Function) {
    const ret = oldScrollOffset.call(this)
    addCallback.call(this, callback as Function)
    return ret
  }
  query.boundingClientRect = function boundingClientRect(callback?: Function) {
    const ret = oldBoundingClientRect.call(this)
    addCallback.call(this, callback as Function)
    return ret
  }

  if (!(query as any).fields) {
    ;(query as any).fields = function (
      { rect, size, scrollOffset }: UniApp.NodeField,
      callback: Function
    ) {
      if (rect || size) {
        this.boundingClientRect()
      }
      if (scrollOffset) {
        this.scrollOffset()
      }
      addCallback.call(this, callback)
      return this
    }
  }

  if (!(query as any).in) {
    ;(query as any).in = function () {
      return this
    }
  } else {
    const oldIn = (query as any).in
    ;(query as any).in = function (component: any) {
      // 支付宝原生 in 只支持自定义组件实例，不支持页面实例
      if (component?.$mpType === 'page') {
        return this
      }
      return oldIn.call(this, component)
    }
  }
  return query
}

export function createIntersectionObserver(
  component: any,
  options: UniApp.CreateIntersectionObserverOptions
) {
  if (options && options.observeAll) {
    ;(options as any).selectAll = options.observeAll
    delete options.observeAll
  }
  return (my as any).createIntersectionObserver(options)
}

export function onKeyboardHeightChange(
  callback: OnKeyboardHeightChangeCallback
) {
  // 与微信小程序一致仅保留最后一次监听
  if (onKeyboardHeightChangeCallback) {
    $off('uni:keyboardHeightChange', onKeyboardHeightChangeCallback)
  }
  onKeyboardHeightChangeCallback = callback
  $on('uni:keyboardHeightChange', onKeyboardHeightChangeCallback)
}

export function offKeyboardHeightChange() {
  // 与微信小程序一致移除最后一次监听
  $off('uni:keyboardHeightChange', onKeyboardHeightChangeCallback)
  onKeyboardHeightChangeCallback = undefined
}

//#if _X_
type HostThemeChangeCallback = (res: { hostTheme: string }) => void

const THEME_CALLBACK_MAP = new Map<
  number,
  [HostThemeChangeCallback, UniApp.OnThemeChangeCallback]
>()
let CALLBACK_ID = 0

export const onHostThemeChange = (callback: HostThemeChangeCallback) => {
  const onHostThemeChangeCallback: UniApp.OnThemeChangeCallback = (res) => {
    callback({ hostTheme: res.theme })
  }

  const id = ++CALLBACK_ID
  THEME_CALLBACK_MAP.set(id, [callback, onHostThemeChangeCallback])

  if (isFunction((my as any).onThemeChange)) {
    ;(my as any).onThemeChange(onHostThemeChangeCallback)
  }

  return id
}

export const offHostThemeChange = (
  callbackId: number | HostThemeChangeCallback
) => {
  let id: number | undefined

  if (isFunction(callbackId)) {
    THEME_CALLBACK_MAP.forEach(([cb], key) => {
      if (cb === callbackId && id === undefined) {
        id = key
      }
    })
  } else {
    id = callbackId
  }

  if (id !== undefined && THEME_CALLBACK_MAP.has(id)) {
    const [, onHostThemeChangeCallback] = THEME_CALLBACK_MAP.get(id)!
    THEME_CALLBACK_MAP.delete(id)
    if (isFunction((my as any).offThemeChange)) {
      ;(my as any).offThemeChange(onHostThemeChangeCallback)
    }
  }
}
//#endif
