import type { ComponentInternalInstance, ComponentPublicInstance } from 'vue'
import { getPageByComponent, initRouteMeta } from '../../src/helpers/page'

function initDefaultUniConfig() {
  return JSON.parse(
    JSON.stringify({
      globalStyle: {
        navigationBar: {},
      },
    })
  )
}

describe('page', () => {
  test('initRouteMeta', () => {
    global.__uniConfig = initDefaultUniConfig()
    global.__uniConfig.globalStyle.navigationBar.titleText = 'uni-app'
    expect(
      initRouteMeta(
        {
          route: '',
          navigationBar: {},
        },
        1
      )
    ).toMatchSnapshot()
    expect(
      initRouteMeta(
        {
          route: '',
          navigationBar: { titleText: 'hello', titleColor: '#000000' },
          enablePullDownRefresh: true,
        },
        1
      )
    ).toMatchSnapshot()
    expect(
      initRouteMeta(
        {
          route: '',
          navigationBar: { titleColor: '#000000' },
          enablePullDownRefresh: true,
          pullToRefresh: {
            offset: 100,
          },
        },
        1
      )
    ).toMatchSnapshot()
  })
})

describe('getPageByComponent', () => {
  // jest.config.js 通过 globals 注入 __X__，用例会临时切换它来覆盖两种模式。
  const originalIsX = global.__X__

  afterEach(() => {
    global.__X__ = originalIsX
  })

  function component(props: Partial<ComponentPublicInstance> = {}) {
    const instance = { appContext: {} } as ComponentInternalInstance
    instance.proxy = Object.assign(
      { $: instance },
      props
    ) as ComponentPublicInstance
    instance.root = instance
    return instance
  }

  test.each([false, true])(
    'H5 通过 $pageInstance 获取弹页自身的页面 VM，__X__=%s',
    (isX) => {
      global.__X__ = isX
      const app = component({ $mpType: 'app' })
      const page = component()
      const child = component()
      page.root = app
      child.root = app
      page.$pageInstance = page
      child.$pageInstance = page

      expect(getPageByComponent(child.proxy!)).toBe(page.proxy)
      expect(getPageByComponent(page)).toBe(page.proxy)
    }
  )

  test.each([false, true])(
    'App 返回真正持有页面元数据的 VM，__X__=%s',
    (isX) => {
      global.__X__ = isX
      const meta = { id: 2 } as Page.PageInstance['$page']
      const page = component(isX ? { $basePage: meta } : { $page: meta })
      const exposed = { $: page } as ComponentPublicInstance
      const child = component({
        $root: exposed,
        $page: isX ? ({} as UniPage) : undefined,
      })
      child.root = page

      expect(getPageByComponent(child)).toBe(page.proxy)
      expect(getPageByComponent(child.proxy!)).toBe(page.proxy)
      expect(getPageByComponent(exposed)).toBe(page.proxy)
    }
  )

  test('小程序以 $mpType 识别页面，返回组件所属的页面 VM', () => {
    const page = component({ $mpType: 'page' })
    const child = component()
    child.root = page

    expect(getPageByComponent(child)).toBe(page.proxy)
  })

  test('没有所属页面时返回 undefined', () => {
    const app = component({ $mpType: 'app' })
    const child = component()
    child.root = app

    expect(getPageByComponent(child)).toBeUndefined()
  })
})
