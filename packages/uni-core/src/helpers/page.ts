import {
  type EventChannel,
  addLeadingSlash,
  isComponentInternalInstance,
  normalizeStyles,
  resolveComponentInstance,
} from '@dcloudio/uni-shared'
import { extend } from '@vue/shared'
import {
  type ComponentInternalInstance,
  type ComponentPublicInstance,
  getCurrentInstance,
} from 'vue'
import { get$pageByPage, rpx2px } from './util'

export function useCurrentPageId() {
  if (__APP_VIEW__) {
    // view 层
    return getCurrentPageId()
  }
  // 暂时仅在 h5 平台实现 $pageInstance，避免影响过大
  if (__PLATFORM__ === 'h5') {
    const { $pageInstance } = getCurrentInstance()!
    return $pageInstance && getPageProxyId($pageInstance.proxy!)
  }
  // App
  let pageId
  try {
    pageId = getPageProxyId(getCurrentInstance()!.root.proxy!!)
  } catch {
    const webviewId = plus.webview.currentWebview().id
    pageId = isNaN(Number(webviewId)) ? webviewId : Number(webviewId)
  }
  return pageId as number
}

export function getPageIdByVm(
  instance: ComponentPublicInstance | ComponentInternalInstance
) {
  const vm = resolveComponentInstance(instance)!
  if (vm.$page) {
    if (__PLATFORM__ === 'h5' && __X__) {
      const pageId = getPageProxyId(vm)
      // uni-app x Web 子组件继承的 $page 可能没有 ID，此时从所属页面读取。
      if (pageId === undefined) {
        const page = vm.$?.$pageInstance?.proxy
        if (page) {
          return getPageProxyId(page)
        }
      }
      return pageId
    }
    return getPageProxyId(vm)
  }
  if (!vm.$) {
    return
  }
  // 暂时仅在 h5 平台实现 $pageInstance，避免影响过大
  if (__PLATFORM__ === 'h5') {
    const { $pageInstance } = vm.$
    if ($pageInstance) {
      return getPageProxyId($pageInstance.proxy!)
    }
  }
  const rootProxy = vm.$.root.proxy
  if (rootProxy && rootProxy.$page) {
    return getPageProxyId(rootProxy)
  }
}

export function getPageByComponent(
  component: ComponentPublicInstance | ComponentInternalInstance
): ComponentPublicInstance | undefined {
  const internal = isComponentInternalInstance(component)
  const instance = internal ? component : component.$
  // H5 的页面和弹页使用独立的页面归属，组件树的 root 可能是 App。
  const page = instance?.$pageInstance?.proxy
  if (page) {
    return page
  }

  // 从内部实例取 proxy，避免 $root 返回的公开代理（defineExpose）隐藏页面元数据。
  const vm = instance?.proxy ?? (internal ? null : component)
  if (isPageVm(vm)) {
    return vm
  }

  const root = instance?.root?.proxy
  return isPageVm(root) ? root : undefined
}

function isPageVm(
  vm: ComponentPublicInstance | null | undefined
): vm is ComponentPublicInstance {
  return !!vm && (vm.$mpType === 'page' || !!(__X__ ? vm.$basePage : vm.$page))
}

function getPageById(id: number) {
  return getCurrentPages().find((page) => get$pageByPage(page).id === id)
}

export function getPageVmById(id: number) {
  const page = getPageById(id)
  if (page) {
    return (page as any).$vm as ComponentPublicInstance
  }
}

export function getCurrentPage() {
  if (__APP_VIEW__) {
    return (window as any).__PAGE_INFO__ as Page.PageInstance
  }
  const pages = getCurrentPages() as Page.PageInstance[]
  const len = pages.length
  if (len) {
    return pages[len - 1]
  }
}

export function getCurrentPageMeta() {
  const $page = __X__
    ? (getCurrentPage() as unknown as UniPage)?.vm?.$basePage
    : getCurrentPage()?.$page
  if ($page) {
    return $page.meta
  }
}

export function getCurrentPageId() {
  if (__APP_VIEW__) {
    // view 层
    if (!(window as any).__id__) {
      ;(window as any).__id__ = plus.webview.currentWebview().id!
    }
    return parseInt((window as any).__id__)
  }
  const meta = getCurrentPageMeta()
  if (meta) {
    return meta.id!
  }
  return -1
}

export function getCurrentPageVm() {
  const page = __X__
    ? (getCurrentPage() as unknown as UniPage)?.vm
    : getCurrentPage()
  if (page) {
    return (page as any).$vm as ComponentPublicInstance
  }
}

const PAGE_META_KEYS = ['navigationBar', 'pullToRefresh'] as const

function initGlobalStyle() {
  return JSON.parse(JSON.stringify(__uniConfig.globalStyle || {}))
}

export function initRouteMeta(
  pageMeta: UniApp.PageRouteMeta,
  id?: number
): UniApp.PageRouteMeta {
  const globalStyle = initGlobalStyle()
  const res = extend({ id }, globalStyle, pageMeta)
  PAGE_META_KEYS.forEach((name) => {
    ;(res as any)[name] = extend({}, globalStyle[name], pageMeta[name])
  })
  const { navigationBar } = res
  navigationBar.titleText &&
    navigationBar.titleImage &&
    (navigationBar.titleText = '')
  return res
}

export function normalizeSubNVueStyle(style: Record<string, unknown>) {
  return JSON.parse(rpx2px(JSON.stringify(style), true))
}

export function normalizePullToRefreshRpx(
  pullToRefresh: UniApp.PageRefreshOptions
) {
  if (pullToRefresh.offset) {
    pullToRefresh.offset = rpx2px(pullToRefresh.offset)
  }
  if (pullToRefresh.height) {
    pullToRefresh.height = rpx2px(pullToRefresh.height)
  }
  if (pullToRefresh.range) {
    pullToRefresh.range = rpx2px(pullToRefresh.range)
  }
  return pullToRefresh
}

export function initPageInternalInstance(
  openType: UniApp.OpenType,
  url: string,
  pageQuery: Record<string, any>,
  meta: UniApp.PageRouteMeta,
  eventChannel?: EventChannel,
  themeMode?: UniApp.ThemeMode
): Page.PageInstance['$page'] {
  const { id, route } = meta
  const titleColor = normalizeStyles(
    meta.navigationBar,
    __uniConfig.themeConfig,
    themeMode
  ).titleColor
  return {
    id: id!,
    path: addLeadingSlash(route),
    route: route,
    fullPath: url,
    options: pageQuery,
    meta,
    openType,
    eventChannel,
    statusBarStyle: titleColor === '#ffffff' ? 'light' : 'dark',
  }
}

export function getPageProxyId(proxy: ComponentPublicInstance) {
  return (proxy.$page as Page.PageInstance['$page'])?.id || proxy.$basePage?.id
}
