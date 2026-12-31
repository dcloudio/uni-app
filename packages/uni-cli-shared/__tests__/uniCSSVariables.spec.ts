import fs from 'fs'
import os from 'os'
import path from 'path'
import postcss, { type Root } from 'postcss'
import postcssImport from 'postcss-import'
import type { ResolvedConfig } from 'vite'
import { createUniCSSVariables } from '../src/postcss/uniCSSVariables'
import uniappPlugin from '../src/postcss/plugins/uniapp'
import { cssPlugin } from '../src/vite/plugins/vitejs/plugins/css'
import { normalizePath } from '../src/utils'

const variables = require('../lib/uni-spec.json')

function values(root: Root) {
  const result = { default: {}, dark: {} } as {
    default: Record<string, string>
    dark: Record<string, string>
  }
  root.walkDecls((decl) => {
    const theme = decl.parent?.parent?.type === 'atrule' ? 'dark' : 'default'
    result[theme][decl.prop] = decl.value
  })
  return result
}

function pageDarkColorValues(root: Root) {
  const values: string[] = []
  root.walkAtRules('media', (media) => {
    if (media.params !== '(prefers-color-scheme: dark)') return
    media.walkRules((rule) => {
      if (rule.selector !== 'page') return
      rule.walkDecls('color', (decl) => {
        values.push(decl.value)
      })
    })
  })
  return values
}

