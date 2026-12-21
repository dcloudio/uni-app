import {
  type ComponentInternalInstance,
  type ComponentPublicInstance,
  type ConcreteComponent,
  type EffectScope,
  type VNode,
  computed,
  effectScope,
  nextTick,
  onScopeDispose,
  watch,
} from 'vue'
import { ShapeFlags } from '@vue/shared'
import { type RouteLocationNormalizedLoaded, useRoute } from 'vue-router'
import {
  type CreateScrollListenerOptions,
  type ScrollReachBottomState,
  createScrollListener,
  getPageInstanceByChild,
  initPageInternalInstance,
  initPageVm,
  invokeHook,
  isDialogPageInstance,
} from '@dcloudio/uni-core'
import {
  ON_PAGE_SCROLL,
  ON_REACH_BOTTOM,
  ON_REACH_BOTTOM_DISTANCE,
  ON_UNLOAD,
} from '@dcloudio/uni-shared'
import { usePageMeta } from './provide'
//#if _X_VAPOR_
import { usePageRoute } from './provide'
//#endif
import {
  type NavigateType,
  handleBeforeEntryPageRoutes,
} from '../../service/api/route/utils'
import { updateCurPageCssVar } from '../../helpers/cssVar'
import { getStateId } from '../../helpers/dom'
import { getScopeId } from './utils'
//#if _X_VAPOR_
import { getPageBody } from '../../helpers/pageBody'
//#endif
//#if _X_ && !_NODE_JS_
import { clearDialogPages } from '../../x/service/api/route/utils'
//#endif
//#if _X_
import { initXPage } from '../../x/framework/setup/page'
//#endif

const SEP = '$$'

export const currentPagesMap = new Map<string, ComponentPublicInstance>()

export function getPage$BasePage(
  page: ComponentPublicInstance
): Page.PageInstance['$page'] {
  return __X__ ? page.$basePage : (page.$page as Page.PageInstance['$page'])
}

export const entryPageState = {
  handledBeforeEntryPageRoutes: false,
}
// 首页就绪后按原有 API 分组顺序执行；导航实现由实际调用的 API 提供，避免初始化保留全部导航依赖。
// 回调只调用 API 的内部实现，不重复执行参数校验和拦截器。
export const navigateToPagesBeforeEntryPages: (() => void)[] = []
export const switchTabPagesBeforeEntryPages: (() => void)[] = []
export const redirectToPagesBeforeEntryPages: (() => void)[] = []
export const reLaunchPagesBeforeEntryPages: (() => void)[] = []

function pruneCurrentPages() {
  currentPagesMap.forEach((page, id) => {
    if ((page as unknown as ComponentPublicInstance).$.isUnmounted) {
      currentPagesMap.delete(id)
    }
  })
}

export function getCurrentPagesMap() {
  return currentPagesMap
}

const pageUnloadCallbacks = new Set<(pageId: number) => void>()

export function onPageUnload(callback: (pageId: number) => void) {
  pageUnloadCallbacks.add(callback)
  return () => pageUnloadCallbacks.delete(callback)
}

export function getCurrentPages() {
  const curPages = getCurrentBasePages()
  if (__X__) {
    return curPages.map((page) => page.$page)
  }
  return curPages
}

export function getCurrentBasePages() {
  const curPages: ComponentPublicInstance[] = []
  const pages = currentPagesMap.values()
  for (const page of pages) {
    if (page.$.__isTabBar) {
      if (page.$.__isActive) {
        curPages.push(page)
      }
    } else {
      curPages.push(page)
    }
  }
  return curPages
}

function removeRouteCache(routeKey: string) {
  const cacheEntry = pageCacheMap.get(routeKey)
  if (cacheEntry) {
    pageCacheMap.delete(routeKey)
    /**
     * 此逻辑为处理首页->非首页->back回首页后首页reLaunch不触发当前首页的onUnmount问题
     * 但是相关的问题并没有彻底解决，比如activated、deactivated触发不符合预期的问题，后续需要继续跟进
     */
    routeCache.pruneCacheEntry!(cacheEntry)
  }
}

export function removePage(routeKey: string, removeRouteCaches = true) {
  const pageVm = currentPagesMap.get(routeKey) as
    | ComponentPublicInstance
    | undefined
  if (!pageVm) {
    return
  }
  const pageId = getPage$BasePage(pageVm).id
  if (__X__ && !__NODE_JS__) {
    clearDialogPages(pageVm.$page as UniPage)
  }
  pageVm.$.__isUnload = true
  invokeHook(pageVm, ON_UNLOAD)
  pageUnloadCallbacks.forEach((callback) => callback(pageId))
  currentPagesMap.delete(routeKey)
  removeRouteCaches && removeRouteCache(routeKey)
  if (__X__ && !__NODE_JS__) {
    ;(pageVm.$page as UniPage).vm = null
  }
}

