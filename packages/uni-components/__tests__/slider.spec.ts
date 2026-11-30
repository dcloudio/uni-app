import fs from 'fs'
import path from 'path'
import ts from 'typescript'
import { computed, ref } from 'vue'
import * as colorStyles from '../src/vue/slider/utils'

type Node = {
  tag: string
  props: Record<string, any>
  children: Node[]
}

function loadSlider(file: string) {
  const source = fs.readFileSync(
    path.resolve(__dirname, '../src/vue/slider', file),
    'utf8'
  )
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.React,
      jsxFactory: 'h',
    },
  }).outputText
  const imports: Record<string, any> = {
    vue: {
      computed,
      ref,
      inject: () => false,
      onMounted: () => {},
      onBeforeUnmount: () => {},
      watch: () => {},
    },
    '../../helpers/component': {
      defineBuiltInComponent: (value: any) => value,
    },
    '../../helpers/UniElement': { UniElement: class {} },
    '../../helpers/useTouchtrack': {},
    '../../helpers/useEvent': {
      useCustomEvent: () => jest.fn(),
      withWebEvent: (value: any) => value,
    },
    '../form': { uniFormKey: Symbol() },
    './utils': colorStyles,
  }
  const module = { exports: {} as any }
  const h = (tag: string, props: any, ...children: any[]) => ({
    tag,
    props: props || {},
    children: children.flat().filter((value) => typeof value === 'object'),
  })
  new Function('require', 'module', 'exports', 'h', output)(
    (id: string) => {
      if (!(id in imports)) throw new Error('缺少测试依赖：' + id)
      return imports[id]
    },
    module,
    module.exports,
    h
  )
  return module.exports.default
}

function find(root: Node, className: string): Node {
  const nodes = [root]
  while (nodes.length) {
    const node = nodes.shift()!
    if (node.props.class === className) return node
    nodes.push(...node.children)
  }
  throw new Error('缺少 slider 节点：' + className)
}

describe.each([
  ['index.tsx', 'uni-slider-handle-wrapper', 'uni-slider-track'],
  ['index-x.tsx', 'uni-slider-track', 'uni-slider-track-value'],
])('slider 颜色 %s', (file, backgroundClass, activeClass) => {
  const component = loadSlider(file)
  function setup(values: Record<string, any> = {}) {
    const props: Record<string, any> = {}
    for (const [key, value] of Object.entries(component.props)) {
      props[key] = (value as any).default
    }
    Object.assign(props, values)
    return {
      props,
      render: component.setup(props, { emit: jest.fn() }) as () => Node,
    }
  }

  test('未指定颜色时不生成行内背景色，让 CSS 决定主题颜色', () => {
    const { render } = setup()
    const root = render()
    expect(
      find(root, backgroundClass).props.style?.backgroundColor
    ).toBeUndefined()
    expect(find(root, activeClass).props.style?.backgroundColor).toBeUndefined()
  })

  test('显式指定默认色时也优先于旧颜色属性', () => {
    const { render } = setup({
      backgroundColor: '#e9e9e9',
      color: 'red',
      activeColor: '#007aff',
      selectedColor: 'green',
    })
    const root = render()
    expect(find(root, backgroundClass).props.style.backgroundColor).toBe(
      '#e9e9e9'
    )
    expect(find(root, activeClass).props.style.backgroundColor).toBe('#007aff')
  })

  test('颜色移除后恢复 CSS，并支持旧属性回退', () => {
    const { props, render } = setup({
      color: 'red',
      selectedColor: 'green',
    })
    expect(find(render(), backgroundClass).props.style.backgroundColor).toBe(
      'red'
    )
    expect(find(render(), activeClass).props.style.backgroundColor).toBe(
      'green'
    )
    props.color = ''
    props.selectedColor = ''
    expect(
      find(render(), backgroundClass).props.style?.backgroundColor
    ).toBeUndefined()
    expect(
      find(render(), activeClass).props.style?.backgroundColor
    ).toBeUndefined()
  })

  test('清空新颜色属性后回退到旧属性，再清空后交给 CSS', () => {
    const { props, render } = setup({
      backgroundColor: 'red',
      color: 'green',
      activeColor: 'blue',
      selectedColor: 'orange',
    })
    props.backgroundColor = ''
    props.activeColor = ''
    expect(find(render(), backgroundClass).props.style.backgroundColor).toBe(
      'green'
    )
    expect(find(render(), activeClass).props.style.backgroundColor).toBe(
      'orange'
    )
    props.color = ''
    props.selectedColor = ''
    expect(
      find(render(), backgroundClass).props.style?.backgroundColor
    ).toBeUndefined()
    expect(
      find(render(), activeClass).props.style?.backgroundColor
    ).toBeUndefined()
  })

  test('禁用及重新启用时保留显式颜色', () => {
    const { props, render } = setup({
      backgroundColor: '#e9e9e9',
      activeColor: '#007aff',
    })
    for (const disabled of [true, false]) {
      props.disabled = disabled
      expect(find(render(), backgroundClass).props.style.backgroundColor).toBe(
        '#e9e9e9'
      )
      expect(find(render(), activeClass).props.style.backgroundColor).toBe(
        '#007aff'
      )
    }
  })

  test('disabled 使用 CSS 状态，切换后不残留行内默认色', () => {
    const { props, render } = setup({ disabled: true })
    expect(render().children[0].props.class).toContainEqual({
      'uni-slider-disabled': true,
    })
    expect(
      find(render(), backgroundClass).props.style?.backgroundColor
    ).toBeUndefined()
    props.disabled = false
    expect(render().children[0].props.class).toContainEqual({
      'uni-slider-disabled': false,
    })
  })

  if (file === 'index-x.tsx') {
    test.each([true, false, '', 'false'])(
      '底层 input 的 disabled 转为布尔值：%p',
      (disabled) => {
        const { render } = setup({ disabled })
        expect(
          find(render(), 'uni-slider-browser-input-range').props.disabled
        ).toBe(!!disabled)
      }
    )

    test('activeBackgroundColor 清空后依次回退到 activeColor 和 selectedColor', () => {
      const { props, render } = setup({
        activeBackgroundColor: 'purple',
        activeColor: '#007aff',
        selectedColor: 'green',
      })
      props.activeBackgroundColor = ''
      expect(find(render(), activeClass).props.style.backgroundColor).toBe(
        '#007aff'
      )
      props.activeColor = ''
      expect(find(render(), activeClass).props.style.backgroundColor).toBe(
        'green'
      )
    })

    test('activeBackgroundColor 优先，禁用状态同步到底层 input', () => {
      const { render } = setup({
        activeBackgroundColor: 'purple',
        activeColor: '#007aff',
        selectedColor: 'green',
        disabled: true,
      })
      expect(find(render(), activeClass).props.style.backgroundColor).toBe(
        'purple'
      )
      expect(
        find(render(), 'uni-slider-browser-input-range').props.disabled
      ).toBe(true)
    })
  }
})
