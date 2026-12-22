import { isArray, isPlainObject, isString } from '@vue/shared'
import {
  getAllPages,
  getPage$BasePage,
} from '../../service/framework/page/getCurrentPages'
import { getTabBar } from './app/tabBar'
import {
  parsePageStyle,
  resolvePageSelectorBackgroundColor,
} from './page/register'
import { initRouteOptions } from '../../service/framework/page/routeOptions'
import { fixBorderStyle } from './app/utils'
import type { UTSJSONObject } from '@dcloudio/uni-shared'
import { getNativeApp } from './app/app'
import type { IApp } from '@dcloudio/uni-app-x/types/native'

export const THEME_KEY_PREFIX = '@'
const APP_THEME_AUTO = 'auto' as const
const APP_THEME_LIGHT = 'light' as const
const APP_THEME_DARK = 'dark' as const

type IThemeMode = 'dark' | 'light'
type ThemeStyleSnapshot = Record<string, unknown>

interface ThemeVariants {
  light: ThemeStyleSnapshot
  dark: ThemeStyleSnapshot
  preserveDialogBackgroundColorContent?: true
  ignoreGlobalBackgroundColorContent?: true
}

type BackgroundColors = Record<IThemeMode, string | null>

interface AppThemeConfig {
  globalBackgroundColorContent?: BackgroundColors
  pages: Record<string, ThemeVariants>
  tabBar?: ThemeVariants
}

declare const uni: any
// runtimeAppId 是 C++ App 实例编号，不是 manifest 中的 appid。
declare function __uni__app_RegisterThemeConfig(
  runtimeAppId: number,
  config: AppThemeConfig
): boolean

// 获取当前 App 主题
export function getAppThemeFallbackOS(): IThemeMode {
  let fallbackOSTheme: IThemeMode = APP_THEME_LIGHT
  if (__VAPOR__) {
    return (getNativeApp() as IApp).isDarkTheme
      ? APP_THEME_DARK
      : fallbackOSTheme
  } else {
    try {
      const appTheme = uni.getAppBaseInfo().appTheme as
        | IThemeMode
        | typeof APP_THEME_AUTO

      if (appTheme === APP_THEME_AUTO) {
        const osTheme = uni.getDeviceInfo().osTheme as IThemeMode
        fallbackOSTheme = osTheme
      } else {
        fallbackOSTheme = appTheme
      }
      return fallbackOSTheme
    } catch (e) {
      console.error(e)
      return fallbackOSTheme
    }
  }
}

// 监听主题 id，用来 off
let appThemeChangeCallbackId = -1

function clearAppThemeChangeCallbackId() {
  appThemeChangeCallbackId = -1
}

// App主题为auto时需要监听OS主题变化
export function registerThemeChange(callback: (themeMode: IThemeMode) => void) {
  try {
    if (appThemeChangeCallbackId !== -1) {
      uni.offAppThemeChange(appThemeChangeCallbackId)
      clearAppThemeChangeCallbackId()
    }
    appThemeChangeCallbackId = uni.onAppThemeChange(function (
      res1: UTSJSONObject
    ) {
      const appThemeMode = res1['appTheme'] as IThemeMode
      callback(appThemeMode)
    })
  } catch (e) {
    // console.warn(e)
  }
}

// 切换主题
export const onThemeChange = function (themeMode: IThemeMode) {
  // page
  const handlePage = () => {
    const pages = getAllPages()

    pages.forEach((page) => {
      const basePage = getPage$BasePage(page)
      const routeOptions = initRouteOptions(basePage.path, '')
      routeOptions.meta.isQuit = basePage.meta.isQuit
      const style = parsePageStyle(routeOptions)
      // #if _VAPOR_
      ;(page.$page as UniPage).setPageStyle(style)
      // #endif
      // #if !_VAPOR_
      // @ts-expect-error use globalThis.UTSJSONObject
      ;(page.$page as UniPage).setPageStyle(new globalThis.UTSJSONObject(style))
      // #endif
    })
  }

  handlePage()

  // tabBar
  const handleTabBar = () => {
    const tabBar = getTabBar()
    if (tabBar !== null) {
      const tabBarConfig = __uniConfig.getTabBarConfig()

      normalizeTabBarStyles(tabBarConfig, __uniConfig.themeConfig, themeMode)

      const tabBarStyle = new Map<string, any | null>()
      const tabBarConfigKeys = Object.keys(tabBarConfig)

      tabBarConfigKeys.forEach((key) => {
        const value = tabBarConfig[key]
        if (isString(value)) {
          tabBarStyle.set(key, value)
        } else if (isArray(value)) {
          const valueAsArray = value as Array<Record<string, any>>
          let index = 0
          valueAsArray.forEach((item) => {
            const tabBarItemMap = new Map<string, any | null>()
            tabBarItemMap.set('index', index)
            Object.keys(item).forEach((tabBarItemkey) => {
              if (item[tabBarItemkey] != null) {
                tabBarItemMap.set(tabBarItemkey, item[tabBarItemkey])
              }
            })
            // set TabBarItem
            tabBar.setTabBarItem(tabBarItemMap)
            index++
          })
        }
      })
      // set TabBarStyle
      fixBorderStyle(tabBarStyle)
      tabBar.setTabBarStyle(tabBarStyle)
    }
  }

  handleTabBar()
}

