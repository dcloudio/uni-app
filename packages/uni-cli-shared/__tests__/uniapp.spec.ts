import postcss from 'postcss'
import postcssImport from 'postcss-import'

import uniappPlugin from '../src/postcss/plugins/uniapp'

describe('uni-app x :root 使用位置', () => {
  const env = { ...process.env }
  afterEach(() => {
    for (const key of ['UNI_PLATFORM', 'UNI_APP_X', 'VUE_APP_DARK_MODE']) {
      if (env[key] === undefined) delete process.env[key]
      else process.env[key] = env[key]
    }
  })

  test.each(['h5', 'mp-weixin', 'mp-alipay'] as const)(
    '%s 仅校验归属，保留 App 的属性和任意媒体条件',
    async (platform) => {
      process.env.UNI_PLATFORM = platform
      process.env.UNI_APP_X = 'true'
      process.env.VUE_APP_DARK_MODE = 'true'
      const result = await postcss([
        uniappPlugin({ transformRoot: platform.startsWith('mp-') }),
      ]).process(
        '@media (min-width: 600px) { :root { color: red; --color: blue } }',
        { from: '/project/App.uvue?vue&type=style&componentType=app' }
      )
      expect(result.warnings()).toHaveLength(0)
      expect(result.css).toContain(
        platform === 'h5'
          ? ':root {'
          : platform === 'mp-weixin'
          ? 'page, root-portal-content {'
          : 'page {'
      )
      expect(result.css).toContain('color: red; --color: blue')
    }
  )

  test.each([
    '/project/pages/index.uvue?vue&type=style',
    '/project/components/App.uvue?vue&type=style',
    '/project/App.uvue?vue&type=style&scoped=abc',
    'C:\\项目 [demo]\\components\\App.uvue?vue&type=style',
    '//server/share/项目 [demo]/components/App.uvue?vue&type=style',
  ])('非法位置移除含 :root 的分支：%s', async (from) => {
    process.env.UNI_PLATFORM = 'h5'
    process.env.UNI_APP_X = 'true'
    const result = await postcss([uniappPlugin()]).process(
      ':root, .keep { --color: red }\n:ROOT .child, :is(:root, .other) { color: red }\n[data-value=":root"] { color: blue }',
      { from }
    )
    expect(result.css).toContain('.keep { --color: red }')
    expect(result.css).not.toContain('.child')
    expect(result.css).not.toContain('.other')
    expect(result.css).toContain('[data-value=":root"] { color: blue }')
    expect(result.warnings()).toHaveLength(2)
    expect(result.warnings()[0]).toMatchObject({
      plugin: 'uni-app',
      line: 1,
      column: 1,
      text: ':root is only allowed in App.uvue global styles and their CSS imports.',
    })
  })

  test.each(['h5', 'mp-weixin', 'mp-alipay'] as const)(
    '%s 同一份嵌套导入 CSS 按当前所属样式校验并保留告警来源',
    async (platform) => {
      process.env.UNI_PLATFORM = platform
      process.env.UNI_APP_X = 'true'
      for (const app of [true, false]) {
        const result = await postcss([
          postcssImport({
            resolve: (id) => '/project/styles/' + id,
            load: (filename) =>
              filename.endsWith('outer.css')
                ? '@import "theme.css";'
                : ':root, .keep { --color: red }',
          }),
          uniappPlugin({ transformRoot: platform.startsWith('mp-') }),
        ]).process('@import "outer.css";', {
          from: app
            ? '/project/shared.css?vue&type=style&src=true&componentType=app'
            : '/project/shared.css?vue&type=style&src=true',
        })
        expect(result.css).toContain('.keep')
        expect(result.warnings()).toHaveLength(app ? 0 : 1)
        if (app) {
          expect(result.css).toContain(platform === 'h5' ? ':root' : 'page')
        } else {
          expect(result.css).not.toContain(':root')
          expect(result.warnings()[0].node?.source?.input.file).toBe(
            '/project/styles/theme.css'
          )
        }
      }
    }
  )

  test('普通 uni-app 不启用限制', async () => {
    process.env.UNI_PLATFORM = 'h5'
    process.env.UNI_APP_X = 'false'
    const source = ':root { color: red }'
    const result = await postcss([uniappPlugin()]).process(source, {
      from: '/project/components/Test.vue?vue&type=style',
    })
    expect(result.css).toBe(source)
    expect(result.warnings()).toHaveLength(0)
  })
})

