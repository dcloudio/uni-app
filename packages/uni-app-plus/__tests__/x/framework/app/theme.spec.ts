const setPageStyle = jest.fn()

jest.mock('../../../../src/service/framework/page/getCurrentPages', () => ({
  UniBasePageImpl: class {
    route: string = ''
    options: Map<string, string | null> = new Map()
    constructor() {
      this.route = ''
      this.options = new Map()
    }
    getParentPage() {
      return null
    }
    getDialogPages() {
      return []
    }
  },
  getAllPages: jest.fn(() => {
    return [
      {
        $page: {
          path: '/pages/tabBar/component',
        },
        setPageStyle: setPageStyle,
      },
    ]
  }),
}))

jest.mock('../../../../src/x/framework/app/tabBar', () => ({
  getTabBar: jest.fn(() => ({})),
}))

jest.mock('../../../../src/service/framework/page', () => ({
  definePage: jest.fn(),
}))

const mockInitRouteOptions = jest.fn()

jest.mock('../../../../src/service/framework/page/routeOptions', () => ({
  initRouteOptions: mockInitRouteOptions,
}))

const nativeApp = { id: 0, isDarkTheme: false }

jest.mock('../../../../src/x/framework/app/app', () => ({
  getNativeApp: jest.fn(() => nativeApp),
}))
;(globalThis as any).__VAPOR__ = true

import {
  createThemeSnapshots,
  getAppThemeFallbackOS,
  normalizePageStyles,
  normalizeTabBarStyles,
} from '../../../../src/x/framework/theme'

describe('test: getAppThemeFallbackOS', () => {
  it('test: getAppThemeFallbackOS1', () => {
    nativeApp.isDarkTheme = true

    expect(getAppThemeFallbackOS()).toBe('dark')
  })
  it('test: getAppThemeFallbackOS2', () => {
    nativeApp.isDarkTheme = false

    expect(getAppThemeFallbackOS()).toBe('light')
  })

  it('test: getAppThemeFallbackOS2', () => {
    nativeApp.isDarkTheme = true

    expect(getAppThemeFallbackOS()).toBe('dark')
  })
})

describe('test: getAppThemeFallbackOS in VDOM', () => {
  beforeEach(() => {
    ;(globalThis as any).__VAPOR__ = false
  })

  afterEach(() => {
    ;(globalThis as any).__VAPOR__ = true
  })

  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
  ])('returns appTheme %s', (appTheme, expected) => {
    uni.getAppBaseInfo = jest.fn(() => ({ appTheme })) as any

    expect(getAppThemeFallbackOS()).toBe(expected)
  })

  it.each(['light', 'dark'])(
    'returns osTheme %s when appTheme is auto',
    (osTheme) => {
      uni.getAppBaseInfo = jest.fn(() => ({ appTheme: 'auto' })) as any
      uni.getDeviceInfo = jest.fn(() => ({ osTheme })) as any

      expect(getAppThemeFallbackOS()).toBe(osTheme)
    }
  )
})

describe('test: normalizePageStyles', () => {
  it('should normalize page styles', () => {
    const pageStyle = {
      backgroundColor: '@bgColor',
      textColor: '@textColor',
      buttonColor: '@buttonColor',
    }
    const themeConfig = {
      dark: {
        bgColor: '#000',
        textColor: '#fff',
        buttonColor: '#f00',
      },
      light: {
        bgColor: '#fff',
        textColor: '#000',
        buttonColor: '#00f',
      },
    }
    const themeMode = 'dark'

    normalizePageStyles(pageStyle, themeConfig, themeMode)

    expect(pageStyle).toEqual({
      backgroundColor: '#000',
      textColor: '#fff',
      buttonColor: '#f00',
    })
  })
})

describe('test: normalizeTabBarStyles', () => {
  it('should normalize tab bar styles', () => {
    const tabBar = {
      backgroundColor: '@bgColor',
      textColor: '@textColor',
      buttonColor: '@buttonColor',
    }
    const themeConfig = {
      dark: {
        bgColor: '#000',
        textColor: '#fff',
        buttonColor: '#f00',
      },
      light: {
        bgColor: '#fff',
        textColor: '#000',
        buttonColor: '#00f',
      },
    }
    const themeMode = 'light'

    normalizeTabBarStyles(tabBar, themeConfig, themeMode)

    expect(tabBar).toEqual({
      backgroundColor: '#fff',
      textColor: '#000',
      buttonColor: '#00f',
    })
  })
})