let id = /*#__PURE__*/ getStateId()

export function createPageState(type: NavigateType, __id__?: number) {
  return {
    __id__: __id__ || ++id,
    __type__: type,
  }
}

//#if _X_
// 弹页使用独立的负数 ID，避免与普通页面及浏览器历史中的正数 ID 冲突。
// 从安全整数下界递增，保持后创建的弹页 ID 更大，并避开窗口的 -1、-2、-3。
let dialogPageId = Number.MIN_SAFE_INTEGER

export function createDialogPageId() {
  return ++dialogPageId
}
//#endif

export function initPublicPage(route: RouteLocationNormalizedLoaded) {
  const meta = usePageMeta()

  if (!__UNI_FEATURE_PAGES__) {
    return initPageInternalInstance('navigateTo', __uniRoutes[0].path, {}, meta)
  }
  let fullPath = route.fullPath
  if (
    route.meta.isEntry &&
    fullPath.indexOf(route.meta.route as string) === -1
  ) {
    fullPath = '/' + route.meta.route + fullPath.replace('/', '')
  }
  return initPageInternalInstance('navigateTo', fullPath, {}, meta)
}

export function initPage(vm: ComponentPublicInstance) {
  let route: RouteLocationNormalizedLoaded
  //#if _X_VAPOR_
  // 单页面已裁剪 Router，页面初始化复用框架的单页路由取参逻辑。
  route = usePageRoute() as RouteLocationNormalizedLoaded
  //#endif
  //#if !_X_VAPOR_
  route = vm.$route
  //#endif
  const page = initPublicPage(route)
  //#if _X_VAPOR_
  const routeMeta = route.meta
  Object.defineProperty(page, 'eventChannel', {
    configurable: true,
    enumerable: true,
    get: () => routeMeta.eventChannel,
    set: (eventChannel) => (routeMeta.eventChannel = eventChannel),
  })
  //#endif
  initPageVm(vm, page)
  if (__X__) {
    initXPage(vm, route, page)
  } else {
    currentPagesMap.set(normalizeRouteKey(page.path, page.id), vm)
    if (currentPagesMap.size === 1) {
      // 通过异步保证首页生命周期触发
      setTimeout(() => {
        handleBeforeEntryPageRoutes()
      }, 0)
    }
  }
}

export function normalizeRouteKey(path: string, id: number) {
  return path + SEP + id
}

export function useKeepAliveRoute() {
  const route = useRoute()
  const routeKey = computed(() =>
    normalizeRouteKey('/' + route.meta.route, getStateId())
  )
  const isTabBar = computed(() => route.meta.isTabBar)
  return {
    routeKey,
    isTabBar,
    routeCache,
  }
}

function resetShapeFlag(vnode: VNode) {
  vnode.shapeFlag &= ~ShapeFlags.COMPONENT_SHOULD_KEEP_ALIVE
  vnode.shapeFlag &= ~ShapeFlags.COMPONENT_KEPT_ALIVE
}

// https://github.com/vuejs/rfcs/pull/284
// https://github.com/vuejs/vue-next/pull/3414

type CacheKey = string | number | ConcreteComponent
interface KeepAliveCacheEntry {
  props?: Record<string, any> | null
  attrs?: Record<string, any>
}
interface KeepAliveCache {
  get(key: CacheKey): KeepAliveCacheEntry | void
  set(key: CacheKey, value: KeepAliveCacheEntry): void
  delete(key: CacheKey): void
  forEach(
    fn: (
      value: KeepAliveCacheEntry,
      key: CacheKey,
      map: Map<CacheKey, KeepAliveCacheEntry>
    ) => void,
    thisArg?: any
  ): void
  pruneCacheEntry?: (cached: KeepAliveCacheEntry) => void
}
const pageCacheMap = new Map<CacheKey, KeepAliveCacheEntry>()
const routeCache: KeepAliveCache = {
  get(key) {
    return pageCacheMap.get(key)
  },
  set(key, value) {
    pruneRouteCache(key as string)
    pageCacheMap.set(key, value)
  },
  delete(key) {
    const vnode = pageCacheMap.get(key)
    if (!vnode) {
      return
    }
    pageCacheMap.delete(key)
  },
  forEach(fn) {
    pageCacheMap.forEach(fn)
  },
}

function isTabBarCacheEntry(cacheEntry: KeepAliveCacheEntry): boolean {
  return (cacheEntry.attrs || cacheEntry.props)?.type === 'tabBar'
}

