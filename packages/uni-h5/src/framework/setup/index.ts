import {
  //#if _X_VAPOR_
  EMPTY_OBJ,
  //#endif
  extend,
  invokeArrayFns,
  isFunction,
  isPlainObject,
  //#if _X_VAPOR_
  isPromise,
  //#endif
} from '@vue/shared'
import {
  type ComponentInternalInstance,
  type ComponentPublicInstance,
  type DefineComponent,
  //#if !_X_VAPOR_
  createBlock,
  //#endif
  //#if _X_VAPOR_ && !_X_VAPOR_SSR_
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Web Vapor runtime 已导出该方法
  createComponent,
  //#endif
  getCurrentInstance,
  //#if _X_VAPOR_ && !_NODE_JS_
  // @ts-expect-error Web Vapor 专用编译辅助函数
  initUniPageHooks,
  //#endif
  nextTick,
  onBeforeActivate,
  onBeforeDeactivate,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  //#if !_X_VAPOR_
  openBlock,
  //#endif
  reactive,
  watch,
} from 'vue'
//#if _X_VAPOR_SSR_
import { ssrRenderComponent } from 'vue/server-renderer'
//#endif
import {
  ON_APP_ENTER_BACKGROUND,
  ON_APP_ENTER_FOREGROUND,
  ON_HIDE,
  ON_RESIZE,
  ON_SHOW,
  ON_THEME_CHANGE,
  ON_WEB_INVOKE_APP_SERVICE,
  WEB_INVOKE_APPSERVICE,
  debounce,
  decodedQuery,
  parseQuery,
  stringifyQuery,
} from '@dcloudio/uni-shared'
import { injectAppHooks } from '@dcloudio/uni-api'
import {
  //#if _X_
  dialogPageTriggerParentHide,
  //#endif
  getCurrentPage,
  invokeHook,
  invokeLastDialogPageHookByUniPage,
  subscribeViewMethod,
  unsubscribeViewMethod,
} from '@dcloudio/uni-core'
//#if _X_VAPOR_
import LayoutComponent from '../components/layout/index-vapor'
//#else
import { LayoutComponent } from '../..'
//#endif
import { initApp } from './app'
import {
  //#if _X_VAPOR_
  disposeVaporPageScrollListener,
  //#endif
  getPage$BasePage,
  initPage,
  initPageScrollListener,
  onPageReady,
  onPageShow,
} from './page'
import { usePageMeta, usePageRoute } from './provide'
import { getEnterOptions, initLaunchOptions } from './utils'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { useRouter } from 'vue-router'
import { handleBeforeEntryPageRoutes } from '../../service/api/route/utils'
import { updateCurPageCssVar } from '../../helpers/cssVar'
//#if _X_
import {
  dispatchWebAppRoute,
  registerWebAppRouteLaunchExecutor,
  resolveAppRoute,
  setSinglePageAppRoute,
} from '../../service/api/route/appRoute'
import {
  getPageInstanceByChild,
  isDialogPageInstance,
} from '@dcloudio/uni-core'
import { useBackgroundColorContent } from '../../x/framework/setup/page'
//#endif
import { getPageProxyId } from '@dcloudio/uni-core'
//#if !_X_VAPOR_
import { initAsyncPageActivated } from './keepAlive'
//#endif

interface SetupComponentOptions {
  type?: 'app' | 'page' | 'window'
  clone?: boolean
  init: (vm: ComponentPublicInstance) => void
  setup: (instance: ComponentInternalInstance) => Record<string, any> | void
  before?: (comp: DefineComponent) => void
  options?: {
    styleIsolation?: 'isolated' | 'app' | 'app-and-page'
  }
}

function wrapperComponentSetup(
  comp: DefineComponent,
  { type, clone, init, setup, before, options }: SetupComponentOptions
) {
  if (clone) {
    comp = extend({}, comp)
  }
  before && before(comp)
  const oldSetup = comp.setup
  comp.setup = (props, ctx) => {
    const instance = getCurrentInstance()!
    init(instance.proxy!)
    setup(instance)
    if (oldSetup) {
      return oldSetup(props, ctx)
    }
    //#if _X_VAPOR_ && !_NODE_JS_
    // 无脚本页面没有编译器注入的入口，也需初始化可见状态；此时模板尚未执行。
    if (type === 'page') {
      initUniPageHooks()
    }
    //#endif
  }
  if (__X__ && (type === 'page' || type === 'window')) {
    // 只要不是手动设置隔离样式的组件，全部设置为 app-shared
    const styleIsolation =
      comp.styleIsolation || (__uniConfig.styleIsolation || {})[comp.__filename]
    if (styleIsolation !== 'isolated') {
      comp.styleIsolation = 'app'
    }
  }
  return comp
}

