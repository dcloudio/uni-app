import { isArray } from '@vue/shared'
import { EventChannel, decode, parseUrl } from '@dcloudio/uni-shared'
import { type Router, isNavigationFailure } from 'vue-router'
//#if _X_VAPOR_
import { getRouterInstance } from '../../../framework/plugin/routerInstance'
//#endif
import {
  createPageState,
  entryPageState,
  getCurrentBasePages,
  getCurrentPagesMap,
  getPage$BasePage,
  navigateToPagesBeforeEntryPages,
  reLaunchPagesBeforeEntryPages,
  redirectToPagesBeforeEntryPages,
  switchTabPagesBeforeEntryPages,
} from '../../../framework/setup/page'
import {
  createWebAppRouteTransaction,
  discardWebAppRouteTransaction,
  queueWebAppRouteTransaction,
  resolveAppRoute,
} from './appRoute'
import type { WebAppRouteTransaction } from './appRoute'

export type NavigateType =
  | 'navigateTo'
  | 'redirectTo'
  | 'reLaunch'
  | 'switchTab'

export interface NavigateOptions {
  type: NavigateType
  url: string
  tabBarText?: string
  events?: Record<string, any>
  isAutomatedTesting?: boolean
}

// The route protocol wraps each value with encodeURIComponent. parseUrl
// removes that wrapper, leaving the caller's URL escapes for us to decode
// before Vue Router serializes the query into the address bar.
function decodeNavigationQuery(query: Record<string, any>) {
  Object.keys(query).forEach((key) => {
    const value = query[key]
    query[key] = isArray(value) ? value.map(decode) : decode(value)
  })
}

// Vue Router and the single-page parser already decoded the outer query.
// Keep the lifecycle hooks' string values without decoding nested URLs.
export function normalizePageQuery(query: Record<string, any>) {
  const options: Record<string, string> = {}
  Object.keys(query).forEach((key) => {
    options[key] = String(query[key])
  })
  return options
}

function isCurrentTabBarPage(url: string) {
  const pages = getCurrentBasePages()
  const currentPage = pages[pages.length - 1]
  if (!currentPage?.$.__isTabBar) {
    return false
  }
  const path = parseUrl(url).path
  const $page = getPage$BasePage(currentPage)
  return path === $page.path || (path === '/' && $page.meta.isEntry)
}

function findTabBarPageId(url: string) {
  const path = parseUrl(url).path
  const pages = getCurrentPagesMap().values()
  for (const page of pages) {
    const $page = getPage$BasePage(page)
    if (path === $page.path || (path === '/' && $page.meta.isEntry)) {
      return $page.id
    }
  }
}

export function navigate(
  { type, url, tabBarText, events, isAutomatedTesting }: NavigateOptions,
  __id__?: number
): Promise<void | { eventChannel?: EventChannel; __id__?: number }> {
  if (__DEV__ && !__UNI_FEATURE_PAGES__) {
    console.warn(
      '当前项目为单页面工程，不能执行页面跳转api。如果需进行页面跳转， 需要在pages.json文件的pages字段中配置多个页面，然后重新运行。'
    )
  }
  let router: Router
  //#if _X_VAPOR_
  router = getRouterInstance()
  //#endif
  //#if !_X_VAPOR_
  router = __X__
    ? (getApp().vm.$router as Router)
    : (getApp().$router as Router)
  //#endif
  return new Promise((resolve, reject) => {
    let routeUrl = url
    let transaction: WebAppRouteTransaction | undefined
    if (__X__) {
      const shouldDispatchAppRoute =
        type !== 'switchTab' || !isCurrentTabBarPage(url)
      const appRoute = shouldDispatchAppRoute
        ? resolveAppRoute(url, type)
        : undefined
      routeUrl = appRoute?.url || url
      const { path, query } = parseUrl(routeUrl)
      transaction = createWebAppRouteTransaction(
        router.resolve({ path, query }).fullPath,
        type,
        appRoute?.context
      )
    }
    const { path, query } = parseUrl(routeUrl)
    if (!__X__) {
      decodeNavigationQuery(query)
    }
    const tabBarPageId =
      __X__ && type === 'switchTab' ? findTabBarPageId(routeUrl) : __id__
    const state = createPageState(type, tabBarPageId)
    if (transaction) {
      transaction.pageId = state.__id__
      queueWebAppRouteTransaction(transaction)
    }
    const navigation = router[type === 'navigateTo' ? 'push' : 'replace']({
      path,
      query,
      state,
      force: true,
    }).then((failure) => {
      if (isNavigationFailure(failure)) {
        transaction && discardWebAppRouteTransaction(transaction)
        return reject(failure.message)
      }
      if (type === 'switchTab') {
        const finalTabBarText =
          routeUrl === url
            ? tabBarText
            : router.resolve({ path, query }).meta.tabBarText
        router.currentRoute.value.meta.tabBarText = finalTabBarText
      }
      if (type === 'navigateTo') {
        const meta = router.currentRoute.value.meta
        // if getOpenerEventChannel is called before navigateTo
        if (!meta.eventChannel) {
          meta.eventChannel = new EventChannel(state.__id__, events)
        } else if (events) {
          Object.keys(events).forEach((eventName) => {
            ;(meta.eventChannel as EventChannel)._addListener(
              eventName,
              'on',
              events[eventName]
            )
          })
          ;(meta.eventChannel as EventChannel)._clearCache()
        }
        return isAutomatedTesting
          ? resolve({
              __id__: state.__id__,
            })
          : resolve({
              eventChannel: meta.eventChannel as EventChannel,
            })
      }
      return isAutomatedTesting ? resolve({ __id__: state.__id__ }) : resolve()
    })
    if (__X__) {
      navigation.catch((error) => {
        transaction && discardWebAppRouteTransaction(transaction)
        reject(error instanceof Error ? error.message : error)
      })
    }
  })
}

export function handleBeforeEntryPageRoutes() {
  if (entryPageState.handledBeforeEntryPageRoutes) {
    return
  }
  entryPageState.handledBeforeEntryPageRoutes = true

  // 逐组复制并清空，保留原有分组顺序以及执行期间入队的处理语义。
  for (const queue of [
    navigateToPagesBeforeEntryPages,
    switchTabPagesBeforeEntryPages,
    redirectToPagesBeforeEntryPages,
    reLaunchPagesBeforeEntryPages,
  ]) {
    const pending = [...queue]
    queue.length = 0
    pending.forEach((execute) => execute())
  }
}