function pruneRouteCache(key: string) {
  const pageId = parseInt(key.split(SEP)[1])
  if (!pageId) {
    return
  }
  routeCache.forEach((cacheEntry, key) => {
    const cPageId = parseInt((key as string).split(SEP)[1])
    if (cPageId && cPageId > pageId) {
      if (__UNI_FEATURE_TABBAR__ && isTabBarCacheEntry(cacheEntry)) {
        // tabBar keep alive
        return
      }
      routeCache.delete(key)
      routeCache.pruneCacheEntry!(cacheEntry)
      nextTick(() => pruneCurrentPages())
    }
  })
}

function updateCurPageAttrs(pageMeta: UniApp.PageRouteMeta) {
  if (__X__) {
    const uvueDirKey = 'uvue-dir-' + __uniConfig.uvue!['flex-direction']
    document.body.setAttribute('uvue', '')
    document.body.setAttribute(uvueDirKey, '')
  } else {
    const nvueDirKey = 'nvue-dir-' + __uniConfig.nvue!['flex-direction']
    if (pageMeta.isNVue) {
      document.body.setAttribute('nvue', '')
      document.body.setAttribute(nvueDirKey, '')
    } else {
      document.body.removeAttribute('nvue')
      document.body.removeAttribute(nvueDirKey)
    }
  }
}

export function onPageShow(
  instance: ComponentInternalInstance,
  pageMeta: UniApp.PageRouteMeta
) {
  const isDialogPage =
    __X__ && isDialogPageInstance(getPageInstanceByChild(instance))
  updateCurPageBodyScopeId(instance)
  if (!(__X__ && __VAPOR__)) {
    updateBodyScopeId(instance)
  }
  updateCurPageAttrs(pageMeta)
  if (!isDialogPage) {
    updateCurPageCssVar(pageMeta)
  }
  if ((__X__ && __VAPOR__) || !isDialogPage) {
    initPageScrollListener(instance, pageMeta)
  }
}

export function onPageReady(instance: ComponentInternalInstance) {
  if (!updateCurPageBodyScopeId(instance) && __DEV__) {
    console.warn('uni-page-body not found')
  }
}

function updateCurPageBodyScopeId(instance: ComponentInternalInstance) {
  const pageRoot = getPageInstanceByChild(instance)?.proxy
    ?.$el as Element | null
  const pageBodyEl =
    __X__ && __VAPOR__
      ? getPageBody(instance)
      : pageRoot?.querySelector('uni-page-body')
  if (!pageBodyEl) {
    return false
  }

  const type = instance.type as { styleIsolation?: string }
  if (__X__ && type.styleIsolation !== 'isolated') {
    const appScopeId = getScopeId(instance.root)
    appScopeId && pageBodyEl.setAttribute(appScopeId, '')
  }

  const pageScopeId = getScopeId(instance)
  pageScopeId && pageBodyEl.setAttribute(pageScopeId, '')
  return true
}

let curScopeId: string
function updateBodyScopeId(instance: ComponentInternalInstance) {
  const scopeId = getScopeId(instance)
  const { body } = document
  curScopeId && body.removeAttribute(curScopeId!)
  scopeId && body.setAttribute(scopeId, '')
  curScopeId = scopeId!
}

let documentScrollScope: EffectScope | undefined

//#if _X_VAPOR_
const pageScrollCleanups = new WeakMap<ComponentInternalInstance, () => void>()
const pageReachBottomStates = new WeakMap<HTMLElement, ScrollReachBottomState>()

export function disposeVaporPageScrollListener(
  instance: ComponentInternalInstance
) {
  pageScrollCleanups.get(instance)?.()
}