function setupComponent(comp: any, options: SetupComponentOptions) {
  if (comp && (comp.__esModule || comp[Symbol.toStringTag] === 'Module')) {
    return wrapperComponentSetup(comp.default, options)
  }
  return wrapperComponentSetup(comp, options)
}

export function setupWindow(comp: any, id: number) {
  return setupComponent(comp, {
    type: 'window',
    init: (vm) => {
      if (__X__) {
        vm.$basePage = {
          id,
        } as Page.PageInstance['$page']
      } else {
        vm.$page = {
          id,
        } as Page.PageInstance['$page']
      }
    },
    setup(instance) {
      instance.$pageInstance = instance // window 的页面实例 $pageInstance 指向自己
    },
  })
}

export function setupPage(comp: any, path: string) {
  if (__DEV__) {
    comp.__mpType = 'page'
  }
  if (__X__ && path) {
    comp.__filename = path
  }
  return setupComponent(comp, {
    type: 'page',
    clone: true, // 页面组件可能会被其他地方手动引用，比如 windows 等，需要 clone 一份新的作为页面组件
    //#if _X_VAPOR_
    before(comp) {
      // 路由传入的 query 供 props/onLoad/options 接收，不自动作为根 DOM 属性。
      // query 键名可能不是合法的 DOM 属性名（如 ?1=1），自动透传会触发
      // InvalidCharacterError，中断页面渲染并可能导致白屏；参数本身仍完整保留。
      // 仅修改路由页面副本，同一文件作为普通组件使用时保留原有 attrs 继承行为。
      comp.inheritAttrs = false
    },
    //#endif
    init: initPage,
    setup(instance) {
      // instance.root = instance // 组件 root 指向页面
      // 修改 root 会影响 vue devtools
      instance.$pageInstance = instance // 组件 $pageInstance 指向页面
      // 组件的 $pageInstance 赋值，是在 vue 内核 createComponentInstance 中 root 赋值的地方实现
      const route = usePageRoute()
      //#if _X_
      const router = __UNI_FEATURE_PAGES__ ? useRouter() : undefined
      //#endif
      // 存储参数，让 initHooks 中执行 onLoad 时，可以访问到
      const query = decodedQuery(route.query)
      //#if _X_VAPOR_
      ;(instance as any).__pageQuery = query
      //#else
      instance.attrs.__pageQuery = query
      //#endif
      if (__X__) {
        const pageInstance = getPageInstanceByChild(instance)
        if (isDialogPageInstance(pageInstance)) {
          //#if _X_VAPOR_
          const dialogQuery = decodedQuery(
            parseQuery(
              (pageInstance?.attrs.route as string).split('?')[1] || ''
            )
          )
          ;(instance as any).__pageQuery = dialogQuery
          //#else
          instance.attrs.__pageQuery = decodedQuery(
            parseQuery(
              (pageInstance?.attrs.route as string).split('?')[1] || ''
            )
          )
          //#endif
        }
      }
      getPage$BasePage(instance.proxy!).options = query
      instance.proxy!.options = query
      if (__NODE_JS__) {
        return query
      }
      //#if !_X_VAPOR_
      // dialogPage 渲染在父页面内，不能派发父页面的 activated
      if (!__X__ || !isDialogPageInstance(getPageInstanceByChild(instance))) {
        initAsyncPageActivated(instance)
      }
      //#endif
      const pageMeta = usePageMeta()
      // 弹窗和父页共享 document，窗口偏移仍由普通页面维护。
      if (!__X__ || !isDialogPageInstance(getPageInstanceByChild(instance))) {
        updateCurPageCssVar(pageMeta)
      }
      // 动态监听子组件 onReachBottom, onPageScroll的hook，从而初始化pageScroll逻辑
      instance.onReachBottom = reactive([])
      instance.onPageScroll = reactive([])
      const scrollWatchOptions = { once: true }
      //#if _X_VAPOR_
      scrollWatchOptions.once = false
      //#endif
      watch(
        [instance.onReachBottom, instance.onPageScroll],
        () => {
          //#if _X_VAPOR_
          if (__VAPOR__) {
            initPageScrollListener(instance, pageMeta)
            return
          }
          //#endif
          const currentPage = __X__
            ? (getCurrentPage() as unknown as UniPage).vm
            : getCurrentPage()
          if (instance.proxy === currentPage) {
            initPageScrollListener(instance, pageMeta)
          }
        },
        scrollWatchOptions
      )
      onBeforeMount(() => {
        onPageShow(instance, pageMeta)
        if (__X__) {
          const pageInstance = getPageInstanceByChild(instance)
          if (!isDialogPageInstance(pageInstance)) {
            // initHooks 已同步触发首次 onLoad、onShow，此处紧接其后派发
            dispatchWebAppRoute(router?.currentRoute.value)
          }
        }
      })
      onMounted(() => {
        if (__X__) {
          const pageInstance = getPageInstanceByChild(instance)
          if (!__VAPOR__ && isDialogPageInstance(pageInstance)) {
            useBackgroundColorContent(instance.proxy)
          }
          dialogPageTriggerParentHide(instance.proxy?.$page as UniDialogPage)
        }
        onPageReady(instance)
        const { onReady } = instance
        onReady && invokeArrayFns(onReady)
        invokeOnTabItemTap(route)
      })
      onBeforeActivate(() => {
        if (!instance.__isVisible) {
          onPageShow(instance, pageMeta)
          instance.__isVisible = true
          if (__X__) {
            const pageInstance = getPageInstanceByChild(instance)
            if (!isDialogPageInstance(pageInstance)) {
              const { onShow } = instance
              onShow && invokeArrayFns(onShow)
              dispatchWebAppRoute(router?.currentRoute.value)
              invokeLastDialogPageHookByUniPage(
                instance.proxy?.$page as UniPage,
                ON_SHOW
              )
            }
          } else {
            const { onShow } = instance
            onShow && invokeArrayFns(onShow)
          }
          nextTick(() => {
            invokeOnTabItemTap(route)
          })
        }
      })
      onBeforeDeactivate(() => {
        //#if _X_VAPOR_
        if (__VAPOR__) {
          disposeVaporPageScrollListener(instance)
        }
        //#endif
        if (instance.__isVisible && !instance.__isUnload) {
          instance.__isVisible = false
          if (__X__) {
            const pageInstance = getPageInstanceByChild(instance)
            if (!isDialogPageInstance(pageInstance)) {
              const { onHide } = instance
              onHide && invokeArrayFns(onHide)
              invokeLastDialogPageHookByUniPage(
                instance.proxy?.$page as UniPage,
                ON_HIDE
              )
            }
          } else {
            const { onHide } = instance
            onHide && invokeArrayFns(onHide)
          }
        }
      })

      const pageId = getPageProxyId(instance.proxy!)
      subscribeViewMethod(pageId)
      onBeforeUnmount(() => {
        unsubscribeViewMethod(pageId)
      })

      return query
    },
  })
}

