import { normalizeStyles } from '@dcloudio/uni-shared'
import { normalizePagesJson } from '../src/json/pages'
import { normalizeUniAppXAppPagesJson } from '../src/json/uni-x'
import {
  initDefaultTheme,
  normalizeThemeConfig,
  normalizeThemeConfigOnce,
} from '../src/json/theme'

let mockManifest: Record<string, any> = { darkmode: true }

jest.mock('../src/json/manifest', () => ({
  ...jest.requireActual('../src/json/manifest'),
  getPlatformManifestJsonOnce: () => mockManifest,
}))

describe('默认主题', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    mockManifest = { darkmode: true }
    process.env.UNI_PLATFORM = 'h5'
    Reflect.deleteProperty(process.env, 'UNI_INPUT_DIR')
    delete process.env.UNI_APP_X
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  const createPages = () => ({
    pages: [{ path: 'pages/index/index', style: {} }],
    globalStyle: { navigationBar: {} },
    tabBar: { list: [{ pagePath: 'pages/index/index', text: '首页' }] },
  })

  test('没有 theme.json 时读取完整的默认明暗主题', () => {
    const theme = normalizeThemeConfigOnce()
    expect(theme).toEqual({
      light: {
        navigationBarBackgroundColor: '#f2f2f7',
        navigationBarTextStyle: 'black',
        tabBarBackgroundColor: '#f8f8f8',
        tabBarColor: '#000000',
        tabBarSelectedColor: '#007aff',
        tabBarBorderColor: 'rgba(0, 0, 0, 0.4)',
      },
      dark: {
        navigationBarBackgroundColor: '#191919',
        navigationBarTextStyle: 'white',
        tabBarBackgroundColor: '#1f1f1f',
        tabBarColor: '#d1d1d1',
        tabBarSelectedColor: '#0A84FF',
        tabBarBorderColor: 'rgba(255, 255, 255, 0.4)',
      },
    })
  })

  test('按主题补齐部分配置，保留用户变量且不修改输入', () => {
    const userTheme = {
      dark: { navigationBarBackgroundColor: '#123456', customColor: '#654321' },
    }
    const theme = normalizeThemeConfig(userTheme)
    expect(theme.light?.navigationBarBackgroundColor).toBe('#f2f2f7')
    expect(theme.dark).toMatchObject({
      navigationBarBackgroundColor: '#123456',
      navigationBarTextStyle: 'white',
      customColor: '#654321',
    })
    expect(userTheme.dark).toEqual({
      navigationBarBackgroundColor: '#123456',
      customColor: '#654321',
    })
  })

  test.each([
    ['black', '#000000'],
    ['white', '#ffffff'],
    ['@missing', '#ffffff'],
  ])('导航栏前景色 %s 解析为 %s', (value, expected) => {
    expect(
      normalizeStyles(
        { titleColor: '@foreground' },
        { dark: { foreground: value } },
        'dark'
      ).titleColor
    ).toBe(expected)
  })

  test.each([
    ['h5', false, false],
    ['app', false, false],
    ['app-harmony', false, false],
    ['h5', true, false],
    ['web', true, false],
    ['app', true, true],
    ['app-android', true, true],
    ['app-ios', true, true],
    ['app-harmony', true, true],
  ] as const)(
    '%s（X=%s）不配置 darkmode 时是否注入默认主题：%s',
    (platform, isX, alwaysEnabled) => {
      process.env.UNI_APP_X = isX ? 'true' : 'false'
      for (const darkmode of [undefined, false, true]) {
        mockManifest = { darkmode }
        const pages = createPages()
        initDefaultTheme(pages, platform)
        const theme = normalizeThemeConfig({}, mockManifest, platform)
        if (alwaysEnabled || darkmode) {
          expect(pages.globalStyle).toMatchObject({
            navigationBarBackgroundColor: '@navigationBarBackgroundColor',
            navigationBarTextStyle: '@navigationBarTextStyle',
          })
          expect(pages.tabBar).toMatchObject({
            backgroundColor: '@tabBarBackgroundColor',
            [alwaysEnabled ? 'borderColor' : 'borderStyle']:
              '@tabBarBorderColor',
          })
          expect(theme.light?.navigationBarTextStyle).toBe('black')
          expect(theme.dark?.navigationBarTextStyle).toBe('white')
        } else {
          expect(pages).toEqual(createPages())
          expect(theme).toEqual({})
        }
      }
    }
  )

  test.each(['mp-weixin', 'mp-alipay', 'mp-harmony'] as const)(
    '%s 不受默认主题影响',
    (platform) => {
      process.env.UNI_PLATFORM = platform
      for (const isX of [false, true]) {
        process.env.UNI_APP_X = isX ? 'true' : 'false'
        const pages = createPages()
        initDefaultTheme(pages)
        expect(pages).toEqual(createPages())
        expect(normalizeThemeConfig({})).toEqual({})
      }
    }
  )

  test.each(['h5', 'app', 'app-harmony'] as const)(
    '%s 编译后导航栏和 TabBar 默认颜色可按主题解析',
    (platform) => {
      process.env.UNI_PLATFORM = platform
      const pages = normalizePagesJson(JSON.stringify(createPages()), platform)
      const theme = normalizeThemeConfig({})
      const expected = {
        light: {
          navigationBar: { backgroundColor: '#f2f2f7', titleColor: '#000000' },
          tabBar: {
            backgroundColor: '#f8f8f8',
            color: '#000000',
            selectedColor: '#007aff',
            borderStyle: 'rgba(0, 0, 0, 0.4)',
          },
        },
        dark: {
          navigationBar: { backgroundColor: '#191919', titleColor: '#ffffff' },
          tabBar: {
            backgroundColor: '#1f1f1f',
            color: '#d1d1d1',
            selectedColor: '#0A84FF',
            borderStyle: 'rgba(255, 255, 255, 0.4)',
          },
        },
      }
      for (const mode of ['light', 'dark'] as const) {
        const style = normalizeStyles(pages, theme, mode)
        expect(style.globalStyle.navigationBar).toMatchObject(
          expected[mode].navigationBar
        )
        expect(style.tabBar).toMatchObject(expected[mode].tabBar)
        expect(style.globalStyle.backgroundColor).toBeUndefined()
      }
    }
  )

  test('保留全局固定色、页面覆盖和平台专属配置', () => {
    const pages = normalizePagesJson(
      JSON.stringify({
        pages: [
          { path: 'pages/index/index', style: {} },
          {
            path: 'pages/about/about',
            style: { navigationBarBackgroundColor: '#345678' },
          },
        ],
        globalStyle: {
          navigationBarBackgroundColor: '#123456',
          web: { navigationBarTextStyle: 'black' },
          backgroundColor: '#abcdef',
        },
        tabBar: {
          backgroundColor: '#234567',
          borderStyle: 'white',
          color: '@myTabText',
          selectedColor: '#456789',
          list: [{ pagePath: 'pages/index/index', text: '首页' }],
        },
      }),
      'h5'
    )
    const dark = normalizeStyles(
      pages,
      normalizeThemeConfig({ dark: { myTabText: '#567890' } }),
      'dark'
    )
    expect(dark.globalStyle.navigationBar).toMatchObject({
      backgroundColor: '#123456',
      titleColor: '#000000',
    })
    expect(dark.globalStyle.backgroundColor).toBe('#abcdef')
    expect(dark.pages[0].style.navigationBar.backgroundColor).toBeUndefined()
    expect(dark.pages[1].style.navigationBar.backgroundColor).toBe('#345678')
    expect(dark.tabBar).toMatchObject({
      backgroundColor: '#234567',
      borderStyle: 'white',
      color: '#567890',
      selectedColor: '#456789',
    })
    expect(dark.tabBar?.borderColor).toBeUndefined()
  })

  test('保留自定义主题变量与 titleNView 的显式配色', () => {
    process.env.UNI_PLATFORM = 'app'
    const pages = normalizePagesJson(
      JSON.stringify({
        ...createPages(),
        globalStyle: {
          navigationBarBackgroundColor: '@customColor',
          'app-plus': { titleNView: { titleColor: '#000000' } },
        },
      }),
      'app'
    )
    const dark = normalizeStyles(
      pages,
      normalizeThemeConfig({ dark: { customColor: '#123456' } }),
      'dark'
    )
    expect(dark.globalStyle.navigationBar).toMatchObject({
      backgroundColor: '#123456',
      titleColor: '#000000',
    })
  })

  test.each(['h5', 'app'] as const)(
    '%s 默认导航栏按钮不固定为浅色前景，显式颜色保持不变',
    (platform) => {
      process.env.UNI_PLATFORM = platform
      const pages = normalizePagesJson(
        JSON.stringify({
          ...createPages(),
          globalStyle: {
            'app-plus': {
              titleNView: {
                buttons: [{ text: '菜单' }, { text: '关闭', color: '#123456' }],
              },
            },
          },
          pages: [
            {
              path: 'pages/index/index',
              style: {
                'app-plus': { titleNView: { buttons: [{ text: '页面菜单' }] } },
              },
            },
          ],
        }),
        platform
      )
      const expected = platform === 'h5' ? 'currentColor' : undefined
      expect(pages.globalStyle.navigationBar.buttons?.[0].color).toBe(expected)
      expect(pages.globalStyle.navigationBar.buttons?.[1].color).toBe('#123456')
      expect(pages.pages[0].style.navigationBar.buttons?.[0].color).toBe(
        expected
      )
    }
  )

  test('配置 blurEffect 时保留原有背景计算，显式背景色保持不变', () => {
    const pages = createPages() as UniApp.PagesJson
    pages.tabBar!.blurEffect = 'dark'
    initDefaultTheme(pages)
    expect(pages.tabBar!.backgroundColor).toBeUndefined()

    pages.tabBar!.backgroundColor = '#123456'
    initDefaultTheme(pages)
    expect(pages.tabBar!.backgroundColor).toBe('#123456')
  })

  test.each(['h5', 'app'] as const)(
    '%s 自定义前景色主题 key 的按钮继承颜色，固定前景色仍保持固定',
    (platform) => {
      process.env.UNI_PLATFORM = platform
      const source = {
        ...createPages(),
        globalStyle: {
          navigationBarTextStyle: '@myNavigationText',
          'app-plus': { titleNView: { buttons: [{ text: '菜单' }] } },
        },
      }
      const pages = normalizePagesJson(JSON.stringify(source), platform)
      const theme = normalizeThemeConfig({
        light: { myNavigationText: 'black' },
        dark: { myNavigationText: 'white' },
      })
      for (const mode of ['light', 'dark'] as const) {
        const navigationBar = normalizeStyles(
          pages.globalStyle.navigationBar,
          theme,
          mode
        )
        expect(navigationBar.titleColor).toBe(
          mode === 'light' ? '#000000' : '#ffffff'
        )
        expect(navigationBar.buttons?.[0].color).toBe(
          platform === 'h5' ? 'currentColor' : undefined
        )
      }

      source.globalStyle.navigationBarTextStyle = 'black'
      const fixed = normalizePagesJson(JSON.stringify(source), platform)
      expect(fixed.globalStyle.navigationBar.buttons?.[0].color).toBe('#000000')
    }
  )

  test.each(['app-android', 'app-ios', 'app-harmony'] as const)(
    'App X %s 使用原生页面配置和 borderColor',
    (platform) => {
      process.env.UNI_APP_X = 'true'
      process.env.UNI_PLATFORM = platform === 'app-harmony' ? platform : 'app'
      process.env.UNI_UTS_PLATFORM = platform
      const pages = normalizeUniAppXAppPagesJson(JSON.stringify(createPages()))
      const dark = normalizeStyles(pages, normalizeThemeConfig({}), 'dark')
      expect(dark.globalStyle).toMatchObject({
        navigationBarBackgroundColor: '#191919',
        navigationBarTextStyle: 'white',
      })
      expect(dark.tabBar).toMatchObject({
        backgroundColor: '#1f1f1f',
        color: '#d1d1d1',
        selectedColor: '#0A84FF',
        borderColor: 'rgba(255, 255, 255, 0.4)',
      })
    }
  )
})