export function normalizePageStyles(
  pageStyle: Record<string, any | null>,
  themeConfig: Record<string, any>,
  themeMode: string
) {
  const themeMap = themeConfig?.[themeMode]
  if (!themeMap) {
    return
  }

  normalizeStyles(pageStyle, themeMap)
}

// 传递 style 替换当前主题色
function normalizeStyles(
  style: Record<string, any>,
  themeMap: Record<string, any>
) {
  Object.keys(style).forEach((key) => {
    const value = style[key]
    if (isString(value)) {
      const valueAsString = value as string
      // handle eg: @navigationBarColor
      if (valueAsString.startsWith(THEME_KEY_PREFIX)) {
        const valueKey = valueAsString.slice(1)
        const configValue = themeMap[valueKey]
        if (configValue != null) {
          style[key] = configValue
        }
      }
    } else if (isArray(value)) {
      const valueAsArray = value as Array<Record<string, any>>
      valueAsArray.forEach((item) => {
        normalizeStyles(item, themeMap)
      })
    } else if (isPlainObject(value)) {
      normalizeStyles(value, themeMap)
    }
  })
}

export function normalizeTabBarStyles(
  tabBar: Record<string, any>,
  themeConfig: Record<string, any>,
  themeMode: string
) {
  if (!themeConfig) {
    return
  }
  const themeMap = themeConfig[themeMode]
  if (themeMap == null) {
    return
  }

  normalizeStyles(tabBar, themeMap)
}

function hasThemeValue(value: unknown): boolean {
  if (isString(value)) {
    return value.charCodeAt(0) === 64
  }
  if (isArray(value)) {
    return value.some(hasThemeValue)
  }
  return (
    isPlainObject(value) &&
    Object.keys(value).some((key) => hasThemeValue(value[key]))
  )
}

function createThemeVariants(
  style: Record<string, unknown>,
  themeConfig: UniApp.ThemeJson
): ThemeVariants | null {
  const snapshot: ThemeStyleSnapshot = {}
  Object.keys(style).forEach((key) => {
    if (hasThemeValue(style[key])) {
      snapshot[key] = style[key]
    }
  })
  if (Object.keys(snapshot).some((key) => key.startsWith('navigation'))) {
    Object.keys(style).forEach((key) => {
      if (key.startsWith('navigation')) {
        snapshot[key] = style[key]
      }
    })
  }
  if (Object.keys(snapshot).length === 0) {
    return null
  }

  const json = JSON.stringify(snapshot)
  const light = JSON.parse(json) as ThemeStyleSnapshot
  const dark = JSON.parse(json) as ThemeStyleSnapshot
  normalizeStyles(light, themeConfig.light || {})
  normalizeStyles(dark, themeConfig.dark || {})
  // 页面创建时已确定 default/custom；动态主题暂不切换导航栏类型。
  delete light.navigationStyle
  delete dark.navigationStyle
  if (JSON.stringify(light) === JSON.stringify(dark)) {
    return null
  }
  return { light, dark }
}

function resolveBackground(
  value: string | undefined,
  theme: UniApp.ThemeJson | undefined
): BackgroundColors {
  if (value?.startsWith(THEME_KEY_PREFIX)) {
    const key = value.slice(1)
    return {
      light: theme?.light?.[key] ?? value,
      dark: theme?.dark?.[key] ?? value,
    }
  }
  return { light: value ?? null, dark: value ?? null }
}