export function setupApp(comp: any) {
  if (__DEV__) {
    comp.__mpType = 'app'
  }
  return setupComponent(comp, {
    init: initApp,
    setup(instance) {
      const route = usePageRoute()
      // node环境不触发App生命周期
      if (__NODE_JS__) {
        return route.query
      }
      const onLaunch = (launchRoute: any = route) => {
        injectAppHooks(instance)
        const { onLaunch, onShow, onPageNotFound } = instance
        const path = launchRoute.path.slice(1)
        const launchOptions = initLaunchOptions({
          path: path || __uniRoutes[0].meta.route,
          query: decodedQuery(launchRoute.query),
        })
        onLaunch && invokeArrayFns(onLaunch, launchOptions)
        onShow && invokeArrayFns(onShow, launchOptions)
        //#if _X_
        const originalUrl = __UNI_FEATURE_PAGES__
          ? launchRoute.fullPath
          : launchRoute.path + stringifyQuery(launchRoute.query)
        const resolved = resolveAppRoute(
          originalUrl,
          'appLaunch',
          __UNI_FEATURE_PAGES__ && !launchRoute.matched.length
        )
        if (!__UNI_FEATURE_PAGES__) {
          setSinglePageAppRoute(resolved, originalUrl)
        }
        return resolved
        //#else
        if (__UNI_FEATURE_PAGES__) {
          if (!launchRoute.matched.length) {
            const pageNotFoundOptions = {
              notFound: true,
              openType: 'appLaunch',
              path: launchRoute.path,
              query: decodedQuery(launchRoute.query),
              scene: 1001,
            }
            handleBeforeEntryPageRoutes()
            onPageNotFound &&
              invokeArrayFns(onPageNotFound, pageNotFoundOptions)
          }
        }
        //#endif
      }
      if (__UNI_FEATURE_PAGES__) {
        //#if _X_
        registerWebAppRouteLaunchExecutor(async (launchRoute) => {
          // 等待用户 App setup 完成，确保其中注册的路由监听器已经生效。
          await Promise.resolve()
          return onLaunch(launchRoute)!
        })
        //#else
        // 等待ready后，再onLaunch，否则直达非首页无法获取到正确的path和query
        useRouter().isReady().then(onLaunch)
        //#endif
      } else {
        onBeforeMount(onLaunch)
      }

      onMounted(() => {
        window.addEventListener(
          'resize',
          debounce(onResize, 50, { setTimeout, clearTimeout })
        )
        window.addEventListener('message', onMessage)
        document.addEventListener('visibilitychange', onVisibilityChange)
        onThemeChange()
      })
      return route.query
    },
    before(comp) {
      comp.mpType = 'app'
      const { setup } = comp
      //#if _X_VAPOR_SSR_
      comp.setup = (props, ctx) => {
        const res = setup && setup(props, ctx)
        // SSR 内联 render 的优先级高于 comp.ssrRender，此处仅保留 setup 状态。
        if (isPromise(res)) {
          return res.then((value) =>
            isFunction(value) ? EMPTY_OBJ : value || EMPTY_OBJ
          )
        }
        return isFunction(res) ? EMPTY_OBJ : res
      }
      comp.ssrRender = (_ctx, push, parent) => {
        push(ssrRenderComponent(LayoutComponent, null, null, parent))
      }
      //#else
      const render = () => {
        //#if _X_VAPOR_
        return createComponent(LayoutComponent, null, null, true)
        //#else
        return openBlock(), createBlock(LayoutComponent)
        //#endif
      }
      comp.setup = (props, ctx) => {
        const res = setup && setup(props, ctx)
        //#if _X_VAPOR_
        // Vapor 异步 setup 的空结果不会经过同步 setup 的默认值归一化。
        if (isPromise(res)) {
          return res.then((value) => value || EMPTY_OBJ)
        }
        //#endif
        return isFunction(res) ? render : res
      }
      comp.render = render
      //#endif
    },
  })
}

