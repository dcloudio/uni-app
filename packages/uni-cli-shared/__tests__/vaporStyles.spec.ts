import fs from 'fs'
import path from 'path'
import postcss from 'postcss'

const styles = path.resolve(__dirname, '../../uni-h5/style')
const read = (file: string) => fs.readFileSync(path.join(styles, file), 'utf8')
const themeVariables: {
  default: Record<string, string>
  dark: Record<string, string>
} = require('../lib/uni-spec.json')

function resolveThemeColor(value: string, theme: 'default' | 'dark') {
  const match = /^var\((--[\w-]+)\)$/.exec(value)
  if (!match) return value

  const color = themeVariables[theme][match[1]]
  if (!color) {
    throw new Error(`uni-spec.json 的 ${theme} 主题缺少变量 ${match[1]}`)
  }
  return color
}

function expectedThemeColors(variable: string) {
  return {
    light: themeVariables.default[variable],
    dark: themeVariables.dark[variable],
  }
}

function getThemeColors(code: string, selector: string) {
  const colors: Record<string, string> = {}
  postcss.parse(code).walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return

    const parent = rule.parent
    if (
      parent?.type === 'root' ||
      (parent?.type === 'atrule' &&
        parent.name === 'media' &&
        parent.params === '(prefers-color-scheme: dark)')
    ) {
      rule.walkDecls('color', (decl) => {
        colors[parent.type === 'root' ? 'light' : 'dark'] = decl.value
      })
    }
  })
  if (colors.light === undefined) return {}

  const resolvedColors = {
    light: resolveThemeColor(colors.light, 'default'),
  } as Record<string, string>
  if (colors.dark !== undefined) {
    resolvedColors.dark = resolveThemeColor(colors.dark, 'dark')
  } else if (colors.light.startsWith('var(')) {
    // 独立组件样式只声明主题变量，暗色值由统一变量表提供。
    resolvedColors.dark = resolveThemeColor(colors.light, 'dark')
  }
  return resolvedColors
}

