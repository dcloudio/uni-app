import {
  type ComponentInternalInstance,
  type ComponentPublicInstance,
  type ConcreteComponent,
  type VNode,
  computed,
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
  disableScrollListener,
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

const supportsPassive = /*#__PURE__*/ (() => {
  let supportsPassive = false
  try {
    const opts = {} as AddEventListenerOptions
    Object.defineProperty(opts, 'passive', {
      get() {
        /* istanbul ignore next */
        supportsPassive = true
      },
    })
    // https://github.com/facebook/flow/issues/285
    window.addEventListener('test-passive', () => {}, opts)
  } catch (e) {}
  return supportsPassive
})()

const passiveOptions = supportsPassive
  ? {
      passive: false,
    }
  : false

let curScrollListener: (evt: Event) => any

//#if _X_VAPOR_
const pageScrollCleanups = new WeakMap<ComponentInternalInstance, () => void>()
const pageReachBottomStates = new WeakMap<HTMLElement, ScrollReachBottomState>()

export function disposeVaporPageScrollListener(
  instance: ComponentInternalInstance
) {
  pageScrollCleanups.get(instance)?.()
}

function initVaporPageScrollListener(
  instance: ComponentInternalInstance,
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
    const { onPageScroll, onReachBottom } = instance
    const navigationBarTransparent =
      pageMeta.navigationBar.type === 'transparent'
    const opts: CreateScrollListenerOptions = { scrollElement: pageBody }
    const pageId = getPage$BasePage(instance.proxy!).id
    if (onPageScroll?.length || navigationBarTransparent) {
      opts.onPageScroll = createOnPageScroll(
        pageId,
        onPageScroll,
        navigationBarTransparent
      )
    }
    if (onReachBottom?.length) {
      // 缓存页恢复滚动位置会派发 scroll，重绑监听时沿用同一正文的触底状态。
      let reachBottomState = pageReachBottomStates.get(pageBody)
      if (!reachBottomState) {
        reachBottomState = { hasReachBottom: false, lastScrollHeight: 0 }
        pageReachBottomStates.set(pageBody, reachBottomState)
      }
      opts.reachBottomState = reachBottomState
      opts.onReachBottom = () =>
        UniViewJSBridge.publishHandler(ON_REACH_BOTTOM, {}, pageId)
    } else {
      pageReachBottomStates.delete(pageBody)
    }
    let listener: ReturnType<typeof createScrollListener> | undefined
    // 同步重绑以使用修改阈值时的滚动位置校正触底状态。
    const stopWatch = watch(
      [() => pageMeta.disableScroll, () => pageMeta.onReachBottomDistance],
      ([disableScroll, onReachBottomDistance]) => {
        if (listener) {
          pageBody.removeEventListener('scroll', listener)
          listener.dispose()
          listener = undefined
        }
        if (!disableScroll && (opts.onPageScroll || opts.onReachBottom)) {
          opts.onReachBottomDistance =
            onReachBottomDistance || ON_REACH_BOTTOM_DISTANCE
          listener = createScrollListener(opts)
          pageBody.addEventListener('scroll', listener)
        }
      },
      { immediate: true, flush: 'sync' }
    )
    removeListeners = () => {
      stopWatch()
      if (listener) {
        pageBody.removeEventListener('scroll', listener)
        listener.dispose()
      }
    }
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
  document.removeEventListener('touchmove', disableScrollListener)
  if (curScrollListener) {
    document.removeEventListener('scroll', curScrollListener)
  }
  if (pageMeta.disableScroll) {
    return document.addEventListener(
      'touchmove',
      disableScrollListener,
      passiveOptions
    )
  }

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
  if (onReachBottom?.length) {
    opts.onReachBottomDistance =
      pageMeta.onReachBottomDistance || ON_REACH_BOTTOM_DISTANCE
    opts.onReachBottom = () =>
      UniViewJSBridge.publishHandler(ON_REACH_BOTTOM, {}, pageId)
  }
  curScrollListener = createScrollListener(opts)
  // 避免监听太早，直接触发了 scroll
  requestAnimationFrame(() =>
    document.addEventListener('scroll', curScrollListener)
  )

  if (__X__) {
    watch(
      () => pageMeta.onReachBottomDistance,
      (onReachBottomDistance) => {
        if (!onReachBottom) {
          return
        }
        opts.onReachBottomDistance =
          onReachBottomDistance || ON_REACH_BOTTOM_DISTANCE
        document.removeEventListener('scroll', curScrollListener)
        curScrollListener = createScrollListener(opts)
        document.addEventListener('scroll', curScrollListener)
      }
    )
    watch(
      () => pageMeta.disableScroll,
      (disableScroll) => {
        document.removeEventListener('touchmove', disableScrollListener)
        if (disableScroll) {
          return document.addEventListener('touchmove', disableScrollListener)
        }
      }
    )
  }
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