describe('test: createThemeSnapshots', () => {
  const oldUniConfig = global.__uniConfig

  beforeAll(() => {
    global.__uniConfig = {
      realEntryPagePath: 'pages/index/index',
      getTabBarConfig: () => undefined,
    } as unknown as UniApp.UniConfig
  })

  afterAll(() => {
    global.__uniConfig = oldUniConfig
  })

  beforeEach(() => {
    mockInitRouteOptions.mockReset()
    delete (global.__uniConfig as any).pageSelectorBackgroundColor
  })

  it('only registers page and tabBar styles that differ between themes', () => {
    mockInitRouteOptions.mockImplementation((path: string) => ({
      path,
      meta:
        path === '/pages/index/index'
          ? {
              route: path,
              isQuit: true,
              backgroundColorContent: '@contentColor',
              navigationBarBackgroundColor: '@navigationColor',
              navigationBarTitleText: 'Theme test',
              navigationStyle: 'default',
              navigationBar: {
                titleText: 'Internal navigation metadata',
              },
            }
          : path === '/pages/detail/detail'
          ? {
              route: path,
              isQuit: false,
              navigationBarBackgroundColor: '@navigationColor',
              navigationBarTextStyle: 'black',
              navigationStyle: 'default',
            }
          : {
              route: path,
              backgroundColorContent: '#ffffff',
              navigationBarBackgroundColor: '#ffffff',
            },
    }))

    const snapshots = createThemeSnapshots(
      [
        {
          path: '/pages/index/index',
          meta: { route: 'pages/index/index' } as UniApp.PageRouteMeta,
        },
        {
          path: '/pages/detail/detail',
          meta: { route: 'pages/detail/detail' } as UniApp.PageRouteMeta,
        },
        {
          path: '/pages/static/static',
          meta: { route: 'pages/static/static' } as UniApp.PageRouteMeta,
        },
      ],
      {
        light: {
          contentColor: '#ffffff',
          navigationColor: '#eeeeee',
          iconPath: '/static/light.png',
        },
        dark: {
          contentColor: '#000000',
          navigationColor: '#111111',
          iconPath: '/static/dark.png',
        },
      },
      {
        color: '#999999',
        list: [
          {
            text: 'Home',
            iconPath: '@iconPath',
          },
        ],
      }
    )

    expect(snapshots).toEqual({
      pages: {
        'pages/index/index': {
          light: {
            backgroundColorContent: '#ffffff',
            navigationBarBackgroundColor: '#eeeeee',
            navigationBarTitleText: 'Theme test',
          },
          dark: {
            backgroundColorContent: '#000000',
            navigationBarBackgroundColor: '#111111',
            navigationBarTitleText: 'Theme test',
          },
          preserveDialogBackgroundColorContent: true,
        },
        'pages/detail/detail': {
          light: {
            navigationBarBackgroundColor: '#eeeeee',
            navigationBarTextStyle: 'black',
            navigationBarAutoBackButton: true,
          },
          dark: {
            navigationBarBackgroundColor: '#111111',
            navigationBarTextStyle: 'black',
            navigationBarAutoBackButton: true,
          },
        },
      },
      tabBar: {
        light: {
          list: [
            {
              text: 'Home',
              iconPath: '/static/light.png',
            },
          ],
        },
        dark: {
          list: [
            {
              text: 'Home',
              iconPath: '/static/dark.png',
            },
          ],
        },
      },
    })
    expect(mockInitRouteOptions).toHaveBeenCalledTimes(3)
    expect(mockInitRouteOptions).toHaveBeenNthCalledWith(
      1,
      '/pages/index/index',
      ''
    )
    expect(snapshots?.pages['pages/index/index'].light).not.toHaveProperty(
      'navigationBar'
    )
  })

  it('skips styles with identical resolved values', () => {
    mockInitRouteOptions.mockImplementation((path: string) => ({
      path,
      meta: {
        route: path,
        backgroundColorContent: '@contentColor',
      },
    }))

    expect(
      createThemeSnapshots(
        [{ path: 'pages/index/index', meta: {} as UniApp.PageRouteMeta }],
        {
          light: { contentColor: '#ffffff' },
          dark: { contentColor: '#ffffff' },
        },
        undefined
      )
    ).toBeUndefined()
  })

  it('does not register dynamic navigationStyle changes', () => {
    mockInitRouteOptions.mockImplementation((path: string) => ({
      path,
      meta: {
        route: path,
        navigationStyle: '@navigationStyle',
      },
    }))

    expect(
      createThemeSnapshots(
        [{ path: 'pages/index/index', meta: {} as UniApp.PageRouteMeta }],
        {
          light: { navigationStyle: 'default' },
          dark: { navigationStyle: 'custom' },
        },
        undefined
      )
    ).toBeUndefined()
  })

  it('supports page-only theme snapshots', () => {
    mockInitRouteOptions.mockImplementation((path: string) => ({
      path,
      meta: {
        route: path,
        backgroundColorContent: '@contentColor',
      },
    }))

    expect(
      createThemeSnapshots(
        [{ path: 'pages/index/index', meta: {} as UniApp.PageRouteMeta }],
        {
          light: { contentColor: '#ffffff' },
          dark: { contentColor: '#000000' },
        },
        undefined
      )
    ).toEqual({
      pages: {
        'pages/index/index': {
          light: { backgroundColorContent: '#ffffff' },
          dark: { backgroundColorContent: '#000000' },
          preserveDialogBackgroundColorContent: true,
        },
      },
    })
  })

  it('allows an explicit dialog page background to follow the theme', () => {
    mockInitRouteOptions.mockImplementation((path: string) => ({
      path,
      meta: {
        route: path,
        backgroundColorContent: '@contentColor',
      },
    }))

    expect(
      createThemeSnapshots(
        [
          {
            path: 'pages/index/index',
            meta: {
              backgroundColorContent: '@contentColor',
            } as UniApp.PageRouteMeta,
          },
        ],
        {
          light: { contentColor: '#ffffff' },
          dark: { contentColor: '#000000' },
        },
        undefined
      )
    ).toEqual({
      pages: {
        'pages/index/index': {
          light: { backgroundColorContent: '#ffffff' },
          dark: { backgroundColorContent: '#000000' },
        },
      },
    })
  })

  const route = 'pages/index/index'
  const colors = { light: '#f2f2f7', dark: '#191919' }
  const theme = { light: { bg: '#fff' }, dark: { bg: '#222' } }

  function backgroundSnapshots(
    selectors: object,
    backgroundColorContent?: string,
    themeConfig?: UniApp.ThemeJson
  ) {
    ;(global.__uniConfig as any).pageSelectorBackgroundColor = selectors
    const meta = { route, backgroundColorContent } as UniApp.PageRouteMeta
    mockInitRouteOptions.mockReturnValue({ meta: { ...meta } })
    return createThemeSnapshots([{ path: '/' + route, meta }], themeConfig)
      ?.pages[route]
  }

  it('没有 theme.json 时全局 page 只注册一份，路由不重复保存背景', () => {
    ;(global.__uniConfig as any).pageSelectorBackgroundColor = {
      global: colors,
    }
    const routes = Array.from({ length: 100 }, (_, i) => ({
      path: '/pages/' + i,
      meta: { route: 'pages/' + i } as UniApp.PageRouteMeta,
    }))
    expect(createThemeSnapshots(routes)).toEqual({
      globalBackgroundColorContent: colors,
      pages: {},
    })
    expect(mockInitRouteOptions).not.toHaveBeenCalled()
  })

  it('固定页面背景阻止全局动态背景覆盖', () => {
    expect(
      backgroundSnapshots({
        global: colors,
        pages: { [route]: { light: '#abc', dark: '#abc' } },
      })
    ).toEqual({ light: {}, dark: {}, ignoreGlobalBackgroundColorContent: true })
  })

  it('覆盖变量产生的全局背景变化只属于普通页', () => {
    expect(
      backgroundSnapshots({
        global: colors,
        pages: { [route]: { inherited: { dark: '#555' } } },
      })
    ).toEqual({
      light: { backgroundColorContent: colors.light },
      dark: { backgroundColorContent: '#555' },
      preserveDialogBackgroundColorContent: true,
    })
  })

  it('页面 page 同时覆盖普通页和弹窗的主题配置', () => {
    expect(
      backgroundSnapshots(
        { global: colors, pages: { [route]: { light: '#abc', dark: '#123' } } },
        '@bg',
        theme
      )
    ).toEqual({
      light: { backgroundColorContent: '#abc' },
      dark: { backgroundColorContent: '#123' },
    })
  })

  it('全局 page 优先于页面 @变量，弹窗仍使用页面 @变量', () => {
    expect(backgroundSnapshots({ global: colors }, '@bg', theme)).toEqual({
      light: {
        dialogBackgroundColorContent: '#fff',
      },
      dark: {
        dialogBackgroundColorContent: '#222',
      },
    })
  })

  it('普通页固定背景时只更新有主题差异的弹窗', () => {
    const fixed = { light: '#abc', dark: '#abc' }
    expect(backgroundSnapshots({ global: fixed }, '@bg', theme)).toEqual({
      light: { dialogBackgroundColorContent: '#fff' },
      dark: { dialogBackgroundColorContent: '#222' },
    })
    expect(
      backgroundSnapshots({ pages: { [route]: fixed } }, '@bg', theme)
    ).toBeUndefined()
  })

  it('页面仅声明暗色背景时，浅色分别恢复全局 page 和弹窗透明底色', () => {
    expect(
      backgroundSnapshots({
        global: colors,
        pages: { [route]: { dark: '#123' } },
      })
    ).toEqual({
      light: {
        backgroundColorContent: colors.light,
        dialogBackgroundColorContent: 'transparent',
      },
      dark: {
        backgroundColorContent: '#123',
        dialogBackgroundColorContent: '#123',
      },
    })
  })

  it('单侧主题选择器切回时恢复页面静态配置', () => {
    expect(backgroundSnapshots({ global: { dark: '#123' } }, '#abc')).toEqual({
      light: { backgroundColorContent: '#abc' },
      dark: { backgroundColorContent: '#123' },
      preserveDialogBackgroundColorContent: true,
    })
  })

  it('仅浅色声明全局 page 背景时，暗色恢复默认底色', () => {
    ;(global.__uniConfig as any).pageSelectorBackgroundColor = {
      global: { light: '#abc' },
    }
    expect(
      createThemeSnapshots([
        { path: '/' + route, meta: { route } as UniApp.PageRouteMeta },
      ])
    ).toEqual({
      globalBackgroundColorContent: { light: '#abc', dark: null },
      pages: {},
    })
  })

  it('页面仅声明暗色背景时，浅色恢复原生默认底色和弹窗透明底色', () => {
    expect(
      backgroundSnapshots({ pages: { [route]: { dark: '#123' } } })
    ).toEqual({
      light: {
        backgroundColorContent: null,
        dialogBackgroundColorContent: 'transparent',
      },
      dark: {
        backgroundColorContent: '#123',
        dialogBackgroundColorContent: '#123',
      },
    })
  })

  it('页面 page 固定背景屏蔽全局 @变量，仍保留导航栏主题更新', () => {
    ;(global.__uniConfig as any).pageSelectorBackgroundColor = {
      pages: { [route]: { light: '#abc', dark: '#abc' } },
    }
    mockInitRouteOptions.mockReturnValue({
      meta: {
        backgroundColorContent: '@bg',
        navigationBarBackgroundColor: '@bg',
      },
    })
    expect(
      createThemeSnapshots(
        [{ path: '/' + route, meta: { route } as UniApp.PageRouteMeta }],
        theme
      )?.pages[route]
    ).toEqual({
      light: { navigationBarBackgroundColor: '#fff' },
      dark: { navigationBarBackgroundColor: '#222' },
    })
  })

  it('supports tabBar-only theme snapshots', () => {
    mockInitRouteOptions.mockImplementation((path: string) => ({
      path,
      meta: { route: path, backgroundColorContent: '#ffffff' },
    }))

    expect(
      createThemeSnapshots(
        [{ path: 'pages/index/index', meta: {} as UniApp.PageRouteMeta }],
        {
          light: { tabBarColor: '#ffffff' },
          dark: { tabBarColor: '#000000' },
        },
        { backgroundColor: '@tabBarColor' }
      )
    ).toEqual({
      pages: {},
      tabBar: {
        light: { backgroundColor: '#ffffff' },
        dark: { backgroundColor: '#000000' },
      },
    })
  })
})