describe('uni-app x 内置 CSS 变量', () => {
  const env = { ...process.env }
  beforeEach(() => {
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_PLATFORM = 'h5'
    process.env.VUE_APP_DARK_MODE = 'true'
  })
  afterEach(() => {
    for (const key of [
      'UNI_APP_X',
      'UNI_APP_X_DOM2',
      'UNI_PLATFORM',
      'VUE_APP_DARK_MODE',
    ]) {
      if (env[key] === undefined) delete process.env[key]
      else process.env[key] = env[key]
    }
  })

  test('无开发者定义时完整输出两表，不改变 JSON 数据', () => {
    expect(values(createUniCSSVariables(':root'))).toEqual(variables)
    createUniCSSVariables(':root', postcss.parse(':root { --uni-text: red }'))
    expect(values(createUniCSSVariables(':root'))).toEqual(variables)
  })

  test.each(['red', '#007aff', 'var(--custom)', 'initial', 'red !important'])(
    '无条件定义 %s 删除两表同名值，保留开发者声明',
    (value) => {
      const css = `:root { --uni-primary-color: ${value} }`
      const source = postcss.parse(css)
      const result = values(createUniCSSVariables(':root', source))
      expect(result.default['--uni-primary-color']).toBeUndefined()
      expect(result.dark['--uni-primary-color']).toBeUndefined()
      expect(result.default['--uni-text']).toBe(variables.default['--uni-text'])
      expect(source.toString()).toBe(css)
    }
  )

  test('仅 dark 定义保留默认表，删除 dark 表同名值', () => {
    const source = postcss.parse(
      '@media (prefers-color-scheme: dark) { :root { --uni-primary-color: red } }'
    )
    const result = values(createUniCSSVariables(':root', source))
    expect(result.default['--uni-primary-color']).toBe('#007aff')
    expect(result.dark['--uni-primary-color']).toBeUndefined()
  })

  test.each([
    'page { --uni-text: red }',
    '.box { --uni-text: red }',
    ':root, page { --uni-text: red }',
    ':root.dark { --uni-text: red }',
    '@media (prefers-color-scheme: light) { :root { --uni-text: red } }',
    '@media (min-width: 600px) { :root { --uni-text: red } }',
    '@media screen and (prefers-color-scheme: dark) { :root { --uni-text: red } }',
    '@media (prefers-color-scheme: dark) { @media (min-width: 600px) { :root { --uni-text: red } } }',
    '@layer theme { :root { --uni-text: red } }',
    '.box { :root { --uni-text: red } }',
  ])('保守保留复杂条件及局部覆盖对应的内置值：%s', (css) => {
    expect(values(createUniCSSVariables(':root', postcss.parse(css)))).toEqual(
      variables
    )
  })

  test('完整定义后不生成空规则或空媒体条件', () => {
    const css = `:root { ${Object.keys(variables.default)
      .map((key) => `${key}: red;`)
      .join('')} }`
    expect(
      createUniCSSVariables(':root', postcss.parse(css)).nodes
    ).toHaveLength(0)
  })

  test('未开启 darkmode 时仅输出默认值', () => {
    process.env.VUE_APP_DARK_MODE = 'false'
    expect(values(createUniCSSVariables('page'))).toEqual({
      default: variables.default,
      dark: {},
    })
  })

  test.each(['mp-weixin', 'mp-alipay'] as const)(
    '%s 默认注入暗黑模式下 page 的文字颜色',
    async (platform) => {
      process.env.UNI_PLATFORM = platform
      const result = await postcss([
        uniappPlugin({ transformRoot: true }),
      ]).process('', {
        from: '/project/App.uvue?vue&type=style&index=0&componentType=app',
      })

      expect(pageDarkColorValues(result.root)).toEqual(['var(--uni-text)'])
    }
  )

  test.each(['h5', 'web', 'mp-baidu'] as const)(
    '%s 不注入微信、支付宝之外的 page 暗黑模式文字颜色',
    async (platform) => {
      process.env.UNI_PLATFORM = platform
      const result = await postcss([
        uniappPlugin({ transformRoot: true }),
      ]).process('', {
        from: '/project/App.uvue?vue&type=style&index=0&componentType=app',
      })

      expect(pageDarkColorValues(result.root)).toEqual([])
    }
  )

  test('未开启 darkmode 时不注入小程序 page 的暗黑模式文字颜色', async () => {
    process.env.UNI_PLATFORM = 'mp-weixin'
    process.env.VUE_APP_DARK_MODE = 'false'
    const result = await postcss([
      uniappPlugin({ transformRoot: true }),
    ]).process('', {
      from: '/project/App.uvue?vue&type=style&index=0&componentType=app',
    })

    expect(pageDarkColorValues(result.root)).toEqual([])
  })

  test.each(['h5', 'web', 'mp-weixin', 'mp-alipay'] as const)(
    '%s 在导入展开后裁剪，默认值先于开发者规则',
    async (platform) => {
      process.env.UNI_PLATFORM = platform
      const result = await postcss([
        postcssImport({
          resolve: (id) => '/project/' + id,
          load: () => ':root { --uni-primary-color: red }',
        }),
        uniappPlugin({ transformRoot: platform.startsWith('mp-') }),
      ]).process(
        '@import "uni-spec.css"; .box { color: var(--uni-primary-color) }',
        {
          from: '/project/App.uvue?vue&type=style&index=0&componentType=app&lang.css',
        }
      )
      const declarations: string[] = []
      result.root.walkDecls('--uni-primary-color', (decl) => {
        declarations.push(decl.value.trim())
      })
      expect(declarations).toEqual(['red'])
      expect(result.root.first?.type).toBe('rule')
      expect((result.root.first as any).selector).toBe(
        platform === 'mp-weixin'
          ? 'page, root-portal-content'
          : platform.startsWith('mp-')
          ? 'page'
          : ':root'
      )
      expect(result.css.indexOf('--uni-text:')).toBeLessThan(
        result.css.indexOf('--uni-primary-color: red')
      )
      expect(result.warnings()).toHaveLength(0)
    }
  )

  test.each([
    ['h5', 'true', 'App.uvue?vue&type=style&index=1&componentType=app'],
    ['h5', 'true', 'Page.uvue?vue&type=style&index=0'],
    ['h5', 'false', 'App.vue?vue&type=style&index=0&componentType=app'],
    ['app', 'true', 'App.uvue?vue&type=style&index=0&componentType=app'],
  ] as const)('%s/%s/%s 不注入', async (platform, isX, file) => {
    process.env.UNI_PLATFORM = platform
    process.env.UNI_APP_X = isX
    const result = await postcss([uniappPlugin()]).process('', {
      from: '/project/' + file,
    })
    expect(result.css).toBe('')
  })

  test.each([
    '/project/App.uvue',
    'C:/项目 [demo]/App.uvue',
    '//server/share/项目 [demo]/App.uvue',
  ])('空 App 样式也注入：%s', async (file) => {
    const result = await postcss([uniappPlugin()]).process('', {
      from: file + '?vue&type=style&index=0&componentType=app',
    })
    expect(values(result.root)).toEqual(variables)
  })

  test('保留字符集与层顺序声明，变量置于开发者规则之前', async () => {
    const result = await postcss([uniappPlugin()]).process(
      '@charset "UTF-8"; @layer theme; .box { color: red }',
      { from: '/project/App.uvue?vue&type=style&index=0&componentType=app' }
    )
    expect(result.root.nodes.slice(0, 2).map((node: any) => node.name)).toEqual(
      ['charset', 'layer']
    )
    expect((result.root.nodes[2] as any).selector).toBe(':root')
    expect((result.root.last as any).selector).toBe('.box')
  })

  test.each(['h5', 'web'] as const)(
    '%s 非 Vapor 不注入，也不修改导入',
    async (platform) => {
      process.env.UNI_PLATFORM = platform
      delete process.env.UNI_APP_X_DOM2
      const source =
        '@import "https://example.com/theme.css"; .box { color: red }'
      const result = await postcss([uniappPlugin()]).process(source, {
        from: '/project/App.uvue?vue&type=style&index=0&componentType=app',
      })
      expect(result.css).toBe(source)
      expect(result.warnings()).toHaveLength(0)
    }
  )

  test.each(['h5', 'mp-weixin'] as const)(
    '%s 保留各 App 样式块的远程导入，本地导入正常展开',
    async (platform) => {
      process.env.UNI_PLATFORM = platform
      // 小程序不依赖 Vapor 开关。
      if (platform === 'h5') process.env.UNI_APP_X_DOM2 = 'true'
      else delete process.env.UNI_APP_X_DOM2
      for (const index of [0, 1]) {
        const result = await postcss([
          postcssImport({
            resolve: () => '/project/local.css',
            load: () =>
              '@import url("//example.com/nested.css"); :root { --uni-primary-color: red; }',
          }),
          uniappPlugin({ transformRoot: platform.startsWith('mp-') }),
        ]).process(
          '@import "https://example.com/theme.css"; @import "local.css";',
          {
            from: `/project/App.uvue?vue&type=style&index=${index}&componentType=app`,
          }
        )
        const imports: string[] = []
        result.root.walkAtRules('import', (rule) => {
          imports.push(rule.params)
        })
        expect(imports).toEqual([
          '"https://example.com/theme.css"',
          'url("//example.com/nested.css")',
        ])
        expect(
          result.root.nodes
            .slice(0, 2)
            .every((node) => node.type === 'atrule' && node.name === 'import')
        ).toBe(true)
        expect(result.css).toContain('--uni-primary-color: red')
        expect(result.css).not.toContain('--uni-primary-color: #007aff')
        expect(result.warnings()).toHaveLength(0)
      }
    }
  )

  test.each(['h5', 'mp-weixin'] as const)(
    '%s 实际预处理链路展开直接及 Sass 间接导入，并登记依赖',
    async (platform) => {
      process.env.UNI_PLATFORM = platform
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-css-工程 [demo]-'))
      const warn = jest.fn()
      const addWatchFile = jest.fn()
      const config = {
        root: path.resolve(__dirname, '../../..'),
        command: 'build',
        css: {
          postcss: {
            plugins: [
              uniappPlugin({ transformRoot: platform.startsWith('mp-') }),
            ],
          },
          preprocessorOptions: {
            scss: { silenceDeprecations: ['legacy-js-api'] },
          },
        },
        build: { watch: {} },
        resolve: { alias: [] },
        logger: { warn },
        createResolver: () => async (id: string, importer: string) =>
          path.resolve(path.dirname(importer), id),
      } as unknown as ResolvedConfig
      const plugin = cssPlugin(config) as any
      try {
        fs.mkdirSync(path.join(dir, 'styles'))
        fs.writeFileSync(
          path.join(dir, 'bridge.scss'),
          '@import "./styles/theme.css";'
        )
        fs.writeFileSync(
          path.join(dir, 'styles/theme.css'),
          '@import "./vars.css"; .local { opacity: .5; }'
        )
        fs.writeFileSync(
          path.join(dir, 'styles/vars.css'),
          ':root { --uni-primary-color: red; }'
        )
        plugin.buildStart()
        for (const [lang, source] of [
          ['css', '@import "./styles/theme.css";'],
          ['scss', '@use "./bridge";'],
        ]) {
          addWatchFile.mockClear()
          const result = await plugin.transform.call(
            { addWatchFile },
            source,
            path.join(dir, 'App.uvue') +
              `?vue&type=style&index=0&componentType=app&lang.${lang}`
          )
          const root = postcss.parse(result.code)
          const primary: string[] = []
          root.walkDecls('--uni-primary-color', (decl) => {
            primary.push(decl.value.trim())
          })
          expect(primary).toEqual(['red'])
          expect(result.code).toContain('.local')
          expect(result.code).not.toContain('@import')
          expect(result.code).toContain('--uni-text:')
          expect(warn).not.toHaveBeenCalled()
          for (const file of ['styles/theme.css', 'styles/vars.css']) {
            expect(addWatchFile).toHaveBeenCalledWith(
              normalizePath(path.join(dir, file))
            )
          }
          if (lang === 'scss') {
            // Sass 依赖保留系统路径，区别于上方 PostCSS 导入依赖的正斜杠路径。
            expect(addWatchFile).toHaveBeenCalledWith(
              path.join(dir, 'bridge.scss')
            )
          }
        }
      } finally {
        fs.rmSync(dir, { recursive: true, force: true })
      }
    }
  )
})