describe('uniapp postcss plugin', () => {
  const originalEnv = {
    UNI_PLATFORM: process.env.UNI_PLATFORM,
    UNI_APP_X: process.env.UNI_APP_X,
    UNI_APP_X_DOM2: process.env.UNI_APP_X_DOM2,
    NODE_ENV: process.env.NODE_ENV,
  }

  beforeEach(() => {
    process.env.UNI_PLATFORM = 'mp-alipay'
    process.env.UNI_APP_X = 'true'
    process.env.NODE_ENV = 'development'
  })

  afterEach(() => {
    Object.entries(originalEnv).forEach(([key, value]) => {
      if (value === undefined) {
        Reflect.deleteProperty(process.env, key)
      } else {
        process.env[key] = value
      }
    })
  })

  const normalizeCss = (css: string) => css.replace(/\s+/g, ' ').trim()
  const createProcessor = () => postcss([uniappPlugin()])

  test('transforms standalone :root selectors for mini programs', async () => {
    const result = await postcss([
      uniappPlugin({ transformRoot: true }),
    ]).process(
      '/* :root { --ignored: red; } */ :root, .box { --color: var(--root); }',
      { from: 'App.uvue?vue&type=style&componentType=app', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      '/* :root { --ignored: red; } */ page, .box { --color: var(--root); }'
    )
  })

  test('mp-weixin 复制 page 的核心继承属性到 root-portal-content', async () => {
    process.env.UNI_PLATFORM = 'mp-weixin'
    const result = await createProcessor().process(
      `page {
  color: red;
  margin: 0;
}
page {
  color: blue;
  padding: 0;
}
page .popup {
  color: green;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: red;
  margin: 0;
}
root-portal-content {
  color: red;
}
page {
  color: blue;
  padding: 0;
}
root-portal-content {
  color: blue;
}
page .popup {
  color: green;
}`)
    )
  })

  test('mp-weixin 纯继承属性规则合并 page 和 root-portal-content 选择器', async () => {
    process.env.UNI_PLATFORM = 'mp-weixin'
    const result = await createProcessor().process(
      'page { color: red; font-size: 14px; }',
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      'page, root-portal-content { color: red; font-size: 14px; }'
    )
  })

  test('普通微信小程序不增加 root-portal-content 规则', async () => {
    process.env.UNI_PLATFORM = 'mp-weixin'
    process.env.UNI_APP_X = 'false'
    const source = 'page { color: red; }'
    const result = await createProcessor().process(source, {
      from: 'pages/index/index.css',
      map: false,
    })

    expect(result.css).toBe(source)
  })

  test('moves plain background-color to body selector', async () => {
    const result = await createProcessor().process(
      `page {
  color: red;
  background-color: #f8f8f8;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: red;
}
:root {
  background-color: #f8f8f8;
}`)
    )
  })

  test('moves background-color with CSS variable to root', async () => {
    const result = await createProcessor().process(
      `page {
  color: red;
  --uni-background-color: #f8f8f8;
  background-color: var(--uni-background-color, #fff) !important;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: red;
}
:root {
  --uni-background-color: #f8f8f8;
  background-color: var(--uni-background-color, #fff) !important;
}`)
    )
  })

  test('removes page rules when only background declarations are moved', async () => {
    const result = await createProcessor().process(
      `page {
  background-color: #f8f8f8;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`:root {
  background-color: #f8f8f8
}`)
    )
  })

  test('mirrors page background declarations to body selector', async () => {
    const result = await createProcessor().process(
      `page {
  --other-color: #fff;
  --my-color: #f8f8f8;
  color: red;
  background-color: var(--my-color);
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: red;
}
:root {
  --other-color: #fff;
  --my-color: #f8f8f8;
  background-color: var(--my-color);
}`)
    )
  })

  test('removes page rule when only comments are left', async () => {
    const result = await createProcessor().process(
      `page {
  /* comment */
  --page-bg: #f8f8f8;
  background-color: var(--page-bg);
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`:root {
  --page-bg: #f8f8f8;
  background-color: var(--page-bg)
}`)
    )
  })

  test('moves css vars when there is no background declaration', async () => {
    const result = await createProcessor().process(
      `page {
  /* comment */
  --page-bg: #f8f8f8;
  color: var(--page-bg);
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  /* comment */
  color: var(--page-bg);
}
:root {
  --page-bg: #f8f8f8;
}`)
    )
  })

  test('ignores commented out background declarations', async () => {
    const result = await createProcessor().process(
      `page {
  --other-color: #fff;
  --my-color: #f8f8f8;
  color: red;
  /* background-color: var(--my-color); */
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: red;
  /* background-color: var(--my-color); */
}
:root {
  --other-color: #fff;
  --my-color: #f8f8f8
}`)
    )
  })

  test('handles background color vars with comments and multiple css vars', async () => {
    const result = await createProcessor().process(
      `page {
  --background-color: #efeff4;
  --text-color: #333333;
  color: var(--text-color);

  /* backgroundColorContent 不支持 theme.json */
  background-color: var(--background-color);
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: var(--text-color);
  /* backgroundColorContent 不支持 theme.json */
}
:root {
  --background-color: #efeff4;
  --text-color: #333333;
  background-color: var(--background-color)
}`)
    )
  })

  test('handles scoped-like page selectors', async () => {
    const result = await createProcessor().process(
      `page.data-v-4e8ee40a {
  --page-bg: #f8f8f8;
  background: var(--page-bg);
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`:root {
  --page-bg: #f8f8f8;
  background: var(--page-bg)
}`)
    )
  })

  test('moves css vars even without background declarations', async () => {
    const result = await createProcessor().process(
      `page {
  --page-bg: #f8f8f8;
  color: red;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: red;
}
:root {
  --page-bg: #f8f8f8;
}`)
    )
  })

  test('keeps page rules with color var untouched', async () => {
    const result = await createProcessor().process(
      `page {
  color: red;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: red;
}`)
    )
  })

  test('moves css var declarations used by non-background properties', async () => {
    const result = await createProcessor().process(
      `page {
  --my-color: #fff;
  color: var(--my-color);
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: var(--my-color);
}
:root {
  --my-color: #fff;
}`)
    )
  })

  test('removes page rules when all declarations are moved', async () => {
    const result = await createProcessor().process(
      `page {
  --page-padding: 16px;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`:root {
  --page-padding: 16px
}`)
    )
  })

  test('moves background-like css vars', async () => {
    const result = await createProcessor().process(
      `page {
  --background-color: #efeff4;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`:root {
  --background-color: #efeff4
}`)
    )
  })

  test('moves css vars and plain background declarations', async () => {
    const result = await createProcessor().process(
      `page {
  --background-color: #fff;
  color: red;
  background-color: #f8f8f4;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: red;
}
:root {
  --background-color: #fff;
  background-color: #f8f8f4;
}`)
    )
  })

  test('keeps class selectors named page untouched', async () => {
    const result = await createProcessor().process(
      `.page {
  flex: 1;
  padding: 12px;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`.page {
  flex: 1;
  padding: 12px;
}`)
    )
  })

  test('keeps class selectors named page with background untouched', async () => {
    const result = await createProcessor().process(
      `.page {
  flex: 1;
  padding: 12px;
  background-color: red;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`.page {
  flex: 1;
  padding: 12px;
  background-color: red;
}`)
    )
  })

  test('moves background shorthand and background-* declarations together', async () => {
    const result = await createProcessor().process(
      `page {
  --page-bg: #f8f8f8;
  color: red;
  background: var(--page-bg);
  background-position: center;
  background-repeat: no-repeat;
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`page {
  color: red;
}
:root {
  --page-bg: #f8f8f8;
  background: var(--page-bg);
  background-position: center;
  background-repeat: no-repeat;
}`)
    )
  })

  test('processes nested media rules', async () => {
    const result = await createProcessor().process(
      `@media (min-width: 768px) {
  page {
    --page-bg: #f8f8f8;
    color: red;
    background-color: var(--page-bg);
  }
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`@media (min-width: 768px) {
  page {
    color: red;
  }
  :root {
    --page-bg: #f8f8f8;
    background-color: var(--page-bg);
  }
}`)
    )
  })

  test('handles comprehensive mixed selector styles', async () => {
    const mixedSelector = await createProcessor().process(
      `.class1, #testId, page {
  /* shared page styles */
  --page-padding: 16px;
  --page-bg: #f8f8f8;
  --text-color: #333;
  flex: 1;
  padding: var(--page-padding);
  color: var(--text-color);

  /* page background styles */
  background: var(--page-bg);
  background-color: #fff;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
}`,
      { from: 'pages/index/index.css', map: false }
    )
    expect(normalizeCss(mixedSelector.css)).toBe(
      normalizeCss(`.class1, #testId {
  /* shared page styles */
  --page-padding: 16px;
  --page-bg: #f8f8f8;
  --text-color: #333;
  flex: 1;
  padding: var(--page-padding);
  color: var(--text-color);

  /* page background styles */
  background: var(--page-bg);
  background-color: #fff;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
}
page {
  /* shared page styles */
  flex: 1;
  padding: var(--page-padding);
  color: var(--text-color);

  /* page background styles */
}
:root {
  --page-padding: 16px;
  --page-bg: #f8f8f8;
  --text-color: #333;
  background: var(--page-bg);
  background-color: #fff;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
}`)
    )

    process.env.UNI_PLATFORM = 'h5'
    const nonTarget = await createProcessor().process(
      `page {
  background-color: #f8f8f8;
}`,
      { from: 'pages/index/index.css', map: false }
    )
    expect(normalizeCss(nonTarget.css)).not.toContain(':root')
    expect(normalizeCss(nonTarget.css)).toContain('uni-page-body')
    expect(normalizeCss(nonTarget.css)).toContain('body')
  })

  test.each([
    ['#testId, page', '#testId'],
    ['page, button', 'button'],
    ['.class1, #testId, page', '.class1, #testId'],
  ])('handles mixed selector list: %s', async (selector, nonPageSelector) => {
    const result = await createProcessor().process(
      `${selector} {
  --page-bg: #f8f8f8;
  color: red;
  background-color: var(--page-bg);
}`,
      { from: 'pages/index/index.css', map: false }
    )

    expect(normalizeCss(result.css)).toBe(
      normalizeCss(`${nonPageSelector} {
  --page-bg: #f8f8f8;
  color: red;
  background-color: var(--page-bg);
}
page {
  color: red;
}
:root {
  --page-bg: #f8f8f8;
  background-color: var(--page-bg);
}`)
    )
  })
})
