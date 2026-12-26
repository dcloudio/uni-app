import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import {
  compileFrameworkTsx,
  evaluateFramework,
  jsxRuntime,
} from './utils/frameworkTsx'

jest.mock('@vue/shared', () =>
  jest.requireActual(
    '../../uni-cli-shared/lib/dom2/web/@vue/shared/dist/shared.cjs.js'
  )
)

const root = path.resolve(__dirname, '../../..')
describe('框架 TSX 动态行为', () => {
  let dom: any, vue: any, vaporVue: any, vdomVue: any, jsx: any
  const globals = new Map<string, any>(),
    apps: any[] = []
  beforeAll(async () => {
    const { JSDOM } = jest.requireActual('jsdom')
    dom = new JSDOM('<!doctype html><body></body>', {
      url: 'http://localhost/',
    })
    for (const name of [
      'window',
      'history',
      'document',
      'Node',
      'Element',
      'HTMLElement',
      'SVGElement',
      'Text',
      'Comment',
      'ShadowRoot',
      'ResizeObserver',
    ]) {
      globals.set(name, (global as any)[name])
      ;(global as any)[name] = dom.window[name]
    }
    for (const name of [
      '__X__',
      '__VAPOR__',
      '__NODE_JS__',
      '__UNI_FEATURE_WXS__',
      '__UNI_FEATURE_PAGES__',
      '__UNI_FEATURE_TABBAR__',
      '__UNI_FEATURE_NAVIGATIONBAR__',
      '__UNI_FEATURE_NAVIGATIONBAR_BUTTONS__',
      '__UNI_FEATURE_NAVIGATIONBAR_SEARCHINPUT__',
      '__UNI_FEATURE_NAVIGATIONBAR_TRANSPARENT__',
      '__UNI_FEATURE_TABBAR_MIDBUTTON__',
      '__UNI_FEATURE_PULL_DOWN_REFRESH__',
      '__UNI_FEATURE_RESPONSIVE__',
      '__UNI_FEATURE_TOPWINDOW__',
      '__UNI_FEATURE_LEFTWINDOW__',
      '__UNI_FEATURE_RIGHTWINDOW__',
      '__uniConfig',
      '__uniRoutes',
      'UniServiceJSBridge',
    ]) {
      globals.set(name, (global as any)[name])
      ;(global as any)[name] = true
    }
    global.__NODE_JS__ = false
    global.__UNI_FEATURE_WXS__ = false
    vue = jest.requireActual(
      path.join(root, 'packages/uni-h5-vue/dist-x-vapor/vue.runtime.cjs.js')
    )
    vaporVue = vue
    // 非 Vapor 使用发行中的 VDOM runtime 和配套 shared，不能用 Vapor 内置的 VDOM 互操作来代替。
    vdomVue = evaluateFramework(
      fs.readFileSync(
        path.join(root, 'packages/uni-h5-vue/dist-x/vue.runtime.cjs.js'),
        'utf8'
      ),
      {
        '@vue/shared': jest.requireActual('@vue/shared'),
        '@dcloudio/uni-shared': jest.requireActual(
          '../../uni-shared/dist/uni-shared.cjs.js'
        ),
      }
    )
    jsx = evaluateFramework(fs.readFileSync(jsxRuntime, 'utf8'), { vue })
  })
  beforeEach(() => {
    vue = vaporVue
  })
  afterEach(() => {
    apps.splice(0).forEach((app) => app.unmount())
    document.body.innerHTML = ''
    global.ResizeObserver = globals.get('ResizeObserver')
  })
  afterAll(() => {
    dom.window.close()
    for (const [k, v] of globals) (global as any)[k] = v
  })
  function load(file: string, vapor: boolean, imports: Record<string, any>) {
    const defineSystemComponent = (options: any) => {
      options.__reserved = true
      if (vapor) {
        const setup = options.setup
        options.setup = (...args: any[]) => {
          const result = setup(...args)
          return typeof result === 'function' ? result() : result
        }
        return vue.defineVaporComponent(options)
      }
      return vue.defineComponent(options)
    }
    return evaluateFramework(compileFrameworkTsx(file, vapor), {
      vue,
      '/vue-jsx/vapor': jsx,
      '@dcloudio/uni-components': {
        defineSystemComponent,
        ...imports['@dcloudio/uni-components'],
      },
      '@vue/shared': jest.requireActual(
        '../../uni-cli-shared/lib/dom2/web/@vue/shared/dist/shared.cjs.js'
      ),
      ...Object.fromEntries(
        Object.entries(imports).filter(
          ([k]) => k !== '@dcloudio/uni-components'
        )
      ),
    }).default
  }
  function mount(Component: any, vapor: boolean) {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const app = (vapor ? vue.createVaporApp : vue.createApp)(Component)
    apps.push(app)
    app.mount(host)
    return host
  }
  function stub(vapor: boolean, name: string) {
    return vapor
      ? vue.defineVaporComponent({
          setup() {
            return document.createElement(name)
          },
        })
      : vue.defineComponent({
          setup() {
            return () => vue.h(name)
          },
        })
  }

  test('Toast 图标在组件作用域外重新计算时不产生渲染警告', () => {
    const successGlyph = '\uea08'
    const errorGlyph = '\uea0b'
    const { createToastIcon } = evaluateFramework(
      compileFrameworkTsx('../../service/api/ui/popup/toast-vapor', true),
      {
        vue,
        '/vue-jsx/vapor': jsx,
        '@dcloudio/uni-components': {},
        '@dcloudio/uni-core': {
          ICON_FONT_SUCCESS_NO_CIRCLE: successGlyph,
          ICON_FONT_WARN: errorGlyph,
        },
      }
    )
    const icon = vue.ref('success')
    const node = vue.computed(() => createToastIcon(icon.value))
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      expect(node.value.textContent).toBe(successGlyph)
      icon.value = 'error'
      expect(node.value.textContent).toBe(errorGlyph)
      expect(node.value.classList.contains('uni-icon-font')).toBe(true)
      expect(node.value.style.fontSize).toBe('36px')
      icon.value = 'loading'
      expect(node.value.classList.contains('uni-loading')).toBe(true)
      icon.value = 'none'
      expect(node.value).toBeNull()
      expect(warn).not.toHaveBeenCalled()
    } finally {
      warn.mockRestore()
    }
  })

  test.each([true, false])(
    '导航栏标题、loading、搜索与按钮保持动态更新（Vapor=%s）',
    async (vapor) => {
      vue = vapor ? vaporVue : vdomVue
      global.__VAPOR__ = vapor
      const navigationBar = vue.reactive({
        titleText: '标题',
        type: 'default',
        titleColor: '#000',
        buttons: [
          { text: '按钮', float: 'right' },
          { text: '选择', float: 'left', type: 'none', select: true },
          {
            text: '自定义颜色',
            float: 'right',
            type: 'none',
            select: true,
            color: '#123456',
          },
        ],
      })
      const Component = load('page/pageHead', vapor, {
        './navigationBarLoading-vapor': {
          NavigationBarLoading: stub(vapor, 'loading-stub'),
        },
        '@dcloudio/uni-components': { Input: stub(vapor, 'input-stub') },
        '../../../../../uni-components/src/vue/loading': {
          default: stub(vapor, 'loading-stub'),
        },
        '@dcloudio/uni-platform': { getRealPath: (s: string) => s },
        '@dcloudio/uni-core': {
          createSvgIconVNode: evaluateFramework(
            fs.readFileSync(
              path.join(root, 'packages/uni-core/src/helpers/icon-vdom.ts'),
              'utf8'
            ),
            { vue }
          ).createSvgIcon,
          ICON_PATH_BACK: 'back',
          ICON_PATH_CLOSE: 'close',
          ICON_PATH_SEARCH: 'search',
          ICON_FONT_BACK: '\ue601',
          ICON_FONT_CLOSE: '\ue650',
          ICON_FONT_SEARCH: '\uea23',
          invokeHook: jest.fn(),
        },
        '@dcloudio/uni-shared': {},
        '../../setup/provide': {
          usePageMeta: () => ({ navigationBar, isQuit: false }),
        },
        './transparent': {
          usePageHeadTransparentBackgroundColor: (color: string) => color,
        },
        '../../../helpers/theme': {
          useTheme: (x: any) => x,
          parseTheme: (x: any) => x,
        },
      })
      const host = mount(Component, vapor)
      expect(host.querySelector('.uni-page-head__title')!.textContent).toBe(
        '标题'
      )
      const backPath = host.querySelector(
        '.uni-page-head-hd > .uni-page-head-btn > svg path'
      )!
      expect(backPath.getAttribute('fill')).toBe('none')
      expect(backPath.getAttribute('stroke-width')).toBe('2')
      expect(
        host.querySelector('.uni-page-head-btn-select .uni-icon-font')!
          .textContent
      ).toBe('\ue601')
      const selectIcon = host.querySelector<HTMLElement>(
        '.uni-page-head-hd .uni-page-head-btn-select .uni-icon-font'
      )!
      const customSelectIcon = host.querySelector<HTMLElement>(
        '.uni-page-head-ft .uni-page-head-btn-select .uni-icon-font'
      )!
      expect(selectIcon.style.color.toLowerCase()).toBe('currentcolor')
      expect(customSelectIcon.style.color.toLowerCase()).toBe('currentcolor')
      expect((customSelectIcon.parentElement as HTMLElement).style.color).toBe(
        'rgb(18, 52, 86)'
      )
      for (const color of ['#ffffff', '#000000']) {
        navigationBar.titleColor = color
        await vue.nextTick()
        expect(backPath.getAttribute('stroke')).toBe(color)
        expect(
          host.querySelector<HTMLElement>('.uni-page-head')!.style.color
        ).toBe(color === '#ffffff' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)')
        expect(selectIcon.style.color.toLowerCase()).toBe('currentcolor')
        expect(
          (customSelectIcon.parentElement as HTMLElement).style.color
        ).toBe('rgb(18, 52, 86)')
      }
      navigationBar.titleText = '新标题'
      await vue.nextTick()
      expect(host.querySelector('.uni-page-head__title')!.textContent).toBe(
        '新标题'
      )
      expect(host.querySelector('.uni-placeholder')).not.toBeNull()
      for (const type of ['transparent', 'float']) {
        navigationBar.type = type
        await vue.nextTick()
        expect(host.querySelector('.uni-placeholder')).toBeNull()
        expect(
          host
            .querySelector('uni-page-head')!
            .getAttribute('uni-page-head-type')
        ).toBe(type)
      }
      navigationBar.type = 'default'
      await vue.nextTick()
      expect(host.querySelector('.uni-placeholder')).not.toBeNull()
      navigationBar.loading = true
      await vue.nextTick()
      expect(
        host.querySelector(vapor ? 'loading-stub' : '.uni-loading')
      ).not.toBeNull()
      navigationBar.loading = false
      await vue.nextTick()
      expect(host.querySelector('.uni-page-head__title')!.textContent).toBe(
        '新标题'
      )
      navigationBar.searchInput = {
        placeholder: '搜索',
        disabled: true,
        align: 'left',
      }
      await vue.nextTick()
      expect(host.querySelector('input-stub')).not.toBeNull()
      expect(
        host.querySelector('.uni-page-head-search')!.textContent
      ).toContain('搜索')
      const disabledInput = host.querySelector('input-stub')
      navigationBar.searchInput.disabled = false
      await vue.nextTick()
      expect(host.querySelector('input-stub')).not.toBe(disabledInput)
      delete navigationBar.searchInput
      await vue.nextTick()
      expect(host.querySelector('.uni-page-head-search')).toBeNull()
      expect(host.querySelector('.uni-page-head__title')!.textContent).toBe(
        '新标题'
      )
    }
  )

  test.each([true, false])(
    'TabBar 列表增删、徽标更新保留已有节点（Vapor=%s）',
    async (vapor) => {
      vue = vapor ? vaporVue : vdomVue
      const tabBar = vue.reactive({
        position: 'bottom',
        shown: true,
        height: '50px',
        borderStyle: 'rgba(255, 255, 255, 0.33)',
        list: [
          { pagePath: 'a', text: 'A' },
          { pagePath: 'b', text: 'B' },
        ],
      })
      const route = vue.reactive({
        path: '/a',
        meta: { isTabBar: true, route: 'a' },
      })
      global.__uniRoutes = [{ alias: '/a' }] as any
      const Component = load('layout/tabBar', vapor, {
        'vue-router': { useRoute: () => route },
        '@dcloudio/uni-core': {
          updatePageCssVar: jest.fn(),
          invokeHook: jest.fn(),
        },
        '@dcloudio/uni-api': {},
        '@dcloudio/uni-shared': {},
        '../../../platform': { getRealPath: (s: string) => s },
        '../../setup/state': { useTabBar: () => tabBar },
        '../../../service/api/base/canIUse': {},
        '../../../service/api/ui/loadFontFace': {},
        '../../../helpers/cssVar': { normalizeWindowBottom: (x: any) => x },
      })
      const host = mount(Component, vapor)
      const first = host.querySelector('.uni-tabbar__item')
      const border = host.querySelector<HTMLElement>('.uni-tabbar-border')!
      expect(border.style.backgroundColor).toBe('rgba(255, 255, 255, 0.33)')
      tabBar.borderStyle = '@missing'
      await vue.nextTick()
      expect(border.style.backgroundColor).toBe('rgba(0, 0, 0, 0.33)')
      tabBar.borderStyle = 'black'
      await vue.nextTick()
      expect(border.style.backgroundColor).toBe('rgba(0, 0, 0, 0.33)')
      tabBar.borderColor = '#123456'
      await vue.nextTick()
      expect(border.style.backgroundColor).toBe('rgb(18, 52, 86)')
      const placeholder = host.querySelector('.uni-placeholder') as HTMLElement
      expect(placeholder.style.height).toBe('50px')
      tabBar.height = '60px'
      await vue.nextTick()
      expect(placeholder.style.height).toBe('60px')
      tabBar.list[0].text = '修改'
      await vue.nextTick()
      expect(host.querySelector('.uni-tabbar__item')).toBe(first)
      expect(first!.textContent).toContain('修改')
      tabBar.list.push({ pagePath: 'c', text: 'C' })
      await vue.nextTick()
      expect(host.querySelectorAll('.uni-tabbar__item')).toHaveLength(3)
      expect(host.querySelector('.uni-tabbar__item')).toBe(first)
      const style = document.createElement('style')
      style.textContent = fs.readFileSync(
        path.join(__dirname, '../style/framework/tabBar.css'),
        'utf8'
      )
      document.head.appendChild(style)
      try {
        const color = 'rgb(250, 81, 81)'
        tabBar.list[0].redDot = true
        await vue.nextTick()
        const dot = first!.querySelector('.uni-tabbar__reddot')!
        expect(window.getComputedStyle(dot).backgroundColor).toBe(color)
        tabBar.list[0].badge = '2'
        await vue.nextTick()
        const badge = first!.querySelector('.uni-tabbar__badge')!
        expect(badge.textContent).toBe('2')
        expect(window.getComputedStyle(badge).backgroundColor).toBe(color)
      } finally {
        style.remove()
      }
      tabBar.list.pop()
      tabBar.midButton = { text: '中间按钮' }
      await vue.nextTick()
      const middle = host.querySelector('.uni-tabbar__mid')!
      expect(host.querySelectorAll('.uni-tabbar__item')).toHaveLength(3)
      tabBar.midButton.text = '更新按钮'
      await vue.nextTick()
      expect(host.querySelector('.uni-tabbar__mid')).toBe(middle)
      expect(middle.parentElement!.textContent).toContain('更新按钮')
      tabBar.list[0].visible = false
      await vue.nextTick()
      expect(host.querySelector('.uni-tabbar__mid')).toBeNull()
    }
  )
  test.each([true, false])(
    '页面正文保留刷新事件、安全区和响应式内容（Vapor=%s）',
    async (vapor) => {
      vue = vapor ? vaporVue : vdomVue
      global.__VAPOR__ = vapor
      global.__UNI_FEATURE_PULL_DOWN_REFRESH__ = true
      const meta = vue.reactive({
        route: 'pages/body',
        enablePullDownRefresh: true,
        disableScroll: false,
        navigationBar: { style: 'custom' },
      })
      const onTouchstart = jest.fn()
      const onElement = jest.fn()
      const background = jest.fn()
      let refreshRef: any
      let resize: () => void
      const safeArea = jest.fn(() => ({ top: 1, left: 2, right: 3, bottom: 4 }))
      const observe = jest.fn()
      const disconnect = jest.fn()
      if (vapor) {
        global.ResizeObserver = class {
          observe = observe
          disconnect = disconnect
          unobserve = jest.fn()
          constructor(callback: ResizeObserverCallback) {
            resize = () => callback([], this)
          }
        }
      }
      const Component = load('page/pageBody', vapor, {
        '@dcloudio/uni-components': {
          ResizeSensor: vue.defineComponent({
            props: ['onResize'],
            setup(props: any) {
              resize = props.onResize
              return () => vue.h('resize-stub')
            },
          }),
        },
        '../../setup/provide': { usePageMeta: () => meta },
        './page-refresh/component.vue': {
          default: stub(vapor, 'refresh-stub'),
        },
        './page-refresh': {
          usePageRefresh: (ref: any, explicitMeta?: any) => {
            expect(explicitMeta).toBe(vapor ? meta : undefined)
            refreshRef = ref
            return { onTouchstart }
          },
        },
        '../../../helpers/safeArea': { getSafeAreaInsets: safeArea },
        '../../../helpers/useBackgroundColorContent': {
          useBackgroundColorContent: background,
        },
      })
      Component.__scopeId = 'data-v-page-body'
      const text = vue.ref('正文')
      const slotTemplate = vapor ? vue.template('<span></span>') : undefined
      const Parent = vapor
        ? vue.defineVaporComponent({
            setup: () =>
              Component(
                meta,
                () => {
                  const element = slotTemplate()
                  vue.renderEffect(() => {
                    element.textContent = text.value
                  })
                  return element
                },
                { style: { color: 'red' }, onElement }
              )(),
          })
        : vue.defineComponent({
            setup: () => () =>
              vue.h(Component, null, {
                default: () => vue.h('span', null, text.value),
              }),
          })
      const host = mount(Parent, vapor)
      await vue.nextTick()
      const body = host.querySelector('uni-page-body') as HTMLElement
      const wrapper = host.querySelector(
        'uni-page-wrapper'
      ) as HTMLElement | null
      const scrollContainer = vapor ? body : wrapper!
      expect(!!wrapper).toBe(!vapor)
      expect(host.querySelector('uni-page')).toBeNull()
      expect(body.textContent).toBe('正文')
      const resizeStub = host.querySelector('resize-stub')
      if (vapor) {
        expect(resizeStub).toBeNull()
        expect(observe).toHaveBeenCalledWith(body)
        expect(body.getAttribute('data-page')).toBe(meta.route)
        expect(body.style.color).toBe('red')
        expect(onElement).toHaveBeenCalledWith(body)
        expect(background).toHaveBeenCalledWith(
          meta,
          expect.objectContaining({ value: body })
        )
        meta.disableScroll = true
        await vue.nextTick()
        expect(body.style.overflowY).toBe('hidden')
        meta.disableScroll = false
        await vue.nextTick()
        expect(body.style.overflowY).not.toBe('hidden')
      } else {
        expect(resizeStub?.parentElement).toBe(scrollContainer)
      }
      const slotElement = host.querySelector('uni-page-body span')!
      expect(slotElement.hasAttribute('data-v-page-body-s')).toBe(!vapor)
      text.value = '更新正文'
      await vue.nextTick()
      expect(slotElement.textContent).toBe('更新正文')
      expect(refreshRef.value).toBeTruthy()
      resize!()
      expect(safeArea).toHaveBeenCalledWith(scrollContainer)
      for (const [side, value] of Object.entries({
        top: 1,
        left: 2,
        right: 3,
        bottom: 4,
      })) {
        expect(
          scrollContainer.style.getPropertyValue(
            `--uni-safe-area-inset-${side}`
          )
        ).toBe(`${value}px`)
      }
      scrollContainer.dispatchEvent(new window.Event('touchstart'))
      expect(onTouchstart).toHaveBeenCalledTimes(1)
      meta.enablePullDownRefresh = false
      await vue.nextTick()
      scrollContainer.dispatchEvent(new window.Event('touchstart'))
      expect(onTouchstart).toHaveBeenCalledTimes(1)
      meta.enablePullDownRefresh = true
      await vue.nextTick()
      scrollContainer.dispatchEvent(new window.Event('touchstart'))
      expect(onTouchstart).toHaveBeenCalledTimes(2)
      if (vapor) {
        apps.pop().unmount()
        expect(disconnect).toHaveBeenCalledTimes(1)
      }
    }
  )

  test('非蒸汽页面关闭下拉刷新功能时，正文仍能响应禁滚配置', async () => {
    vue = vdomVue
    global.__VAPOR__ = false
    global.__UNI_FEATURE_PULL_DOWN_REFRESH__ = false
    const meta = vue.reactive({ disableScroll: true })
    const usePageRefresh = jest.fn()
    const Component = load('page/pageBody', false, {
      '@dcloudio/uni-components': {
        ResizeSensor: stub(false, 'resize-stub'),
      },
      '../../setup/provide': { usePageMeta: () => meta },
      './page-refresh/component.vue': { default: stub(false, 'refresh-stub') },
      './page-refresh': { usePageRefresh },
      '../../../helpers/safeArea': {},
    })
    const style = document.createElement('style')
    style.textContent = fs.readFileSync(
      path.join(root, 'packages/uni-h5/style/framework/base.css'),
      'utf8'
    )
    document.head.appendChild(style)
    try {
      const host = mount(
        vue.defineComponent({
          setup: () => () => vue.h('uni-app', null, [vue.h(Component)]),
        }),
        false
      )
      const body = host.querySelector('uni-page-body')!
      expect(body.hasAttribute('data-disable-scroll')).toBe(true)
      expect(window.getComputedStyle(body).overflow).toBe('hidden')
      expect(usePageRefresh).not.toHaveBeenCalled()

      meta.disableScroll = false
      await vue.nextTick()
      expect(body.hasAttribute('data-disable-scroll')).toBe(false)
      expect(window.getComputedStyle(body).overflow).not.toBe('hidden')
    } finally {
      style.remove()
      global.__UNI_FEATURE_PULL_DOWN_REFRESH__ = true
    }
  })

  test('页面背景按 bodyRef 隔离，挂载前和主题更新时不写共享 body', async () => {
    const previous = document.body.style.getPropertyValue(
      '--background-color-content'
    )
    document.body.style.setProperty('--background-color-content', 'shared-body')
    const themeCallbacks: (() => void)[] = []
    let dark = false
    const { useBackgroundColorContent } = evaluateFramework(
      fs.readFileSync(
        path.join(
          root,
          'packages/uni-h5/src/helpers/useBackgroundColorContent.ts'
        ),
        'utf8'
      ),
      {
        vue,
        './theme': {
          onThemeChange: (callback: () => void) =>
            themeCallbacks.push(callback),
          parseTheme: ({ backgroundColorContent }: any) => ({
            backgroundColorContent:
              backgroundColorContent === '@first'
                ? dark
                  ? '#111111'
                  : '#eeeeee'
                : backgroundColorContent,
          }),
        },
      }
    )
    const firstMeta = vue.reactive({ backgroundColorContent: '@first' })
    const secondMeta = vue.reactive({ backgroundColorContent: 'blue' })
    const Component = vue.defineVaporComponent({
      setup() {
        return [firstMeta, secondMeta].map((meta: any) => {
          const bodyRef = vue.ref(null)
          useBackgroundColorContent(meta, bodyRef)
          expect(
            document.body.style.getPropertyValue('--background-color-content')
          ).toBe('shared-body')
          const element = document.createElement('uni-page-body')
          bodyRef.value = element
          return element
        })
      },
    })
    try {
      const host = mount(Component, true)
      await vue.nextTick()
      const [first, second] = Array.from(
        host.querySelectorAll('uni-page-body')
      ) as HTMLElement[]
      const color = (element: HTMLElement) =>
        element.style.getPropertyValue('--background-color-content')
      expect(color(first)).toBe('#eeeeee')
      expect(color(second)).toBe('blue')
      dark = true
      themeCallbacks.forEach((callback) => callback())
      expect(color(first)).toBe('#111111')
      expect(color(second)).toBe('blue')
      secondMeta.backgroundColorContent = 'red'
      await vue.nextTick()
      expect(color(first)).toBe('#111111')
      expect(color(second)).toBe('red')
      firstMeta.backgroundColorContent = ''
      await vue.nextTick()
      expect(color(first)).toBe('transparent')
      expect(color(document.body)).toBe('shared-body')

      const Legacy = vue.defineVaporComponent({
        setup() {
          useBackgroundColorContent({ backgroundColorContent: 'green' })
          return document.createElement('aside')
        },
      })
      mount(Legacy, true)
      expect(color(document.body)).toBe('green')
    } finally {
      if (previous) {
        document.body.style.setProperty('--background-color-content', previous)
      } else {
        document.body.style.removeProperty('--background-color-content')
      }
    }
  })

  test('Web Vapor 缓存的页面捕获内置图片错误并在重试成功时恢复', async () => {
    const usePageBody = load('page/pageBody', true, {
      '@dcloudio/uni-components': { ResizeSensor: stub(true, 'resize-stub') },
      './page-refresh/component.vue': stub(true, 'refresh-stub'),
      './page-refresh': { usePageRefresh: () => null },
      '../../../helpers/safeArea': {},
      '../../../helpers/useBackgroundColorContent': {
        useBackgroundColorContent: () => {},
      },
    })
    const route = vue.ref('a')
    const Page = vue.defineVaporComponent({
      setup() {
        const image = document.createElement('img')
        image.setAttribute('uni-image', '')
        return usePageBody({ route: route.value }, () => image)()
      },
    })
    const host = mount(
      vue.defineVaporComponent({
        setup: () =>
          vue.createComponent(
            vue.VaporKeepAlive,
            { matchBy: 'key' },
            {
              default: () =>
                vue.createDynamicComponent(
                  () => vue.createComponent(Page),
                  null,
                  null,
                  33 /* SINGLE_ROOT | SLOT_ROOT */,
                  () => route.value
                ),
            }
          ),
      }),
      true
    )
    await vue.nextTick()
    const image = host.querySelector('img')!
    const nativeImage = document.createElement('img')
    nativeImage.src = '/missing.png'
    image.after(nativeImage)
    const pageBody = image.closest('uni-page-body')!
    const listen = jest.spyOn(pageBody, 'addEventListener')
    for (const src of [null, '']) {
      if (src !== null) image.setAttribute('src', src)
      image.dispatchEvent(new dom.window.Event('error'))
      expect(image.hasAttribute('uni-image-error')).toBe(false)
    }
    expect(listen).not.toHaveBeenCalled()
    image.src = '/missing.png'
    const onLoad = jest.fn((event: Event) => {
      expect(image.hasAttribute('uni-image-error')).toBe(false)
      event.stopImmediatePropagation()
    })
    image.addEventListener('load', onLoad, true)
    const onError = jest.fn()
    image.addEventListener('error', onError)
    route.value = 'b'
    await vue.nextTick()
    expect(image.isConnected).toBe(false)
    nativeImage.dispatchEvent(new dom.window.Event('error'))
    expect(nativeImage.hasAttribute('uni-image-error')).toBe(false)
    image.dispatchEvent(new dom.window.Event('error'))
    image.dispatchEvent(new dom.window.Event('error'))
    expect(onError).toHaveBeenCalledTimes(2)
    expect(image.hasAttribute('uni-image-error')).toBe(true)
    route.value = 'a'
    await vue.nextTick()
    expect(host.querySelector('img')).toBe(image)
    image.src = '/valid.png'
    image.dispatchEvent(new dom.window.Event('load'))
    expect(onLoad).toHaveBeenCalledTimes(1)
    expect(image.hasAttribute('uni-image-error')).toBe(false)
  })

  test.each([undefined, 'custom', 'default'])(
    '普通和系统弹页不显示导航栏，普通页面保留导航栏（navigationStyle=%s）',
    async (navigationStyle) => {
      Object.assign(global, {
        __VAPOR__: true,
        __UNI_FEATURE_NAVIGATIONBAR__: true,
        __UNI_FEATURE_PULL_DOWN_REFRESH__: false,
        __uniRoutes: [
          {
            path: '/dialog',
            meta: {
              navigationBar: { type: 'default', style: navigationStyle },
            },
          },
        ],
      })
      const instances: any[] = []
      const usePageBody = load('page/pageBody', true, {
        '@dcloudio/uni-components': { ResizeSensor: stub(true, 'resize-stub') },
        './page-refresh/component.vue': {},
        './page-refresh': {},
        '../../../helpers/safeArea': {},
        '../../../helpers/useBackgroundColorContent': {
          useBackgroundColorContent: () => {},
        },
      })
      let dialogId = 10
      const Component = load('page/index-vapor', true, {
        './dialogPageRenderer-vapor': { dialogPageRenderer: vue.ref(null) },
        '../../setup/provide': {
          providePageMeta: () =>
            vue.reactive({ route: 'parent', navigationBar: {} }),
          usePageRoute: () => ({ query: {} }),
        },
        '../../../helpers/useDocumentTitle': {
          useDocumentTitle: () => instances.push(vue.getCurrentInstance()),
        },
        '../../../helpers/useBackgroundColorContent': {
          useBackgroundColorContent: () => {},
        },
        '../../../helpers/dom': { getStateId: () => 1 },
        '../../../helpers/pageBody': { usePageBodyScrollPosition: () => {} },
        '../../setup/page': { createDialogPageId: () => ++dialogId },
        '@dcloudio/uni-core': {
          SYSTEM_DIALOG_TAG: 'system-dialog',
          isDialogPageInstance: (instance: any) =>
            !!instance.attrs['data-type'],
          isNormalDialogPageInstance: (instance: any) =>
            instance.attrs['data-type'] === 'dialog',
          isSystemDialogPageInstance: (instance: any) =>
            instance.attrs['data-type'] === 'system-dialog',
        },
        './pageHead-vapor': { default: stub(true, 'uni-page-head') },
        './pageBody-vapor': { default: usePageBody },
      })
      Component.__uniPageComponent = stub(true, 'dialog-content')
      const firstDialog = {},
        secondDialog = {}
      const parentInstance = {
        $dialogPages: vue.ref([firstDialog]),
        $systemDialogPages: vue.ref([secondDialog]),
      }
      const Parent = vue.defineVaporComponent({
        setup() {
          vue.provide('parentInstance', parentInstance)
          return ['dialog', 'system-dialog', undefined].map((type, index) =>
            vue.createComponent(Component, () => ({
              route: '/dialog',
              'data-type': type,
              class: `dialog-${index}`,
              style: {
                '--uni-dialog-page-index': index,
              },
            }))
          )
        },
      })
      const host = mount(Parent, true)
      await vue.nextTick()
      const bodies = host.querySelectorAll('uni-page-body')
      expect(bodies).toHaveLength(3)
      expect(host.querySelector('uni-page')).toBeNull()
      expect(host.querySelector('uni-page-wrapper')).toBeNull()
      for (const [index, type] of ['dialog', 'system-dialog'].entries()) {
        const body = bodies[index] as HTMLElement
        expect(body.getAttribute('data-page')).toBe('/dialog')
        expect(body.getAttribute('data-type')).toBe(type)
        expect(body.classList.contains(`dialog-${index}`)).toBe(true)
        expect(body.style.getPropertyValue('--uni-dialog-page-index')).toBe(
          String(index)
        )
        expect(body.querySelector('dialog-content')).not.toBeNull()
        expect(instances[index].__pageBodyEl).toBe(body)
        expect(body.hasAttribute('data-page-head')).toBe(false)
        expect(instances[index].refs.pageHead).toBeUndefined()
        expect(instances[index].$parentInstance).toBe(parentInstance)
        expect(instances[index].$dialogPage).toBe(
          (index
            ? parentInstance.$systemDialogPages
            : parentInstance.$dialogPages
          ).value[0]
        )
      }
      expect(instances[0].__pageBodyEl).not.toBe(instances[1].__pageBodyEl)
      const heads = host.querySelectorAll('uni-page-head')
      expect(heads).toHaveLength(1)
      expect(instances[2].refs.pageHead.$el).toBe(heads[0])
      expect(heads[0].nextElementSibling).toBe(bodies[2])
      expect(heads[0].hasAttribute('data-type')).toBe(false)
    }
  )

  test.each([false, true])(
    'Vapor dialogPage 按需启用且不重建页面和已有实例（挂载前启用=%s）',
    async (enableBeforeMount) => {
      global.__UNI_FEATURE_NAVIGATIONBAR__ = false
      const query = { message: '页面参数' }
      let pageInstance: any
      const Content = vue.defineVaporComponent({
        props: ['message'],
        setup(props: any) {
          const el = document.createElement('main')
          el.textContent = props.message
          return el
        },
      })
      global.__UNI_FEATURE_PULL_DOWN_REFRESH__ = false
      const usePageBody = load('page/pageBody', true, {
        '@dcloudio/uni-components': { ResizeSensor: stub(true, 'resize-stub') },
        './page-refresh/component.vue': {},
        './page-refresh': {},
        '../../../helpers/safeArea': {},
        '../../../helpers/useBackgroundColorContent': {
          useBackgroundColorContent: () => {},
        },
      })
      const renderDialogPages = evaluateFramework(
        fs.readFileSync(
          path.join(
            root,
            'packages/uni-h5/src/framework/components/page/dialogPages-vapor.ts'
          ),
          'utf8'
        ),
        {
          vue,
          '@dcloudio/uni-shared': { stringifyQuery: () => '' },
          '@dcloudio/uni-core': {
            DIALOG_TAG: 'dialog',
            SYSTEM_DIALOG_TAG: 'system-dialog',
          },
        }
      ).renderDialogPages
      const rendererState = evaluateFramework(
        fs.readFileSync(
          path.join(
            root,
            'packages/uni-h5/src/framework/components/page/dialogPageRenderer-vapor.ts'
          ),
          'utf8'
        ),
        { vue }
      )
      if (enableBeforeMount)
        rendererState.dialogPageRenderer.value = renderDialogPages
      const Component = load('page/index-vapor', true, {
        './dialogPageRenderer-vapor': rendererState,
        '../../setup/provide': {
          providePageMeta: () => ({ route: 'index', navigationBar: {} }),
          usePageRoute: () => ({ query }),
        },
        '../../../helpers/useDocumentTitle': {
          useDocumentTitle: () => {
            pageInstance = vue.getCurrentInstance()
          },
        },
        '../../../helpers/useBackgroundColorContent': {
          useBackgroundColorContent: () => {},
        },
        '../../../helpers/dom': { getStateId: () => 1 },
        '../../../helpers/pageBody': { usePageBodyScrollPosition: () => {} },
        '../../setup/page': {},
        '@dcloudio/uni-shared': { stringifyQuery: () => '' },
        '@dcloudio/uni-core': {
          isDialogPageInstance: () => false,
          DIALOG_TAG: 'dialog',
          SYSTEM_DIALOG_TAG: 'system-dialog',
        },
        './pageHead-vapor': {},
        './pageBody-vapor': { default: usePageBody },
      })
      Component.__uniPageComponent = Content
      const host = mount(Component, true)
      await vue.nextTick()
      expect(host.querySelector('main')!.textContent).toBe(query.message)
      expect(host.querySelector('uni-page')).toBeNull()
      expect(host.querySelector('uni-page-wrapper')).toBeNull()
      const pageBody = host.querySelector('uni-page-body')!
      expect(pageBody.getAttribute('data-page')).toBe('index')
      expect(pageInstance.__pageBodyEl).toBe(pageBody)
      expect(pageInstance.refs.page).toBeTruthy()
      const originalPageRef = pageInstance.refs.page
      const originalPageElement = host.querySelector('main')
      let mounts = 0,
        unmounts = 0
      const Dialog = vue.defineVaporComponent({
        props: ['route'],
        setup(props: any) {
          mounts++
          vue.onUnmounted(() => unmounts++)
          const el = document.createElement('aside')
          el.textContent = props.route
          return el
        },
      })
      const first = {
        route: 'first',
        options: {},
        $component: vue.markRaw(Dialog),
      }
      const second = {
        route: 'second',
        options: {},
        $component: vue.markRaw(Dialog),
      }
      rendererState.dialogPageRenderer.value = renderDialogPages
      pageInstance.$dialogPages.value.push(first)
      await vue.nextTick()
      const firstElement = host.querySelector('aside')
      expect(
        (firstElement as HTMLElement).style.getPropertyValue(
          '--uni-dialog-page-index'
        )
      ).toBe('0')
      // 再次打开不重建已启用的渲染区域。
      rendererState.dialogPageRenderer.value = renderDialogPages
      pageInstance.$systemDialogPages.value.push(second)
      await vue.nextTick()
      expect(host.querySelector('aside')).toBe(firstElement)
      expect(host.querySelectorAll('aside')).toHaveLength(2)
      expect(
        host
          .querySelectorAll('aside')[1]
          .style.getPropertyValue('--uni-dialog-page-index')
      ).toBe('1')
      expect(mounts).toBe(2)
      pageInstance.$systemDialogPages.value.pop()
      await vue.nextTick()
      expect(host.querySelector('aside')).toBe(firstElement)
      expect(unmounts).toBe(1)
      pageInstance.$dialogPages.value.pop()
      await vue.nextTick()
      expect(host.querySelector('aside')).toBeNull()
      expect(unmounts).toBe(2)
      pageInstance.$dialogPages.value.push(first)
      await vue.nextTick()
      expect(host.querySelectorAll('aside')).toHaveLength(1)
      expect(mounts).toBe(3)
      // 后续异步页面加载也沿用原列表作用域，卸载父页面时一并清理。
      pageInstance.$systemDialogPages.value.push({
        route: 'async',
        options: {},
        $component: vue.markRaw(
          vue.defineVaporAsyncComponent(() => Promise.resolve(Dialog))
        ),
      })
      await new Promise((resolve) => setTimeout(resolve, 0))
      await vue.nextTick()
      expect(host.querySelectorAll('aside')).toHaveLength(2)
      expect(mounts).toBe(4)
      expect(pageInstance.refs.page).toBe(originalPageRef)
      expect(host.querySelector('main')).toBe(originalPageElement)
      apps.pop().unmount()
      expect(unmounts).toBe(4)
      pageInstance.$dialogPages.value.push(second)
      await vue.nextTick()
      expect(mounts).toBe(4)
    }
  )

  // 两个入口一起打包以共享路由注入键，Vue 复用框架测试的实际运行时。
  function loadRouter() {
    const code = execFileSync(
      process.execPath,
      [
        '-e',
        `
        const { text } = require('esbuild').buildSync({
          stdin: {
            contents: "export * from './vue-router.js'; export * as vapor from './experimental/vapor.js'",
            resolveDir: require('path').resolve('lib/dom2/web/vue-router/dist'),
          },
          bundle: true, format: 'cjs', write: false,
          external: ['vue', '@vue/devtools-api'],
        }).outputFiles[0]
        process.stdout.write(text)
        `,
      ],
      { cwd: path.join(root, 'packages/uni-cli-shared'), encoding: 'utf8' }
    )
    return evaluateFramework(code, {
      vue,
      '@vue/devtools-api': { setupDevtoolsPlugin() {} },
    })
  }

  test.each([false, true])(
    'Vapor RouterLink 接管普通点击（用户监听=%s）',
    async (listen) => {
      const { createRouter, createMemoryHistory, vapor } = loadRouter()
      const router = createRouter({
        history: createMemoryHistory(),
        routes: ['/', '/next'].map((path) => ({
          path,
          component: stub(true, 'article'),
        })),
      })
      await router.push('/')
      const onClick = jest.fn()
      const app = vue.createVaporApp(vapor.RouterLink, {
        to: '/next',
        ...(listen ? { onClick } : {}),
      })
      apps.push(app)
      const host = document.createElement('main')
      app.use(router).mount(host)
      const event = new window.MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      })
      const navigated = new Promise<void>((resolve) =>
        router.afterEach(() => resolve())
      )
      host.querySelector('a')!.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
      expect(onClick).toHaveBeenCalledTimes(listen ? 1 : 0)
      await navigated
      expect(router.currentRoute.value.path).toBe('/next')
    }
  )

  test.each([false, true])(
    'Vapor Layout 路由往返复用页面，窗口 ref 与属性正常（响应式=%s）',
    async (responsive) => {
      Object.assign(global, {
        __UNI_FEATURE_PAGES__: true,
        __UNI_FEATURE_RESPONSIVE__: responsive,
        __UNI_FEATURE_TABBAR__: true,
        __UNI_FEATURE_TOPWINDOW__: responsive,
        __UNI_FEATURE_LEFTWINDOW__: false,
        __UNI_FEATURE_RIGHTWINDOW__: false,
        __uniConfig: {
          globalStyle: {},
          topWindow: { style: { height: '30px' } },
        },
        UniServiceJSBridge: { on: jest.fn() },
      })
      window.matchMedia = jest.fn(() => ({
        matches: true,
        addEventListener: jest.fn(),
      })) as any
      const api = loadRouter()
      const routeCache = new Map()
      const tabBar = vue.reactive({
        shown: true,
        height: '50px',
        position: 'bottom',
      })
      let mounts = 0
      const Page = vue.defineVaporComponent({
        setup() {
          mounts++
          const el = document.createElement('article')
          el.textContent = api.useRoute().path
          return el
        },
      })
      const Window = vue.defineVaporComponent({
        props: ['matchTopWindow'],
        setup(props: any) {
          const el = document.createElement('header')
          vue.renderEffect(
            () => (el.textContent = String(props.matchTopWindow))
          )
          return el
        },
      })
      ;(global.__uniConfig.topWindow as any).component = Window
      const router = api.createRouter({
        history: api.createMemoryHistory(),
        routes: ['a', 'b'].map((name) => ({
          path: '/' + name,
          component: Page,
          meta: {
            route: name,
            isTabBar: name === 'a',
            topWindow: name === 'a',
          },
        })),
      })
      await router.push('/a')
      const Component = load('layout/index-vapor', true, {
        'vue-router': api,
        'vue-router/experimental/vapor': api.vapor,
        '@dcloudio/uni-core': {
          updateCssVar: jest.fn(),
          getRouteOptions: () => ({ meta: {} }),
        },
        '@dcloudio/uni-shared': { RESPONSIVE_MIN_WIDTH: 768 },
        '../../setup/state': { useTabBar: () => tabBar },
        '../../setup/page': {
          getCurrentBasePages: () => [],
          useKeepAliveRoute: () => ({
            routeKey: vue.computed(() => router.currentRoute.value.path),
            isTabBar: vue.computed(
              () => router.currentRoute.value.meta.isTabBar
            ),
            routeCache,
          }),
        },
        '../../setup/provide': { usePageRoute: api.useRoute },
        '../../../helpers/dom': { checkMinWidth: () => true },
        './state': { setLayoutState: () => {} },
        './tabBar-vapor': { default: stub(true, 'uni-tabbar') },
      })
      const host = document.createElement('div')
      document.body.appendChild(host)
      const app = vue.createVaporApp(Component)
      apps.push(app)
      app.use(router).mount(host)
      await vue.nextTick()
      const tab = host.querySelector('uni-tabbar') as HTMLElement
      expect(tab.parentElement!.tagName).toBe(
        responsive ? 'UNI-MAIN' : 'UNI-APP'
      )
      tabBar.shown = false
      await vue.nextTick()
      expect(tab.style.display).toBe('none')
      expect(
        host.querySelector('uni-app')!.classList.contains('uni-app--showtabbar')
      ).toBe(false)
      tabBar.shown = true
      await vue.nextTick()
      expect(tab.style.display).not.toBe('none')
      expect(host.querySelector('uni-tabbar')).toBe(tab)
      const root = host.querySelector('uni-app')!
      expect(root.classList.contains('uni-app--tabbar-top')).toBe(false)
      tabBar.position = 'top'
      await vue.nextTick()
      expect(root.classList.contains('uni-app--tabbar-top')).toBe(true)
      tabBar.position = 'bottom'
      await vue.nextTick()
      expect(root.classList.contains('uni-app--tabbar-top')).toBe(false)
      const first = host.querySelector('article')
      expect(first!.textContent).toBe('/a')
      await router.push('/b')
      await vue.nextTick()
      expect(host.querySelector('article')!.textContent).toBe('/b')
      await router.push('/a')
      await vue.nextTick()
      expect(host.querySelector('article')).toBe(first)
      expect(mounts).toBe(2)
      expect(routeCache.get('/a').attrs.type).toBe('tabBar')
      expect(routeCache.get('/b').attrs.type).toBe('')
      if (responsive) {
        expect(host.querySelector('header')!.textContent).toBe('true')
        expect(
          host.querySelector('.uni-top-window')!.getAttribute('style')
        ).toContain('height: 30px')
        await router.push('/b')
        await vue.nextTick()
        expect(
          (host.querySelector('uni-top-window') as HTMLElement).style.display
        ).toBe('none')
      }
    }
  )
  test('Vapor Layout 单页面直接渲染首页，不初始化 Router', async () => {
    Object.assign(global, {
      __UNI_FEATURE_PAGES__: false,
      __UNI_FEATURE_RESPONSIVE__: false,
      __UNI_FEATURE_TABBAR__: false,
      __UNI_FEATURE_TOPWINDOW__: false,
      __UNI_FEATURE_LEFTWINDOW__: false,
      __UNI_FEATURE_RIGHTWINDOW__: false,
      __uniConfig: { globalStyle: {} },
      __uniRoutes: [{ component: stub(true, 'first-page') }],
    })
    const useRoute = jest.fn(() => {
      throw new Error('单页面不应初始化 Router')
    })
    const Component = load('layout/index-vapor', true, {
      'vue-router': { useRoute },
      'vue-router/experimental/vapor': {},
      '@dcloudio/uni-core': {
        updateCssVar: jest.fn(),
        getRouteOptions: () => ({ meta: {} }),
      },
      '@dcloudio/uni-shared': {},
      '../../setup/state': {},
      '../../setup/page': {
        getCurrentBasePages: () => [],
        useKeepAliveRoute: useRoute,
      },
      '../../setup/provide': { usePageRoute: () => ({ path: '/' }) },
      '../../../helpers/dom': {},
      './state': { setLayoutState: () => {} },
      './tabBar-vapor': {},
    })
    const host = mount(Component, true)
    await vue.nextTick()
    expect(host.querySelector('first-page')).not.toBeNull()
    expect(useRoute).not.toHaveBeenCalled()
  })

  test('Vapor JSX 无 else 的 v-if 保留 v-once，普通分支仍可切换', async () => {
    const source = `export const render = ok =>
      <div><i v-if={ok.value} v-once/><b v-if={ok.value}/></div>`
    const code = compileFrameworkTsx('case', true, source)
    const { render } = evaluateFramework(code, { vue })
    const ok = vue.ref(true)
    const host = mount(
      vue.defineVaporComponent({ setup: () => render(ok) }),
      true
    )
    const first = host.querySelector('i')
    expect(first).not.toBeNull()
    expect(host.querySelector('b')).not.toBeNull()
    ok.value = false
    await vue.nextTick()
    expect(host.querySelector('i') === first).toBe(true)
    expect(host.querySelector('b')).toBeNull()
  })
})
