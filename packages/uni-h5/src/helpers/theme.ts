import { isString } from '@vue/shared'
import { ON_THEME_CHANGE, normalizeStyles } from '@dcloudio/uni-shared'
//#if _X_VAPOR_
import { normalizeTitleColor } from '@dcloudio/uni-shared'
//#endif
import { isReactive, reactive, watch } from 'vue'

export function getTheme() {
  if (__uniConfig.darkmode == null || __uniConfig.darkmode === false)
    return undefined
  if (__uniConfig.darkmode !== true)
    return isString(__uniConfig.darkmode) ? __uniConfig.darkmode : 'light'
  try {
    return (
      window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
    ) as UniApp.ThemeMode
  } catch (error) {
    return 'light'
  }
}

type OnThemeChangeCallback = (res: { theme: UniApp.ThemeMode }) => void

export function onThemeChange(callback: OnThemeChangeCallback) {
  if (__uniConfig.darkmode) {
    UniServiceJSBridge.on(ON_THEME_CHANGE, callback as UniApp.CallbackFunction)
  }
}

export function offThemeChange(callback: UniApp.CallbackFunction) {
  UniServiceJSBridge.off(ON_THEME_CHANGE, callback)
}

//#if _X_VAPOR_
const NAVIGATION_BAR_TITLE_COLOR_DARK_WHITE = '#e5e5e5'

// PageHead 传入导航栏配置，getPageStyle 传入完整页面配置。
function getNavigationBar(style: object) {
  const meta = style as Partial<UniApp.PageRouteMeta>
  return meta.navigationBar || (style as UniApp.PageNavigationBar)
}
//#endif

export function parseTheme<T extends Object>(pageStyle: T): T {
  if (!__uniConfig.darkmode) return pageStyle
  const mode = getTheme() || 'light'
  const styles = normalizeStyles(pageStyle, __uniConfig.themeConfig, mode)
  //#if _X_VAPOR_
  const { titleColor } = getNavigationBar(pageStyle)
  if (styles !== pageStyle && typeof titleColor === 'string') {
    // 解析前区分 white 与固定的 #ffffff，避免深色模式覆盖用户指定的纯白。
    const color = titleColor.startsWith('@')
      ? __uniConfig.themeConfig[mode]?.[titleColor.slice(1)]
      : titleColor
    const navigationBar = getNavigationBar(styles)
    if (color === 'white' && mode === 'dark') {
      navigationBar.titleColor = NAVIGATION_BAR_TITLE_COLOR_DARK_WHITE
    } else if (color === 'black' || color === 'white') {
      navigationBar.titleColor = normalizeTitleColor(color)
    } else if (typeof color === 'string' && !color.startsWith('@')) {
      navigationBar.titleColor = color
    }
  }
  //#endif
  return styles
}

export function useTheme<T extends Object>(
  pageStyle: T,
  onThemeChangeCallback?: OnThemeChangeCallback
) {
  const isReactivity = isReactive(pageStyle)
  const reactivePageStyle = isReactivity
    ? reactive(parseTheme(pageStyle))
    : parseTheme(pageStyle)
  if (__uniConfig.darkmode && isReactivity) {
    watch(pageStyle, (value) => {
      const _pageStyle = parseTheme(value)
      for (const key in _pageStyle) {
        ;(reactivePageStyle as T)[key] = _pageStyle[key]
      }
    })
  }
  onThemeChangeCallback && onThemeChange(onThemeChangeCallback)
  return reactivePageStyle
}