function initVaporPageScrollListener(
  instance: ComponentInternalInstance & {
    pageHookChangeHandler?: (name: string) => void
  },
  pageMeta: UniApp.PageRouteMeta
) {
  const previousCleanup = pageScrollCleanups.get(instance)
  previousCleanup?.()
  let disposed = false
  let removeListeners: (() => void) | undefined
  const cleanup = () => {
    if (disposed) {
      return
    }
    disposed = true
    removeListeners?.()
  }
  pageScrollCleanups.set(instance, cleanup)
  if (!previousCleanup) {
    instance.scope.run(() =>
      onScopeDispose(() => {
        disposeVaporPageScrollListener(instance)
        pageScrollCleanups.delete(instance)
      })
    )
  }

  // 首次 onPageShow 在正文挂载前执行，等待本页 ref 和布局完成。
  nextTick(() => {
    if (disposed || instance.isUnmounted) {
      return
    }
    const pageBody = getPageBody(instance)
    if (!pageBody?.isConnected) {
      return
    }
    const navigationBarTransparent =
      pageMeta.navigationBar.type === 'transparent'
    const pageId = getPage$BasePage(instance.proxy!).id
    const opts: CreateScrollListenerOptions = { scrollElement: pageBody }
    let listener: ReturnType<typeof createScrollListener> | undefined
    const stop = () => {
      if (listener) {
        pageBody.removeEventListener('scroll', listener)
        listener.dispose()
        listener = undefined
      }
    }
    const update = (name?: string) => {
      if (name && name !== ON_PAGE_SCROLL && name !== ON_REACH_BOTTOM) return
      const hasScroll = !!instance.onPageScroll?.length
      opts.onPageScroll =
        hasScroll || navigationBarTransparent
          ? createOnPageScroll(pageId, hasScroll, navigationBarTransparent)
          : undefined
      if (instance.onReachBottom?.length) {
        // 缓存页恢复滚动位置时，沿用同一正文的触底状态。
        let state = pageReachBottomStates.get(pageBody)
        if (!state) {
          state = { hasReachBottom: false, lastScrollHeight: 0 }
          pageReachBottomStates.set(pageBody, state)
        }
        opts.reachBottomState = state
        opts.onReachBottom = () =>
          UniViewJSBridge.publishHandler(ON_REACH_BOTTOM, {}, pageId)
      } else {
        pageReachBottomStates.delete(pageBody)
        opts.reachBottomState = undefined
        opts.onReachBottom = undefined
      }
      if (!opts.onPageScroll && !opts.onReachBottom) {
        stop()
      } else if (listener) {
        listener.updateHooks!(opts)
      } else {
        listener = createScrollListener(opts)
        pageBody.addEventListener('scroll', listener)
      }
    }
    // 禁滚和阈值变化仍同步重建监听，按当前位置校正触底状态。
    removeListeners = watch(
      [() => pageMeta.disableScroll, () => pageMeta.onReachBottomDistance],
      ([disableScroll, distance], _, onCleanup) => {
        if (disableScroll) return
        opts.onReachBottomDistance = distance || ON_REACH_BOTTOM_DISTANCE
        instance.pageHookChangeHandler = update
        update()
        onCleanup(() => {
          instance.pageHookChangeHandler = undefined
          stop()
        })
      },
      { immediate: true, flush: 'sync' }
    )
  })
}
//#endif

export function initPageScrollListener(
  instance: ComponentInternalInstance,
  pageMeta: UniApp.PageRouteMeta
) {
  //#if _X_VAPOR_
  if (__VAPOR__) {
    return initVaporPageScrollListener(instance, pageMeta)
  }
  //#endif
  // 非蒸汽模式下各页共用 document，切页时清理上一页的监听和待派发回调。
  documentScrollScope?.stop()

  const { onPageScroll, onReachBottom } = instance
  const navigationBarTransparent = pageMeta.navigationBar.type === 'transparent'
  if (
    !onPageScroll?.length &&
    !onReachBottom?.length &&
    !navigationBarTransparent
  ) {
    return
  }
  const opts: CreateScrollListenerOptions = {}
  const pageId = getPage$BasePage(instance.proxy!).id
  if (onPageScroll || navigationBarTransparent) {
    opts.onPageScroll = createOnPageScroll(
      pageId,
      onPageScroll,
      navigationBarTransparent
    )
  }
  const scope = instance.scope.run(() => effectScope())
  if (!scope) {
    return
  }
  documentScrollScope = scope
  scope.run(() => {
    onScopeDispose(() => {
      documentScrollScope = undefined
    })
    watch(
      [() => pageMeta.disableScroll, () => pageMeta.onReachBottomDistance],
      ([disableScroll, onReachBottomDistance], _, onCleanup) => {
        // 禁止页面滚动时忽略浏览器仍可能派发的回弹滚动事件。
        if (disableScroll) {
          return
        }

        let active = true
        if (onReachBottom?.length) {
          opts.onReachBottomDistance =
            onReachBottomDistance || ON_REACH_BOTTOM_DISTANCE
          opts.onReachBottom = () => {
            if (active) {
              UniViewJSBridge.publishHandler(ON_REACH_BOTTOM, {}, pageId)
            }
          }
        }
        const listener = createScrollListener(opts)
        // 等待切页的初始滚动位置恢复，再开始监听。
        const frame = requestAnimationFrame(() => {
          document.addEventListener('scroll', listener)
        })
        onCleanup(() => {
          active = false
          cancelAnimationFrame(frame)
          document.removeEventListener('scroll', listener)
          listener.dispose()
        })
      },
      { immediate: true, flush: 'sync' }
    )
  })
}

function createOnPageScroll(
  pageId: number,
  onPageScroll: unknown,
  navigationBarTransparent: boolean
) {
  return (scrollTop: number) => {
    if (onPageScroll) {
      UniViewJSBridge.publishHandler(ON_PAGE_SCROLL, { scrollTop }, pageId)
    }
    if (navigationBarTransparent) {
      UniViewJSBridge.emit(pageId + '.' + ON_PAGE_SCROLL, {
        scrollTop,
      })
    }
  }
}