describe('Web Vapor 独立组件样式', () => {
  test.each([
    ['framework/uvue-vapor.css', 'uni-app div:where([uni-rich-text])'],
    ['../../uni-components/style/rich-text.css', 'uni-rich-text'],
  ])('%s 中 RichText 默认允许长单词换行', (file, selector) => {
    const css = postcss.parse(read(file))
    const rule = css.nodes.find(
      (node) => node.type === 'rule' && node.selector === selector
    )
    expect(rule?.toString()).toContain('overflow-wrap: break-word')
    expect(rule?.toString()).toContain('word-wrap: break-word')
  })

  test.each([
    ['framework/uvue-vapor.css', ':where(div[uni-rich-text])'],
    ['../../uni-components/style/rich-text.css', 'uni-rich-text'],
  ])('%s 中 RichText 适配明暗文字颜色并保持背景透明', (file, selector) => {
    const code = read(file)
    expect(getThemeColors(code, selector)).toEqual({
      light: '#000000',
      dark: '#e5e5e5',
    })
    const rule = postcss
      .parse(code)
      .nodes.find((node) => node.type === 'rule' && node.selector === selector)
    expect(rule?.toString()).toContain('background-color: transparent')
  })

  test('框架入口不再全量加载组件内部样式', () => {
    const code = read('framework/uvue-vapor.css')
    expect(code).not.toMatch(/^\s*@import\b/m)
    for (const selector of [
      '.uni-input-input',
      '.uni-textarea-textarea',
      '.uni-scroll-view-content',
      '.uni-video-slots',
      '.uni-toast',
      '[uni-ad]',
      '[uni-ad-content-page',
      '[uni-ad-draw',
      '[uni-camera',
      '[uni-live-player',
      '[uni-live-pusher',
    ]) {
      expect(code).not.toContain(selector)
    }
    expect(code).toContain('div:where([uni-view])')
    expect(code).toContain('span:where([uni-text])')
    expect(code).toContain('img:where([uni-image])')
  })

  test('View 和 Text 使用零权重的 --uni-text 默认颜色', () => {
    const code = read('framework/uvue-vapor.css')
    expect(
      getThemeColors(code, ':where(div[uni-view], span[uni-text])')
    ).toEqual({
      light: themeVariables.default['--uni-text'],
      dark: themeVariables.dark['--uni-text'],
    })
  })

  test('Icon 颜色使用标签权重，优先于 View 默认颜色', () => {
    const selectors: string[] = []
    postcss.parse(read('vapor/icon.css')).walkDecls('color', (decl) => {
      if (decl.parent?.type === 'rule') selectors.push(decl.parent.selector)
    })
    expect(selectors).toContain('div:where([uni-icon])')
    for (const selector of selectors) {
      expect(selector).toMatch(/^div:where\(.*\)$/)
    }
  })

  test('页面通过 flex 占满导航栏和 tabBar 剩余空间，dialogPage 覆盖窗口', () => {
    const code = read('framework/uvue-vapor.css')
    const rules = new Map<string, Record<string, string>>()
    postcss.parse(code).walkRules((rule) => {
      for (const selector of rule.selectors) {
        const normalizedSelector = selector.replace(/\s+/g, ' ')
        const declarations = rules.get(normalizedSelector) || {}
        rule.walkDecls((decl) => {
          declarations[decl.prop] = decl.value
        })
        rules.set(normalizedSelector, declarations)
      }
    })
    expect(rules.get('html')).toMatchObject({
      'overscroll-behavior': 'none',
      overflow: 'hidden',
    })
    expect(rules.get(':where(html)')).toMatchObject({
      'background-color': 'var(--uni-page-bg)',
      color: 'var(--uni-text)',
    })
    expect(rules.get('body')).not.toHaveProperty('background-color')
    expect(rules.get('body')).not.toHaveProperty('color')
    expect(rules.get('body')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      'overscroll-behavior': 'none',
      overflow: 'hidden',
    })
    for (const selector of ['#app', 'uni-app', 'uni-app uni-main']) {
      expect(rules.get(selector)).toMatchObject({
        display: 'flex',
        'flex-direction': 'column',
        flex: '1',
        'min-height': '0',
      })
    }
    expect(rules.get('uni-app uni-content')).toMatchObject({
      flex: '1',
      height: 'auto',
      'min-height': '0',
    })
    expect(rules.get('uni-app uni-page-body')).toMatchObject({
      position: 'relative',
      flex: '1',
      'min-height': '0',
      'overflow-y': 'auto',
      'overflow-x': 'hidden',
    })
    for (const property of [
      'top',
      'right',
      'bottom',
      'left',
      'overscroll-behavior',
    ]) {
      expect(rules.get('uni-app uni-page-body')).not.toHaveProperty(property)
    }
    expect(rules.get('uni-app uni-page-head')).toMatchObject({
      position: 'relative',
      'flex-shrink': '0',
      'z-index': '998',
    })
    expect(rules.get('uni-app uni-page-head .uni-page-head')).toMatchObject({
      position: 'absolute',
      top: '0',
      right: '0',
      left: '0',
    })
    expect(rules.get('uni-app uni-page-refresh')).toMatchObject({
      position: 'absolute',
      'z-index': '997',
      'pointer-events': 'none',
    })
    expect(
      rules.get("uni-app uni-page-head[uni-page-head-type='default']")?.order
    ).toBe('-2')
    for (const position of ['top', 'bottom']) {
      expect(
        rules.get(`uni-app uni-tabbar.uni-tabbar-${position}`)
      ).toMatchObject({
        position: 'relative',
        'flex-shrink': '0',
      })
    }
    expect(rules.get('uni-app uni-tabbar.uni-tabbar-top')?.order).toBe('-1')
    for (const position of ['top', 'bottom']) {
      expect(
        rules.get(`uni-app uni-tabbar.uni-tabbar-${position} .uni-tabbar`)
      ).toMatchObject({
        position: 'absolute',
        right: '0',
        left: '0',
      })
    }
    expect(
      rules.get(
        'uni-app.uni-app--showtabbar.uni-app--tabbar-top uni-page-refresh:not([data-type])'
      )?.top
    ).toContain('--tab-bar-height')
    expect(rules.get('uni-app uni-page-body[data-type]')).toMatchObject({
      '--background-color-content': 'transparent',
      'background-color': 'var(--background-color-content)',
      position: 'fixed',
      'z-index': 'calc(999 + var(--uni-dialog-page-index, 0) * 3)',
      top: '0',
      right: '0',
      bottom: '0',
      left: '0',
    })
    expect(code).not.toContain('data-page-head')
    expect(rules.has('uni-app uni-page-head[data-type]')).toBe(false)
    expect(rules.get('uni-app uni-page-refresh[data-type]')?.position).toBe(
      'fixed'
    )
    expect(rules.get('uni-app uni-page-refresh[data-type]')?.['z-index']).toBe(
      'calc(1000 + var(--uni-dialog-page-index, 0) * 3)'
    )
    expect(code).not.toContain('uni-page-wrapper')
    expect(code).not.toContain('uni-page-body::after')
  })

  test('video 独立样式保留旧实现的内部规则，不再依赖旧 CSS', () => {
    const code = read('vapor/video.css')
    expect(code).not.toMatch(/^\s*@import\b/m)
    expect(code).not.toMatch(/^uni-video[\s{[,:]/m)
    // 比较内部规则，防止遗漏视频控制栏样式。
    const selectors = new Set<string>()
    const normalize = (selector: string) =>
      selector.replace(/"/g, "'").replace(/\s+/g, ' ').trim()
    postcss.parse(code).walkRules((rule) => {
      selectors.add(normalize(rule.selector))
    })
    postcss.parse(read('video.css')).walkRules((rule) => {
      if (rule.selector.startsWith('.')) {
        expect(selectors.has(normalize(rule.selector))).toBe(true)
      }
    })
  })

  test('Input 的原生根和简化占位结构各有默认样式', () => {
    const code = read('vapor/input.css')
    expect(code).not.toMatch(/uni-input-(wrapper|content)|^\s*@import\b/m)
    const colors = expectedThemeColors('--uni-placeholder-text')
    expect(
      getThemeColors(code, ':where(input[uni-input])::placeholder')
    ).toEqual(colors)
    expect(getThemeColors(code, ':where(.uni-input-placeholder)')).toEqual(
      colors
    )
  })

  test('Input 单节点使用 flex，自定义占位基于网格单元格绝对定位', () => {
    const code = read('vapor/input.css')
    const rules = new Map<string, string>()
    postcss.parse(code).walkRules((rule) => {
      if (rule.parent?.type === 'root')
        rules.set(rule.selector, rule.toString())
    })
    const native = rules.get(':where(input[uni-input])')
    expect(native).toContain('flex-shrink: 0')
    expect(native?.match(/min-height: [^;]+/g)).toEqual([
      'min-height: min(1.4em, 22.4px)',
      'min-height: min(1lh, 22.4px)',
    ])
    expect(native).toContain('text-align: left')
    expect(native).not.toMatch(/\b(width|justify-self|align-self):/)
    const input = rules.get(':where(.uni-input-input)')
    expect(input).toContain('display: flex')
    expect(input).toContain('min-height: 0')
    expect(input).toContain('text-align: inherit')
    const placeholder = rules.get(':where(.uni-input-placeholder)')
    expect(placeholder).toContain('position: absolute')
    expect(placeholder).toContain('grid-area: 1 / 1 / 2 / 2')
    expect(placeholder).toContain('left: 0')
    expect(placeholder).toContain('right: 0')
    expect(placeholder).toContain('align-self: center')
    expect(placeholder).toContain('pointer-events: none')
    expect(placeholder).not.toContain('margin-inline-start:')
    const field = rules.get(':where(div[uni-input]) > :where(.uni-input-input)')
    expect(field).toContain('place-self: stretch')
    const framework = postcss.parse(read('framework/uvue-vapor.css'))
    const view = framework.nodes.find(
      (node) =>
        node.type === 'rule' && node.selector === 'div:where([uni-view])'
    )
    expect(view?.toString()).toContain('display: flex')
    const wrapper = framework.nodes.find(
      (node) =>
        node.type === 'rule' && node.selector === 'div:where([uni-input])'
    )
    expect(wrapper?.toString()).toContain('display: grid')
    expect(wrapper?.toString()).toContain(
      'grid-template: minmax(0, 1fr) / minmax(0, 1fr)'
    )
    const roots = framework.nodes.find(
      (node) =>
        node.type === 'rule' &&
        node.selector === 'uni-app :is(div, input):where([uni-input])'
    )
    expect(roots?.toString()).toContain('line-height: 1.4em')
  })

  test('Input 保留内部插入光标继承，移除旧表单样式', () => {
    const css = postcss.parse(read('vapor/input.css'))
    const caretSelectors: string[] = []
    css.walkRules((rule) => {
      rule.walkDecls('caret-color', () => {
        caretSelectors.push(rule.selector)
      })
    })
    expect(caretSelectors).toEqual([
      'uni-app :where(div[uni-input]) > .uni-input-input',
    ])
    expect(css.toString()).not.toContain('.uni-input-form')
  })

  test.each(['input', 'textarea'])(
    '%s 禁用时根节点显示禁止光标，内部输入框继承根节点光标',
    (name) => {
      const cursors: Record<string, string> = {}
      postcss.parse(read(`vapor/${name}.css`)).walkRules((rule) => {
        rule.walkDecls('cursor', ({ value }) => {
          cursors[rule.selector] = value
        })
      })
      const disabled = `[uni-${name}][uni-disabled]`
      expect(cursors).toEqual({
        [`:is(div, ${name}):where(${disabled})`]: 'not-allowed',
        [`uni-app :where(div${disabled}) > .uni-${name}-${name}`]: 'inherit',
      })
    }
  )

  test('单层 scroll-view 只保留滚动条样式，不覆盖宿主尺寸和 flex 布局', () => {
    const code = read('vapor/scroll-view.css')
    postcss.parse(code).walkRules((rule) => {
      if (rule.selector.includes('::')) return
      rule.walkDecls((decl) => {
        expect(decl.prop).not.toMatch(
          /^((min-|max-)?(width|height)$|display$|flex-|align-|justify-)/
        )
      })
    })
  })

  test('Textarea 两种根节点共用尺寸，辅助节点沿网格内容区对齐', () => {
    const framework = postcss.parse(read('framework/uvue-vapor.css'))
    const declarations = (sheet: postcss.Root, selector: string) =>
      sheet.nodes
        .find(
          (node) => node.type === 'rule' && node.selectors.includes(selector)
        )
        ?.toString()
    const root = declarations(
      framework,
      'uni-app :is(div, textarea):where([uni-textarea])'
    )
    expect(root).toContain('width: 300px')
    expect(root).toContain('height: 150px')
    expect(
      declarations(framework, 'uni-app textarea:where([uni-textarea])')
    ).toContain('display: flex')
    const grid = declarations(framework, 'uni-app div:where([uni-textarea])')
    expect(grid).toContain('display: grid')
    expect(grid).toContain('grid-template: minmax(0, 1fr) / minmax(0, 1fr)')
    const code = read('vapor/textarea.css')
    expect(code).not.toMatch(/^\s*@import\b/m)
    const sheet = postcss.parse(code)
    for (const selector of [
      '.uni-textarea-placeholder',
      '.uni-textarea-line',
      '.uni-textarea-compute',
    ]) {
      const rule = declarations(sheet, selector)
      expect(rule).toContain('position: absolute')
      expect(rule).toContain('grid-area: 1 / 1 / 2 / 2')
    }
    const field = declarations(
      sheet,
      ':where(div[uni-textarea]) > :where(.uni-textarea-textarea)'
    )
    expect(field).toContain('place-self: stretch')
    expect(field).not.toContain('position: absolute')
    expect(
      declarations(
        sheet,
        ":where(div[uni-textarea][auto-height='true']) > :where(.uni-textarea-textarea)"
      )
    ).toContain('min-height: inherit')
  })

  test('textarea 测量层使用纵向 flex 忽略空白占位文本', () => {
    const declarations: Record<string, string> = {}
    postcss.parse(read('vapor/textarea.css')).walkRules((rule) => {
      if (!rule.selectors.includes('.uni-textarea-compute')) return
      rule.walkDecls(({ prop, value }) => {
        declarations[prop] = value
      })
    })
    expect(declarations).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
    })
  })

  test.each(['input', 'textarea'])('%s 保留 placeholder 和暗色样式', (name) => {
    const code = read(`vapor/${name}.css`)
    const selector =
      name === 'input'
        ? ':where(.uni-input-placeholder)'
        : '.uni-textarea-placeholder'
    expect(getThemeColors(code, selector)).toEqual(
      expectedThemeColors('--uni-placeholder-text')
    )
    const field =
      name === 'input' ? 'input[uni-input]' : '.uni-textarea-textarea'
    expect(getThemeColors(code, `:where(${field})::placeholder`)).toEqual(
      expectedThemeColors('--uni-placeholder-text')
    )
    expect(code).not.toContain('uni-field-selection')
    expect(code).toContain('caret-color: inherit')
  })

  test.each(['input', 'textarea'])(
    '%s 禁用态的默认颜色由根节点提供',
    (name) => {
      const code = read(`vapor/${name}.css`)
      const disabledRoot = `:is(div, ${name}):where([uni-${name}][uni-disabled])`
      expect(getThemeColors(code, disabledRoot)).toEqual(
        expectedThemeColors('--uni-disabled-text')
      )
      const field = `.uni-${name}-${name}`
      expect(getThemeColors(code, `:where(${field})`)).toEqual({
        light: 'inherit',
      })
      expect(getThemeColors(code, `${field}:disabled`)).toEqual({})
      expect(getThemeColors(code, `${field}[readonly]`)).toEqual({})
    }
  )
})