function onResize() {
  // 宽高与 getSystemInfoSync 同源，仅获取窗口信息，避免无关的设备、应用信息收集。
  const { windowWidth, windowHeight, screenWidth, screenHeight } =
    uni.getWindowInfo()
  const landscape = Math.abs(Number(window.orientation)) === 90
  const deviceOrientation = landscape ? 'landscape' : 'portrait'
  UniServiceJSBridge.emit(ON_RESIZE, {
    deviceOrientation,
    size: {
      windowWidth,
      windowHeight,
      screenWidth,
      screenHeight,
    },
  })
}
function onMessage(evt: {
  data?: { type: string; data: any; pageId: number }
}) {
  if (isPlainObject(evt.data) && evt.data.type === WEB_INVOKE_APPSERVICE) {
    UniServiceJSBridge.emit(
      ON_WEB_INVOKE_APP_SERVICE,
      evt.data.data,
      evt.data.pageId
    )
  }
}
function onVisibilityChange() {
  const { emit } = UniServiceJSBridge
  if (document.visibilityState === 'visible') {
    emit(ON_APP_ENTER_FOREGROUND, getEnterOptions())
  } else {
    emit(ON_APP_ENTER_BACKGROUND)
  }
}
function onThemeChange() {
  let mediaQueryList: MediaQueryList | null = null

  try {
    mediaQueryList = window.matchMedia('(prefers-color-scheme: dark)')
  } catch (error) {}

  if (mediaQueryList) {
    let callback = (e: MediaQueryListEvent) => {
      UniServiceJSBridge.emit(ON_THEME_CHANGE, {
        theme: e.matches ? 'dark' : 'light',
      })
    }
    if (mediaQueryList.addEventListener) {
      mediaQueryList.addEventListener('change', callback)
    } else {
      mediaQueryList.addListener(callback)
    }
  }
}
function invokeOnTabItemTap(
  route:
    | RouteLocationNormalizedLoaded
    | {
        meta: UniApp.PageRouteMeta
        query: {}
        path: string
        matched: {
          path: string
        }[]
      }
) {
  const { tabBarText, tabBarIndex, route: pagePath } = route.meta
  if (tabBarText) {
    invokeHook('onTabItemTap', {
      index: tabBarIndex,
      text: tabBarText,
      pagePath,
    })
  }
}
