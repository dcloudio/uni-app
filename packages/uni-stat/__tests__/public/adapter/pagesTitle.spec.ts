import vm from 'vm'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { ModuleKind, transpileModule } from 'typescript'
import {
  __resetPagesTitleCache,
  getPagesJsonNavigationTitle,
} from '../../../src/public/adapter/pagesTitle'

/**
 * Vue3 使用注入标题表；Vue2 经真实条件编译后读取 uni-pages 虚拟模块。
 */
describe('adapter/pagesTitle', () => {
  const prev = process.env.UNI_STAT_TITLE_JSON

  afterEach(() => {
    __resetPagesTitleCache()
    if (prev === undefined) {
      delete process.env.UNI_STAT_TITLE_JSON
    } else {
      process.env.UNI_STAT_TITLE_JSON = prev
    }
  })

  test('按 path 命中 navigationBarTitleText', () => {
    process.env.UNI_STAT_TITLE_JSON = JSON.stringify({
      'pages/detail/detail': '订单详情页',
    })
    expect(getPagesJsonNavigationTitle('pages/detail/detail')).toBe(
      '订单详情页'
    )
    expect(getPagesJsonNavigationTitle('/pages/detail/detail')).toBe(
      '订单详情页'
    )
  })

  test('带 query 时 strip 后再查表', () => {
    process.env.UNI_STAT_TITLE_JSON = JSON.stringify({
      'pages/index/index': '首页',
    })
    expect(getPagesJsonNavigationTitle('pages/index/index?foo=1')).toBe('首页')
  })

  test('缺失 env 或解析失败 → 空串', () => {
    delete process.env.UNI_STAT_TITLE_JSON
    expect(getPagesJsonNavigationTitle('pages/a')).toBe('')
  })
})

/** 对源码执行 Vue2 条件编译，避免未剥离的 Vue3 分支覆盖读取结果。 */
function loadVue2PagesTitle(pagesJson: unknown): {
  getPagesJsonNavigationTitle: typeof getPagesJsonNavigationTitle
} {
  const filename = resolve(
    __dirname,
    '../../../src/public/adapter/pagesTitle.ts'
  )
  const { preprocess } = require('../../../../uni-cli-shared/lib/preprocess')
  const source = preprocess(
    readFileSync(filename, 'utf8'),
    { VUE2: true, VUE3: false },
    { type: 'js' }
  )
  const code = transpileModule(source, {
    compilerOptions: { module: ModuleKind.CommonJS },
  }).outputText
  const sandbox = {
    exports: {},
    require: (id: string) => {
      if (id === 'uni-pages?{"type":"style"}') return { default: pagesJson }
      if (id === '../domain/pagesTitle')
        return require('../../../src/public/domain/pagesTitle')
      throw new Error(`未提供虚拟模块：${id}`)
    },
  }
  vm.runInNewContext(code, sandbox, { filename })
  return sandbox.exports as ReturnType<typeof loadVue2PagesTitle>
}

describe('adapter/pagesTitle Vue2', () => {
  test('标准 pages 数组按 path/style 读取标题，兼容前导斜杠和 query', () => {
    const { getPagesJsonNavigationTitle: getTitle } = loadVue2PagesTitle({
      pages: [
        {
          path: 'pages/index/index',
          style: { navigationBarTitleText: '首页' },
        },
        {
          path: 'pages/detail/detail',
          style: { navigationBarTitleText: '详情' },
        },
      ],
    })
    expect(getTitle('pages/index/index')).toBe('首页')
    expect(getTitle('/pages/detail/detail?id=1')).toBe('详情')
  })

  test('分包路由拼接 root，未单独配置标题时继承 globalStyle', () => {
    const { getPagesJsonNavigationTitle: getTitle } = loadVue2PagesTitle({
      globalStyle: { navigationBarTitleText: '默认标题' },
      pages: [{ path: 'pages/index/index' }],
      subPackages: [
        {
          root: 'orders',
          pages: [
            {
              path: 'detail/detail',
              style: { navigationBarTitleText: '订单详情' },
            },
            { path: 'list/list' },
          ],
        },
      ],
    })
    expect(getTitle('pages/index/index')).toBe('默认标题')
    expect(getTitle('orders/detail/detail')).toBe('订单详情')
    expect(getTitle('orders/list/list')).toBe('默认标题')
  })

  test('兼容以路由为键的 style 映射', () => {
    const { getPagesJsonNavigationTitle: getTitle } = loadVue2PagesTitle({
      globalStyle: { navigationBarTitleText: '全局标题' },
      pages: {
        'pages/index/index': { navigationBarTitleText: '首页' },
        'pages/ali/ali': { defaultTitle: '支付宝标题' },
        'pages/app/app': { navigationBar: { titleText: '应用标题' } },
      },
    })
    expect(getTitle('pages/index/index')).toBe('首页')
    expect(getTitle('pages/ali/ali')).toBe('支付宝标题')
    expect(getTitle('pages/app/app')).toBe('应用标题')
  })

  test('空配置或没有匹配路由时返回空串', () => {
    expect(
      loadVue2PagesTitle({}).getPagesJsonNavigationTitle('pages/index')
    ).toBe('')
    expect(
      loadVue2PagesTitle({ pages: [] }).getPagesJsonNavigationTitle('')
    ).toBe('')
  })
})
