import postcss from 'postcss'
import { compileStyle } from '@vue/compiler-sfc'
import {
  INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER,
  INPUT_PLACEHOLDER_CLASS_LAYER,
  INPUT_PLACEHOLDER_DIRECT_IMPORTANT_LAYER,
  INPUT_PLACEHOLDER_DIRECT_LAYER,
  INPUT_PLACEHOLDER_LAYER_ORDER,
  INPUT_PLACEHOLDER_LEGACY_CONDITION,
} from '@dcloudio/uni-shared'
import { initPostcssPlugin } from '../src/postcss'
import uniappPlugin from '../src/postcss/plugins/uniapp'

describe('Web Vapor 标签选择器', () => {
  const env = { ...process.env }
  beforeEach(() => {
    process.env.UNI_PLATFORM = 'h5'
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_APP_X_VAPOR = 'true'
  })
  afterEach(() => {
    for (const key of [
      'UNI_PLATFORM',
      'UNI_APP_X',
      'UNI_APP_X_DOM2',
      'UNI_APP_X_VAPOR',
    ]) {
      if (env[key] === undefined) delete process.env[key]
      else process.env[key] = env[key]
    }
  })

  async function css(source: string, classes = ['hint']) {
    return (
      await postcss([
        uniappPlugin({ getInputPlaceholderClasses: () => new Set(classes) }),
      ]).process(source, { from: undefined })
    ).css
  }

  function placeholderRules(output: string, legacy = false) {
    const rules: postcss.Rule[] = []
    const params = legacy
      ? 'not (color: revert-layer)'
      : 'uni-input-placeholder-class'
    postcss.parse(output).walkAtRules((rule) => {
      if (rule.parent?.type === 'root' && rule.params === params) {
        rule.walkRules((child) => {
          rules.push(child)
        })
      }
    })
    return rules
  }

  const placeholderLayers = [
    INPUT_PLACEHOLDER_DIRECT_LAYER,
    INPUT_PLACEHOLDER_DIRECT_IMPORTANT_LAYER,
    INPUT_PLACEHOLDER_CLASS_LAYER,
    INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER,
  ]

  function placeholderLayerOrders(output: string, inactiveMedia?: string) {
    const root = postcss.parse(output)
    return placeholderLayers.map((layer) => {
      const names = new Set<string>()
      root.walkAtRules('layer', (rule) => {
        let parentLayer: string | undefined
        for (
          let parent = rule.parent;
          parent?.type === 'atrule';
          parent = parent.parent
        ) {
          if (parent.name === 'media' && parent.params === inactiveMedia) return
          if (parent.name === 'layer') parentLayer ??= parent.params
        }
        for (const name of rule.params.split(',').map((name) => name.trim())) {
          if (parentLayer === layer) {
            names.add(name)
          } else if (!parentLayer && name.startsWith(`${layer}.`)) {
            names.add(name.slice(layer.length + 1))
          }
        }
      })
      return [...names]
    })
  }

  test.each([
    ['view', 'div:where([uni-view])'],
    ['text', 'span:where([uni-text])'],
    ['image', 'img:where([uni-image])'],
    ['canvas', 'canvas:where([uni-canvas])'],
    ['cover-view', 'div:where([uni-view])'],
    ['cover-image', 'img:where([uni-image])'],
    ['button', ':is(div,span):where([uni-button])'],
    ['navigator', ':is(div,span):where([uni-navigator])'],
    ['progress', 'div:where([uni-progress])'],
    ['scroll-view', 'div:where([uni-scroll-view])'],
    ['list-view', 'div:where([uni-list-view])'],
    ['waterflow', 'div:where([uni-waterflow])'],
    ['match-media', 'div:where([uni-match-media])'],
    ['input', 'input:where([uni-input])'],
    ['v-uni-input', 'input:where([uni-input])'],
    ['page', 'uni-page-body'],
  ])('%s 保留标签权重并匹配对应宿主', async (input, output) => {
    expect(await css(`${input} { color: red }`)).toBe(
      `${output} { color: red }`
    )
  })

  test('保留组合关系、伪类、伪元素、属性值及选择器之间的空白', async () => {
    expect(
      await css(
        'view.active > text:hover, button + image[data-name="view"]::before { color:red }'
      )
    ).toBe(
      'div:where([uni-view]).active > span:where([uni-text]):hover, :is(div,span):where([uni-button]) + img:where([uni-image])[data-name="view"]::before { color:red }'
    )
    expect(
      await css(':is(view, button):not(.text) ~ image { color:red }')
    ).toBe(
      ':is(div:where([uni-view]), :is(div,span):where([uni-button])):not(.text) ~ img:where([uni-image]) { color:red }'
    )
  })

  test('原生 HTML、自定义组件、框架标签和显式命名空间保持不变', async () => {
    const source =
      'div, span, img, #text, my-card, uni-page-body, uni-progress, svg|image { color:red }'
    expect(await css(source)).toBe(source)
  })

  test.each([
    'uni-app canvas:where([uni-canvas])',
    'canvas:where([uni-canvas][hidden])',
  ])('框架已有 Canvas 选择器不重复追加标识：%s', async (selector) => {
    const source = `${selector} { color:red }`
    expect(await css(source)).toBe(source)
  })

  test.each([
    ['view', 'view', 'div'],
    ['text', 'text', 'span'],
    ['image', 'image', 'img'],
    ['canvas', 'canvas', 'canvas'],
    ['button', 'button', ':is(div,span)'],
    ['navigator', 'navigator', ':is(div,span)'],
    ['progress', 'progress', 'div'],
    ['cover-view', 'view', 'div'],
    ['v-uni-image', 'image', 'img'],
  ])('%s 已有身份时只转换宿主，重复处理保持不变', async (tag, marker, host) => {
    const source = `${tag}:where([uni-${marker}][hidden]) { color:red }`
    const output = await css(source)
    expect(output).toBe(`${host}:where([uni-${marker}][hidden]) { color:red }`)
    expect(await css(output)).toBe(output)
    const generated = await css(`${tag}.active { color:red }`)
    expect(await css(generated)).toBe(generated)
  })

  test.each([
    ':where([uni-view], .other)',
    ':where([uni-view] div)',
    ':not([uni-view])',
    ':where([uni-text])',
  ])(
    '不把其他分支、后代、否定条件或其他身份当成 View 标识：%s',
    async (suffix) => {
      expect(await css(`view${suffix} { color:red }`)).toBe(
        `div:where([uni-view])${suffix} { color:red }`
      )
    }
  )

  test.each([':where([uni-canvas], .other)', ':where([uni-canvas] div)'])(
    '不将复杂 where 内的标识当成 Canvas 身份：%s',
    async (suffix) => {
      expect(await css(`canvas${suffix} { color:red }`)).toBe(
        `canvas:where([uni-canvas])${suffix} { color:red }`
      )
    }
  )

  test('带已有标识的内部组件名仍转换为原生 Canvas', async () => {
    expect(await css('v-uni-canvas:where([uni-canvas]) { color:red }')).toBe(
      'canvas:where([uni-canvas]) { color:red }'
    )
  })

  test('保留 Vue scoped 和 deep 转换后的隔离条件', async () => {
    const result = compileStyle({
      source: 'view > text { color:red } button :deep(image) { opacity:1 }',
      filename: 'test.vue',
      id: 'data-v-test',
      scoped: true,
    })
    expect(result.errors).toEqual([])
    const output = await css(result.code)
    expect(output).toContain(
      'div:where([uni-view]) > span:where([uni-text])[data-v-test]'
    )
    expect(output).toContain(
      ':is(div,span):where([uni-button])[data-v-test] img:where([uni-image])'
    )
  })

  test.each(['.field', '#email', '.field[data-state="invalid"]'])(
    '为 scoped 占位类保留祖先与 Input 根节点条件，并生成无需 CSS 层的回退：%s',
    async (condition) => {
      const result = compileStyle({
        source: `${condition} .hint { color: red; width: 10px }`,
        filename: 'test.vue',
        id: 'data-v-test',
        scoped: true,
      })
      expect(result.errors).toEqual([])
      const output = await css(result.code)
      const root = postcss.parse(output)
      const generated: Record<string, string> = {}
      root.walkAtRules((rule) => {
        if (rule.nodes?.length) generated[rule.params] = rule.toString()
      })
      expect(output).toContain(`${condition} .hint[data-v-test]`)
      const layered = generated['uni-input-placeholder-class']
      const scopedHint = '.uni-input-ph-hint[data-v-test]'
      expect(layered).toContain(
        `${condition} ${scopedHint}:where([uni-input])::placeholder`
      )
      expect(layered).toContain(
        `${scopedHint}:where([uni-input]):is(${condition})::placeholder`
      )
      const fallback = generated['not (color: revert-layer)']
      expect(fallback).toContain(
        `${condition} ${scopedHint}[uni-input]::placeholder`
      )
      expect(fallback).toContain(
        `${scopedHint}[uni-input]${condition}::placeholder`
      )
      expect(fallback).toContain('color: red')
      expect(fallback).not.toContain('width')
      expect(await css(output)).toBe(output)
    }
  )

  test('保留占位规则的媒体条件，回退跳过嵌套的业务层', async () => {
    const source = `@media (min-width: 768px) {
  .hint { color: red; width: 10px; }
  @layer card { .in-layer { color: blue; } }
}`
    const output = await css(source, ['hint', 'in-layer'])
    expect(output).toContain(source)
    const media = { name: 'media', params: '(min-width: 768px)' }
    const [unlayered, layered] = placeholderRules(output)
    expect(unlayered.parent).toMatchObject(media)
    expect(unlayered.toString()).toBe(
      '.uni-input-ph-hint:where([uni-input])::placeholder { color: red; }'
    )
    expect(layered.parent).toMatchObject({ name: 'layer', params: 'card' })
    expect(layered.parent?.parent).toMatchObject(media)
    expect(layered.toString()).toBe(
      '.uni-input-ph-in-layer:where([uni-input])::placeholder { color: blue; }'
    )
    const legacy = placeholderRules(output, true)
    expect(legacy).toHaveLength(1)
    expect(legacy[0].parent).toMatchObject(media)
    expect(legacy[0].toString()).toBe(
      '.uni-input-ph-hint[uni-input]::placeholder { color: red; }'
    )
    expect(await css(output, ['hint', 'in-layer'])).toBe(output)
  })

  test('原规则和两种占位规则分别保留媒体参数原文', async () => {
    const media = '@media screen /* original */ and (min-width: 768px)'
    const { css: output } = await postcss([
      uniappPlugin({ getInputPlaceholderClasses: () => new Set(['hint']) }),
      {
        postcssPlugin: 'rewrite-media-comment',
        OnceExit(root) {
          root.walkAtRules('media', (rule) => {
            const parent = rule.parent
            if (
              parent?.type === 'root' ||
              (parent?.type === 'atrule' && parent.name === 'layer')
            ) {
              const params = rule.raws.params!
              params.raw = params.raw.replace(
                'original',
                parent.type === 'root' ? 'business' : 'modern'
              )
            }
          })
        },
      },
    ]).process(`${media} { .hint { color: red } }`, { from: undefined })

    expect(
      output.match(/@media [^{]+/g)?.map((params) => params.trim())
    ).toEqual([
      media.replace('original', 'business'),
      media.replace('original', 'modern'),
      media,
    ])
  })

  test('默认 PostCSS 链仅在生成的现代层移除占位选择器前缀', async () => {
    const { css: output } = await postcss(
      initPostcssPlugin({
        uniApp: { getInputPlaceholderClasses: () => new Set(['hint']) },
        autoprefixer: {
          overrideBrowserslist: ['Chrome 49', 'Firefox 45', 'Safari 15'],
        },
      })
    ).process(
      `.hint { background-clip: text; }
      .native::placeholder { color: red; }
      .field :deep(input::placeholder) { color: blue; }
      :global(.form input::placeholder) { color: green; }`,
      { from: undefined }
    )

    const modern = placeholderRules(output)
    expect(modern.map((rule) => rule.selector)).toEqual([
      '.uni-input-ph-hint:where([uni-input])::placeholder',
    ])
    expect(modern[0].toString()).toContain('-webkit-background-clip: text')
    const legacy = placeholderRules(output, true)
    expect(legacy.map((rule) => rule.selector)).toEqual(
      expect.arrayContaining([
        '.uni-input-ph-hint[uni-input]::-webkit-input-placeholder',
        '.uni-input-ph-hint[uni-input]::-moz-placeholder',
        '.uni-input-ph-hint[uni-input]::placeholder',
        ':global(.form input:where([uni-input])::-webkit-input-placeholder)',
      ])
    )
    expect(output).toContain('.native::-webkit-input-placeholder')
    expect(output).toContain('.native::-moz-placeholder')
    const direct: string[] = []
    postcss.parse(output).walkAtRules('layer', (layer) => {
      if (layer.params === INPUT_PLACEHOLDER_DIRECT_LAYER) {
        layer.walkRules((rule) => {
          direct.push(rule.selector)
        })
      }
    })
    expect(direct).toEqual([
      '.native:where([uni-input])::placeholder',
      '.field :deep(input:where([uni-input])::placeholder)',
      ':global(.form input:where([uni-input])::placeholder)',
    ])
  })

  test.each(['.hint', '& .hint'])(
    '原生 CSS 嵌套占位类保留祖先和 Input 根上的匹配：%s',
    async (selector) => {
      const source = `.field { ${selector} { color: red; width: 10px; } }`
      const output = await css(source)
      expect(output).toContain(source)
      const [modern] = placeholderRules(output)
      expect(modern?.selectors).toEqual([
        '.field .uni-input-ph-hint:where([uni-input])::placeholder',
        '.uni-input-ph-hint:where([uni-input]):is(.field)::placeholder',
      ])
      const [legacy] = placeholderRules(output, true)
      expect(legacy?.selectors).toEqual([
        '.field .uni-input-ph-hint[uni-input]::placeholder',
        '.uni-input-ph-hint[uni-input].field::placeholder',
      ])
      expect(legacy.toString()).toContain('color: red')
      expect(legacy.toString()).not.toContain('width')
      expect(await css(output)).toBe(output)
    }
  )

  test('原生 CSS 媒体嵌套保留子规则与父选择器直接声明', async () => {
    const source = `.field {
  @media (min-width: 768px) {
    .hint { color: red; }
  }
}
.hint {
  @media (min-width: 768px) {
    font-weight: bold;
  }
}`
    const output = await css(source)
    expect(output).toContain(source)
    for (const legacy of [false, true]) {
      const rules = placeholderRules(output, legacy)
      expect(rules).toHaveLength(2)
      for (const rule of rules) {
        expect(rule.parent).toMatchObject({
          type: 'atrule',
          name: 'media',
          params: '(min-width: 768px)',
        })
      }
      expect(rules[0].selector).toContain('.field .uni-input-ph-hint')
      expect(rules[0].toString()).toContain('color: red')
      expect(rules[1].selector).toContain('.uni-input-ph-hint')
      expect(rules[1].toString()).toContain('font-weight: bold')
    }
  })

  test('原生 CSS 的嵌套声明按原顺序输出，并保留 & 的复合条件', async () => {
    const output = await css(`.hint {
  color: red;
  & { color: blue; }
  color: green;
  &.accent { font-weight: bold; }
}`)
    for (const legacy of [false, true]) {
      const rules = placeholderRules(output, legacy)
      const colors: string[] = []
      for (const rule of rules) {
        rule.walkDecls('color', (decl) => {
          colors.push(decl.value)
        })
      }
      expect(colors).toEqual(['red', 'blue', 'green'])
      const accent = rules.find((rule) =>
        rule.selector.includes('.uni-input-ph-hint.uni-input-ph-accent')
      )
      expect(accent?.toString()).toContain('font-weight: bold')
    }
  })

  test('父选择器列表保留原生 CSS 嵌套的最大权重', async () => {
    const output = await css('#email, .field { & .hint { color: red; } }')
    const [rule] = placeholderRules(output)
    const selector = rule?.selector.replace(/\s/g, '')
    expect(selector).toContain(':is(#email,.field).uni-input-ph-hint')
    const [legacy] = placeholderRules(output, true)
    expect(legacy?.selectors).toEqual([
      '#email .uni-input-ph-hint[uni-input]::placeholder',
      '.field .uni-input-ph-hint[uni-input]::placeholder',
      '.uni-input-ph-hint[uni-input]#email::placeholder',
      '.uni-input-ph-hint[uni-input].field::placeholder',
    ])
  })

  test('嵌套的 & 仅匹配占位类，未匹配的父分支保留权重', async () => {
    const output = await css('#email, .hint, .unused { & { color: red; } }')
    expect(
      placeholderRules(output).map((rule) => rule.selector.replace(/\s/g, ''))
    ).toEqual([
      ':is(#email:not(*),.uni-input-ph-hint,.unused:not(*)):where([uni-input])::placeholder',
    ])
  })

  test('只转换占位类命中的选择器，未使用的类保留原规则', async () => {
    const unrelated = Array.from(
      { length: 1000 },
      (_, index) => `.unrelated-${index} { color: brown; }`
    ).join('\n')
    const source = `${unrelated}\n.hint, .unused, .hint .child { color: red; }`
    const output = await css(source)
    expect(output).toContain(source)
    expect(placeholderRules(output).flatMap((rule) => rule.selectors)).toEqual([
      '.uni-input-ph-hint:where([uni-input])::placeholder',
    ])
    expect(
      placeholderRules(output, true).flatMap((rule) => rule.selectors)
    ).toEqual(['.uni-input-ph-hint[uni-input]::placeholder'])
    expect(await css(source, [])).toBe(source)
  })

  test('只为 CSS 入口记录可能生成占位样式的末端类', async () => {
    const entry = 'test.uvue?vue&type=style&index=1&scoped=test&lang.css'
    const record = jest.fn()
    const getInputPlaceholderStyleRecorder = jest.fn(() => record)
    const processor = postcss([
      uniappPlugin({
        getInputPlaceholderClasses: () => new Set(['hint']),
        getInputPlaceholderStyleRecorder,
      }),
    ])
    const source = String.raw`
      .ancestor .hint.future\+class { color: red; }
      .ancestor-only .label { color: purple; }
      .layout, .hint { padding: 12px; display: grid; }
      .direct::placeholder, .mixed { color: green; }
      .hover:hover { color: orange; }
      .hover-ancestor:hover .descendant { color: orange; }
      @media (min-width: 600px) { .inactive { color: blue; } }
    `
    const { css: output } = await processor.process(
      postcss.parse(source, { from: 'imported.css' }),
      { from: entry }
    )
    expect(getInputPlaceholderStyleRecorder).toHaveBeenCalledWith(entry)
    const names = new Set([
      'hint',
      'future+class',
      'label',
      'mixed',
      'descendant',
      'inactive',
    ])
    expect(record).toHaveBeenLastCalledWith(names)
    expect(output).toBe(await css(source))
    expect(
      await css(source, ['hint', 'direct', 'hover', 'hover-ancestor'])
    ).toBe(output)

    await processor.process(output, { from: entry })
    expect(record).toHaveBeenLastCalledWith(names)

    await processor.process('view { color: red; }', { from: entry })
    expect(record.mock.calls).toEqual([[names], [names], [new Set()]])
  })

  test('跨嵌套规则和条件记录能够继承的占位类', async () => {
    const source = `
      .ancestor .hint, .future {
        @media (min-width: 600px) { & { Color: red; } }
      }
      .conditional {
        @supports (display: grid) {
          @media (min-width: 600px) { --hint-Color: blue; }
        }
      }
      .outer { :is(.branch, .other) { color: green; } }
      .layout { @media (min-width: 600px) { & { padding: 12px; } } }
      .descendant-parent { & .child { color: blue; } }
      .middle-parent { & .middle { & { color: blue; } } }
      .hover-parent { &:hover { color: blue; } }
      .gate:hover, .joined {
        color: blue;
        @supports (display: grid) { &:is(.modifier, .alternative) { color: blue; } }
      }
    `
    const record = jest.fn()
    const processor = postcss([
      uniappPlugin({
        getInputPlaceholderClasses: () => new Set(['hint', 'other']),
        getInputPlaceholderStyleRecorder: () => record,
      }),
    ])
    const { css: output } = await processor.process(source, {
      from: 'test.css',
    })
    expect(output).toBe(await css(source, ['hint', 'other']))
    expect(record).toHaveBeenCalledWith(
      new Set([
        'hint',
        'future',
        'conditional',
        'branch',
        'other',
        'child',
        'middle',
        'gate',
        'joined',
        'modifier',
        'alternative',
      ])
    )
    expect(
      await css(source, [
        'hint',
        'other',
        'ancestor',
        'layout',
        'outer',
        'descendant-parent',
        'middle-parent',
        'hover-parent',
      ])
    ).toBe(output)
    const [inherited, conditional, branch] = placeholderRules(
      await css(source, ['future', 'conditional', 'branch'])
    )
    expect(inherited.selector).toContain('.uni-input-ph-future')
    expect(inherited.toString()).toContain('color: red')
    expect(conditional.selector).toContain('.uni-input-ph-conditional')
    expect(conditional.toString()).toContain('--hint-Color: blue')
    expect(branch.selector).toContain('.uni-input-ph-branch')
  })

  test('占位类的重要声明输出到独立的层，回退保留声明顺序', async () => {
    const source = '.hint { color: red; color: blue !important; }'
    const output = await css(source)
    expect(placeholderRules(output)[0].toString()).toContain('color: red')
    expect(placeholderRules(output)[0].toString()).not.toContain('!important')
    const important = postcss
      .parse(output)
      .nodes.find(
        (node) =>
          node.type === 'atrule' &&
          node.params === INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER
      )
    expect(important?.toString()).toContain('color: blue !important')
    expect(placeholderRules(output, true)[0].toString()).toContain(
      'color: red; color: blue !important;'
    )
    expect(await css(output)).toBe(output)
  })

  test('占位类沿用业务层显式声明的顺序', async () => {
    const output = await css(
      `@layer base, page;
@layer page { .hint { font-weight: bold; color: red !important; } }
@layer base { .hint { font-weight: normal; color: blue !important; } }`
    )
    const layers = postcss
      .parse(output)
      .nodes.filter(
        (node): node is postcss.AtRule =>
          node.type === 'atrule' &&
          (node.params === 'uni-input-placeholder-class' ||
            node.params === INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER)
      )
    expect(
      layers.map((layer) =>
        layer.nodes?.map((node) => (node as postcss.AtRule).params)
      )
    ).toEqual([
      ['base, page', 'page', 'base'],
      ['base, page', 'page', 'base'],
    ])
  })

  test.each([
    [
      '同一份样式的普通规则首先声明层',
      '@layer base { .card { color: cyan; } }',
      false,
      undefined,
    ],
    ['独立样式表提前声明层顺序', '@layer base, page;', true, undefined],
    [
      '媒体查询的普通规则首先声明层',
      '@media (min-width: 99999px) { @layer base { .card { color: cyan; } } }',
      false,
      '(min-width: 99999px)',
    ],
  ] as const)(
    '%s时保留直接占位及占位类的层顺序',
    async (_, first, separate, inactiveMedia?: string) => {
      const page = `@layer page {
      .field::placeholder { color: blue; font-weight: normal !important; }
      .hint { color: blue; font-weight: normal !important; }
    }`
      const base = `@layer base {
      .field::placeholder { color: red; font-weight: bold !important; }
      .hint { color: red; font-weight: bold !important; }
    }`
      const files = separate
        ? [first, page, base]
        : [[first, page, base].join('\n')]
      // 样式表由各自的 PostCSS 实例处理，浏览器按定义的顺序加载。
      const output = (await Promise.all(files.map((file) => css(file)))).join(
        '\n'
      )
      const expected = (names: string[]) => placeholderLayers.map(() => names)
      expect(placeholderLayerOrders(output)).toEqual(expected(['base', 'page']))
      if (inactiveMedia) {
        expect(placeholderLayerOrders(output, inactiveMedia)).toEqual(
          expected(['page', 'base'])
        )
      }
    }
  )

  test('仅有层序的样式表保留 import 和 namespace 在框架层序之前', async () => {
    const root = postcss.parse(
      await css(`
        @import url("data:text/css,");
        @namespace svg url("http://www.w3.org/2000/svg");
        @layer base;
        svg|circle { fill: red; }
      `)
    )

    expect(root.nodes.slice(0, 5)).toMatchObject([
      { type: 'atrule', name: 'import' },
      { type: 'atrule', name: 'namespace' },
      { type: 'atrule', name: 'layer', params: INPUT_PLACEHOLDER_LAYER_ORDER },
      { type: 'atrule', name: 'layer', params: 'base' },
      { type: 'rule', selector: 'svg|circle' },
    ])
  })

  test('各占位层只保留同作用域的首个空层，后续同名层仍可输出样式', async () => {
    const root = postcss.parse(
      await css(`
        @layer shared { .first { color: cyan; } }
        @layer other;
        @layer shared;
        @layer shared {
          input::placeholder { color: blue; font-size: 18px !important; }
          .hint { color: red; font-weight: bold !important; }
        }
        @layer shared { .last { color: tan; } }
      `)
    )
    const expected = [
      'color: blue',
      'font-size: 18px !important',
      'color: red',
      'font-weight: bold !important',
    ]

    for (const [index, name] of placeholderLayers.entries()) {
      const layer = root.nodes.find(
        (node): node is postcss.AtRule =>
          node.type === 'atrule' && node.params === name
      )!
      expect(
        layer.nodes?.map((node) => (node as postcss.AtRule).params)
      ).toEqual(['shared', 'other', 'shared'])
      expect((layer.nodes?.[0] as postcss.AtRule).nodes ?? []).toHaveLength(0)
      expect(layer.nodes?.[2].toString()).toContain(expected[index])
    }
  })

  test('不同媒体条件内的同名层分别保留首次声明', async () => {
    const root = postcss.parse(
      await css(`
        @media (min-width: 600px) { @layer shared; @layer shared {} }
        @media (min-width: 900px) { @layer shared {} @layer shared; }
      `)
    )

    for (const name of placeholderLayers) {
      const layer = root.nodes.find(
        (node): node is postcss.AtRule =>
          node.type === 'atrule' && node.params === name
      )!
      expect(layer.nodes).toMatchObject([
        { params: '(min-width: 600px)', nodes: [{ params: 'shared' }] },
        { params: '(min-width: 900px)', nodes: [{ params: 'shared' }] },
      ])
      for (const condition of layer.nodes ?? []) {
        expect((condition as postcss.AtRule).nodes).toHaveLength(1)
      }
    }
  })

  test('直接原生占位规则按重要性分层，保留普通分支和旧内核回退', async () => {
    const output = await css(`
      .hint { color: red; font-size: 15px !important; }
      @media (min-width: 600px) {
        .field::placeholder, .ordinary { color: green; font-size: 16px !important; }
      }
    `)
    const root = postcss.parse(output)
    const layers = new Map<string, string>()
    root.walkAtRules('layer', (rule) => {
      layers.set(rule.params, rule.toString())
    })
    const normal = layers.get(INPUT_PLACEHOLDER_DIRECT_LAYER)
    const important = layers.get(INPUT_PLACEHOLDER_DIRECT_IMPORTANT_LAYER)
    expect(root.first?.toString()).toBe(
      `@layer ${INPUT_PLACEHOLDER_LAYER_ORDER}`
    )
    expect(normal).toContain('@media (min-width: 600px)')
    expect(normal).toContain('.field:where([uni-input])::placeholder')
    expect(normal).toContain('color: green')
    expect(normal).not.toContain('!important')
    expect(important).toContain('.field:where([uni-input])::placeholder')
    expect(important).toContain('font-size: 16px !important')
    expect(output).toContain(
      '.field:where(:not([uni-input]))::placeholder, .ordinary'
    )
    const fallbackSelectors: string[] = []
    root.walkAtRules('supports', (rule) => {
      if (rule.params === INPUT_PLACEHOLDER_LEGACY_CONDITION) {
        rule.walkRules((child) => {
          fallbackSelectors.push(child.selector)
        })
      }
    })
    expect(fallbackSelectors).toContain('.field::placeholder, .ordinary')
    expect(await css(output)).toBe(output)
  })

  test('拆分直接占位时，普通分支和回退保留重写后的组件选择器', async () => {
    const output = await css(
      'view > .field::placeholder, button.caption { color: green; }',
      []
    )
    const selectors: Record<string, string[]> = {}
    postcss.parse(output).walkRules((rule) => {
      const group = rule.parent?.type === 'atrule' ? rule.parent.params : 'root'
      selectors[group] = rule.selectors
    })
    const field = 'div:where([uni-view]) > .field'
    const caption = ':is(div,span):where([uni-button]).caption'
    expect(selectors).toEqual({
      root: [`${field}:where(:not([uni-input]))::placeholder`, caption],
      [INPUT_PLACEHOLDER_LEGACY_CONDITION]: [`${field}::placeholder`, caption],
      [INPUT_PLACEHOLDER_DIRECT_LAYER]: [
        `${field}:where([uni-input])::placeholder`,
      ],
    })
  })

  test('Vue 展开 scoped deep 和 global 前分层，保留匹配范围和普通分支', async () => {
    const output = await css(`
      .field :deep(input::placeholder),
      .panel :deep(.inner input::placeholder),
      .panel :deep(.native::placeholder),
      :global(#form input::placeholder),
      :global(.global-field::placeholder),
      .caption { color: green; font-weight: bold !important; }
    `)
    const result = compileStyle({
      source: output,
      filename: 'test.vue',
      id: 'data-v-test',
      scoped: true,
    })
    expect(result.errors).toEqual([])
    const selectors: Record<string, string[]> = {}
    postcss.parse(result.code).walkRules((rule) => {
      const group = rule.parent?.type === 'atrule' ? rule.parent.params : 'root'
      selectors[group] = rule.selectors
    })
    const input = [
      '.field[data-v-test] input:where([uni-input])::placeholder',
      '.panel[data-v-test] .inner input:where([uni-input])::placeholder',
    ]
    const native = '.panel[data-v-test] .native'
    const globalInput = '#form input:where([uni-input])::placeholder'
    const direct = [
      ...input,
      `${native}:where([uni-input])::placeholder`,
      globalInput,
      '.global-field:where([uni-input])::placeholder',
    ]
    expect(selectors).toEqual({
      root: [
        `${native}:where(:not([uni-input]))::placeholder`,
        '.global-field:where(:not([uni-input]))::placeholder',
        '.caption[data-v-test]',
      ],
      [INPUT_PLACEHOLDER_LEGACY_CONDITION]: [
        ...input,
        `${native}::placeholder`,
        globalInput,
        '.global-field::placeholder',
        '.caption[data-v-test]',
      ],
      [INPUT_PLACEHOLDER_DIRECT_LAYER]: direct,
      [INPUT_PLACEHOLDER_DIRECT_IMPORTANT_LAYER]: direct,
    })
  })

  test('保留原生占位选择器的嵌套条件', async () => {
    const output = await css(`
      .field {
        &::placeholder {
          @media (min-width: 600px) { color: green; }
        }
      }
    `)
    const layer = postcss
      .parse(output)
      .nodes.find(
        (node) =>
          node.type === 'atrule' &&
          node.params === INPUT_PLACEHOLDER_DIRECT_LAYER
      )
      ?.toString()
    expect(layer).toContain('.field')
    expect(layer).toContain('&:where([uni-input])::placeholder')
    expect(layer).toContain('@media (min-width: 600px)')
  })

  test('显式限定 Input 的占位规则只生成有效分支', async () => {
    const output = await css(
      `
      input::placeholder { color: red; }
      input::placeholder, .caption { font-size: 16px; }
    `,
      []
    )
    const root = postcss.parse(output)
    const selector = 'input:where([uni-input])::placeholder'
    const rootRules = root.nodes.filter(
      (node): node is postcss.Rule => node.type === 'rule'
    )
    expect(rootRules.map((rule) => rule.selector)).toEqual(['.caption'])
    const selectors: string[] = []
    root.walkAtRules('layer', (layer) => {
      if (layer.params !== INPUT_PLACEHOLDER_DIRECT_LAYER) return
      layer.walkRules((rule) => {
        selectors.push(rule.selector)
      })
    })
    expect(selectors).toEqual([selector, selector])
    expect(output).toContain(selector + ', .caption')
    expect(await css(output, [])).toBe(output)
  })

  test('page 背景和 CSS 变量保留在页面滚动容器，继续转换 rpx', async () => {
    const output = await css(
      'page { background: red; --color:blue; width:10rpx }'
    )
    const rules = postcss.parse(output).nodes as postcss.Rule[]
    expect(rules.map((rule) => rule.selector)).toEqual(['uni-page-body'])
    expect(output).toContain('background: red; --color:blue')
    expect(output).not.toContain('10rpx')
  })

  test('嵌套规则和组合选择器中的 page 样式也不提升到 body', async () => {
    const output = await css(
      '@media (min-width: 768px) { page[data-v-test], .panel { background-color: var(--page-bg); --page-bg: red } }',
      ['panel']
    )
    expect(output).toContain(
      '@media (min-width: 768px) { uni-page-body[data-v-test], .panel { background-color: var(--page-bg); --page-bg: red } }'
    )
    expect(output).toContain('.uni-input-ph-panel[uni-input]::placeholder')
  })

  test.each([
    ['false', 'true'],
    ['true', undefined],
  ] as const)(
    '非蒸汽 Web 保留背景和变量提升：X=%s、DOM2=%s',
    async (x, dom2) => {
      process.env.UNI_APP_X = x
      if (dom2) process.env.UNI_APP_X_DOM2 = dom2
      else delete process.env.UNI_APP_X_DOM2
      expect(await css('page { background: red; --color:blue }')).toBe(
        'uni-page-body { background: red; --color:blue }\nbody { background: red; --color:blue }'
      )
    }
  )

  test.each([
    ['h5', 'true', undefined, 'uni-view'],
    ['h5', 'false', 'true', 'uni-view'],
    ['app', 'true', 'true', 'uni-view'],
    ['app-harmony', 'true', 'true', 'uni-view'],
    ['mp-weixin', 'true', 'true', 'view'],
  ] as const)(
    '不影响平台 %s、X=%s、DOM2=%s',
    async (platform, x, dom2, tag) => {
      process.env.UNI_PLATFORM = platform
      process.env.UNI_APP_X = x
      if (dom2) process.env.UNI_APP_X_DOM2 = dom2
      else delete process.env.UNI_APP_X_DOM2
      expect(await css('view { color:red }')).toBe(`${tag} { color:red }`)
    }
  )

  test('复用项目 DOM2 开关，不依赖派生的 VAPOR 环境变量', async () => {
    delete process.env.UNI_APP_X_VAPOR
    expect(await css('view { color:red }')).toBe(
      'div:where([uni-view]) { color:red }'
    )
    process.env.UNI_APP_X_VAPOR = 'true'
    delete process.env.UNI_APP_X_DOM2
    expect(await css('view { color:red }')).toBe('uni-view { color:red }')
  })

  test('匹配复合 View 根及可切换根，不将 Canvas 认作 View', async () => {
    const { JSDOM } = jest.requireActual('jsdom')
    const dom = new JSDOM(
      '<div uni-progress uni-view></div><canvas uni-canvas></canvas><div uni-button uni-view></div><span uni-button uni-text></span>'
    )
    try {
      async function count(tag: string) {
        const result = await css(`${tag} { color:red }`)
        const selector = (postcss.parse(result).first as postcss.Rule).selector
        return dom.window.document.querySelectorAll(selector).length
      }
      expect(await count('view')).toBe(2)
      expect(await count('canvas')).toBe(1)
      expect(await count('progress')).toBe(1)
      expect(await count('button')).toBe(2)
    } finally {
      dom.window.close()
    }
  })
})
