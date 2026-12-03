export { navigateTo } from './route/navigateTo'
export { navigateBack } from './route/navigateBack'
export { redirectTo } from './route/redirectTo'
export { switchTab } from './route/switchTab'
export { reLaunch } from './route/reLaunch'
export {
  onAppRoute,
  offAppRoute,
  onBeforeAppRoute,
  offBeforeAppRoute,
  rewriteRoute,
} from './route/appRoute'
export { openDialogPage } from './route/openDialogPage'
export { closeDialogPage } from './route/closeDialogPage'

export { setTabBarBadge } from './tabBar/setTabBarBadge'
export { removeTabBarBadge } from './tabBar/removeTabBarBadge'
export { setTabBarItem } from './tabBar/setTabBarItem'
export { setTabBarStyle } from './tabBar/setTabBarStyle'
export { hideTabBar } from './tabBar/hideTabBar'
export { showTabBar } from './tabBar/showTabBar'
export { showTabBarRedDot } from './tabBar/showTabBarRedDot'
export { hideTabBarRedDot } from './tabBar/hideTabBarRedDot'
export { onTabBarMidButtonTap } from './tabBar/onTabBarMidButtonTap'

// navigation
export { setNavigationBarColor } from './navigationBar/setNavigationBarColor'
export { setNavigationBarTitle } from './navigationBar/setNavigationBarTitle'

// dom
export { createSelectorQuery } from './dom/createSelectorQuery'
export { getElementById } from './dom/getElementById'
// #if !_VAPOR_
export { createCanvasContextAsync } from './dom/createCanvasContextAsync'
// #endif

// ui
export { pageScrollTo } from './ui/pageScrollTo'
export { loadFontFace } from './ui/loadFontFace'
// #if !_VAPOR_
export { startPullDownRefresh } from './ui/startPullDownRefresh'
export { stopPullDownRefresh } from './ui/stopPullDownRefresh'
// #endif
// export * from '@dcloudio/uni-ext-api/uni-actionSheet'
export * from './route/closeNativeDialogPage'
// base
// 蒸汽模式原生层event-bus会转发到js层的event-bus
export { $emit, $off, $on, $once } from './base/event-bus'
export { removeInterceptor, addInterceptor } from './base/interceptor'
export { getLaunchOptionsSync } from './base/getLaunchOptionsSync'
export { getEnterOptionsSync } from './base/getEnterOptionsSync'
export { env } from './base/env'
// #if _VAPOR_
export { loadUasm, loadUasmSync } from './base/uasm'
// #endif

export * from './performance'

// #if !_VAPOR_ || !_APP_ANDROID_
export {
  // @ts-expect-error
  initUTSProxyClass,
  // @ts-expect-error
  initUTSProxyFunction,
  // @ts-expect-error
  initUTSElementProxyClass,
  initUTSIndexClassName,
  initUTSClassName,
  initUTSPackageName,
  // @ts-expect-error
  requireUTSPlugin,
  // @ts-expect-error
  registerUTSPlugin,
  // @ts-expect-error
  registerUTSInterface,
} from '../../service/api/plugin/uts'
// #endif
// #if _VAPOR_ && _APP_ANDROID_
export {
  // @ts-expect-error
  requireUTSPlugin,
  // @ts-expect-error
  registerUTSPlugin,
  // @ts-expect-error
  initUTSProxyClass,
  // @ts-expect-error
  initUTSProxyFunction,
  // @ts-expect-error
  registerUTSInterface,
  // @ts-expect-error
  initUTSElementProxyClass,
} from '../../service/api/plugin/utsVaporAndroid'
// #endif

// #if !_VAPOR_
// 非蒸汽模式使用旧日志格式。
export { __log__ } from '../../service/api/plugin/log'
// #endif
// uni-console 的 __f__ 方法
export { __f__ } from '../../../../uni-api/src/service/base/__f__'