function applyPageBackground(
  variants: ThemeVariants | null,
  route: string,
  configured: BackgroundColors,
  hasPageBackground: boolean,
  global?: BackgroundColors
): ThemeVariants | null {
  // 与创建页面一致：page 选择器优先于 pages.json（包括 @变量），弹窗排除两类全局背景。
  const light =
    resolvePageSelectorBackgroundColor(route, 'light') ?? configured.light
  const dark =
    resolvePageSelectorBackgroundColor(route, 'dark') ?? configured.dark
  const dialogLight =
    resolvePageSelectorBackgroundColor(route, 'light', false) ??
    (hasPageBackground ? configured.light : 'transparent')
  const dialogDark =
    resolvePageSelectorBackgroundColor(route, 'dark', false) ??
    (hasPageBackground ? configured.dark : 'transparent')

  // 全局动态背景只注册一次。页面固定色已在创建时生效，切换时须阻止全局覆盖。
  const hasOwnChange =
    light !== dark && (light !== global?.light || dark !== global?.dark)
  if (hasOwnChange) {
    variants ??= { light: {}, dark: {} }
    variants.light.backgroundColorContent = light
    variants.dark.backgroundColorContent = dark
    if (dialogLight === dialogDark) {
      variants.preserveDialogBackgroundColorContent = true
    }
  } else if (global && light === dark) {
    variants ??= { light: {}, dark: {} }
    variants.ignoreGlobalBackgroundColorContent = true
  }
  if (
    dialogLight !== dialogDark &&
    (!hasOwnChange || dialogLight !== light || dialogDark !== dark)
  ) {
    variants ??= { light: {}, dark: {} }
    variants.light.dialogBackgroundColorContent = dialogLight
    variants.dark.dialogBackgroundColorContent = dialogDark
  }
  return variants
}

export function createThemeSnapshots(
  routes: ReadonlyArray<Pick<UniApp.UniRoute, 'path' | 'meta'>> = __uniRoutes,
  themeConfig: UniApp.ThemeJson | undefined = __uniConfig.themeConfig,
  tabBarConfig:
    | Record<string, unknown>
    | undefined = __uniConfig.getTabBarConfig()
): AppThemeConfig | undefined {
  const colors = (__uniConfig as any).pageSelectorBackgroundColor
  if (themeConfig == null && !colors) {
    return
  }
  const pages: Record<string, ThemeVariants> = {}
  const result: AppThemeConfig = { pages }
  // 单侧主题没有配置时用 null 恢复原生默认底色，省略字段会保留上一个主题的颜色。
  const fallback = resolveBackground(
    __uniConfig.globalStyle?.backgroundColorContent,
    themeConfig
  )
  if (colors?.global) {
    const light = colors.global.light ?? fallback.light
    const dark = colors.global.dark ?? fallback.dark
    if (light !== dark) result.globalBackgroundColorContent = { light, dark }
  }
  routes.forEach((route) => {
    const routePath = route.meta.route || route.path.replace(/^\/+/, '')
    const pageBackground = route.meta.backgroundColorContent
    const pageSelector = colors?.pages?.[routePath]
    const hasSelector = colors?.global || pageSelector
    const needsBackground = pageSelector || (colors?.global && pageBackground)
    if (!themeConfig && !needsBackground) return
    let variants: ThemeVariants | null = null
    if (themeConfig) {
      const style = initRouteOptions(route.path, '').meta as unknown as Record<
        string,
        unknown
      >
      delete style.navigationBar
      if (hasSelector) delete style.backgroundColorContent
      if (
        Object.keys(style).some((key) => key.startsWith('navigation')) &&
        style.navigationBarTextStyle !== 'custom' &&
        !style.isQuit &&
        routePath !== __uniConfig.realEntryPagePath
      ) {
        style.navigationBarAutoBackButton = true
      }
      variants = createThemeVariants(style, themeConfig)
      if (
        !hasSelector &&
        !pageBackground &&
        variants &&
        'backgroundColorContent' in variants.light
      ) {
        variants.preserveDialogBackgroundColorContent = true
      }
    }
    if (needsBackground) {
      variants = applyPageBackground(
        variants,
        routePath,
        pageBackground
          ? resolveBackground(pageBackground, themeConfig)
          : fallback,
        !!pageBackground,
        result.globalBackgroundColorContent
      )
    }
    if (variants) pages[routePath] = variants
  })

  const tabBar =
    themeConfig && tabBarConfig
      ? createThemeVariants(tabBarConfig, themeConfig) || undefined
      : undefined
  if (
    !result.globalBackgroundColorContent &&
    Object.keys(pages).length === 0 &&
    tabBar == null
  ) {
    return
  }
  if (tabBar != null) {
    result.tabBar = tabBar
  }
  return result
}

function registerThemeConfig() {
  const config = createThemeSnapshots()
  if (config != null) {
    const app = getNativeApp() as IApp & { readonly id: number }
    if (!__uni__app_RegisterThemeConfig(app.id, config)) {
      throw new Error('Failed to register app theme config')
    }
  }
}

export function useTheme() {
  if (__VAPOR__) {
    registerThemeConfig()
    return
  }
  // 监听
  registerThemeChange(onThemeChange)
}
