import fs from 'fs'
import path from 'path'
import ts from 'typescript'
import { computed, effectScope, nextTick, reactive, ref, watch } from 'vue'
import type { EffectScope, Ref } from 'vue'
import * as colorStyles from '../src/vue/slider/utils'

type Node = {
  tag: string
  props: Record<string, any>
  children: Node[]
}

function loadSlider(file: string) {
  const mounted: Array<() => void> = []
  const refs: Ref<any>[] = []
  const trigger = jest.fn()
  const testing = {
    mounted,
    refs,
    trigger,
    track: null as ((event: any) => void) | null,
    form: null as { addField: jest.Mock } | null,
  }
  const source = fs.readFileSync(
    path.resolve(__dirname, '../src/vue/slider', file),
    'utf8'
  )
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.React,
      jsxFactory: 'h',
    },
  }).outputText
  const imports: Record<string, any> = {
    vue: {
      computed,
      ref: (value: unknown) => {
        const result = ref(value)
        refs.push(result)
        return result
      },
      inject: () => testing.form || false,
      onMounted: (callback: () => void) => mounted.push(callback),
      onBeforeUnmount: () => {},
      watch,
    },
    '../../helpers/component': {
      defineBuiltInComponent: (value: any) => value,
    },
    '../../helpers/UniElement': { UniElement: class {} },
    '../../helpers/useTouchtrack': {
      useTouchtrack: (_element: unknown, callback: (event: any) => void) => {
        testing.track = callback
      },
    },
    '../../helpers/useEvent': {
      useCustomEvent: () => trigger,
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
  return {
    component: module.exports.default,
    SliderElement: module.exports.UniSliderElement,
    testing,
  }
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
])('slider %s', (file, backgroundClass, activeClass) => {
  const { component, SliderElement, testing } = loadSlider(file)
  const scopes: EffectScope[] = []
  const windows: Array<{ close: () => void }> = []
  afterEach(() => {
    scopes.splice(0).forEach((scope) => scope.stop())
    windows.splice(0).forEach((window) => window.close())
  })
  function setup(values: Record<string, any> = {}, form = false) {
    const props: Record<string, any> = {}
    for (const [key, value] of Object.entries(component.props)) {
      props[key] = (value as any).default
    }
    Object.assign(props, values)
    const reactiveProps = reactive(props)
    testing.mounted.length = 0
    testing.refs.length = 0
    testing.trigger.mockClear()
    testing.track = null
    testing.form = form ? { addField: jest.fn() } : null
    const emit = jest.fn()
    const scope = effectScope()
    scopes.push(scope)
    const render = scope.run(() =>
      component.setup(reactiveProps, { emit })
    ) as () => Node
    const callbacks = [...testing.mounted]
    const refs = [...testing.refs]
    function mount() {
      const { JSDOM } = jest.requireActual('jsdom')
      const dom = new JSDOM('<input type="range">')
      windows.push(dom.window)
      const input = dom.window.document.querySelector(
        'input'
      ) as HTMLInputElement
      for (const name of ['min', 'max', 'step']) {
        input.setAttribute(name, String(reactiveProps[name]))
      }
      input.value = String(reactiveProps.modelValue ?? reactiveProps.value)
      const span = { style: {}, innerText: '', offsetWidth: 0 }
      const nodes: Record<string, any> = {
        '.uni-slider-browser-input-range': input,
        '.uni-slider-track-value': { style: {} },
        '.uni-slider-thumb-value': { style: {} },
        '.uni-slider-track': { style: {} },
        '.uni-slider-thumb': { style: {} },
        '.uni-slider-value': span,
      }
      const element = Object.assign(SliderElement ? new SliderElement() : {}, {
        querySelector: (selector: string) => nodes[selector],
        attachVmProps: () => {},
        offsetWidth: 100,
        getBoundingClientRect: () => ({ left: 0 }),
      })
      refs[0].value = element
      refs[1].value = span
      if (file === 'index.tsx') refs[2].value = {}
      callbacks.forEach((callback) => callback())
      return { element: refs[0].value, input }
    }
    return {
      props: reactiveProps,
      render,
      emit,
      mount,
      trigger: testing.trigger,
      form: testing.form,
    }
  }

  test('modelValue 为 0 时优先于 value，外部更新不派发模型事件', async () => {
    const { props, render, emit, mount } = setup({ modelValue: 0, value: 40 })
    const { element } = mount()
    expect(element.value).toBe(0)
    props.modelValue = 25
    await nextTick()
    expect(element.value).toBe(25)
    props.value = 60
    await nextTick()
    expect(element.value).toBe(25)
    props.modelValue = undefined
    await nextTick()
    expect(element.value).toBe(60)
    expect(emit).not.toHaveBeenCalled()
    if (file === 'index-x.tsx') {
      expect(find(render(), 'uni-slider-browser-input-range').props.value).toBe(
        60
      )
    }
  })

  test('外部 value 更新继续兼容，未绑定模型时也不会反向更新', async () => {
    const { props, emit, mount } = setup({ value: 10 })
    const { element } = mount()
    props.value = 20
    await nextTick()
    expect(element.value).toBe(20)
    expect(emit).not.toHaveBeenCalled()
  })

  test('外部模型超出范围时显示边界值，不反向更新模型', async () => {
    const { props, emit, mount } = setup({ modelValue: 20 })
    const { element } = mount()
    props.modelValue = 200
    await nextTick()
    expect(element.value).toBe(100)
    props.modelValue = -10
    await nextTick()
    expect(element.value).toBe(0)
    expect(emit).not.toHaveBeenCalled()
  })

  test('min 与 max 相等时轨道宽度为 0%，不生成 NaN', () => {
    const { render, mount } = setup({ modelValue: 10, min: 10, max: 10 })
    const { element } = mount()
    if (file === 'index.tsx') {
      expect(find(render(), activeClass).props.style.width).toBe('0%')
    } else {
      expect(element.trackValue.style.width).toBe('0%')
    }
  })

  test('表单重置同步模型，重复重置不重复更新', () => {
    const { emit, mount, form, render } = setup({ modelValue: 20 }, true)
    mount()
    if (file === 'index.tsx') {
      const previous = global.getComputedStyle
      global.getComputedStyle = (() => ({ marginLeft: '0px' })) as any
      try {
        render().props.onClick({ x: 50 })
      } finally {
        global.getComputedStyle = previous
      }
    } else {
      find(render(), 'uni-slider-browser-input-range').props.onInput({
        target: { value: '50' },
      })
    }
    emit.mockClear()
    const field = form!.addField.mock.calls[0][0]
    field.reset()
    expect(emit).toHaveBeenCalledWith(
      'update:modelValue',
      file === 'index.tsx' ? 0 : 20
    )
    expect(emit).toHaveBeenCalledWith(
      'update:value',
      file === 'index.tsx' ? 0 : 20
    )
    expect(emit).toHaveBeenCalledTimes(2)
    field.reset()
    expect(emit).toHaveBeenCalledTimes(2)
  })

  test('用户拖动时同步数值，结束交互不重复派发模型更新', () => {
    const { render, emit, mount, trigger } = setup({ modelValue: 20 })
    const { input } = mount()
    if (file === 'index.tsx') {
      const previous = global.getComputedStyle
      global.getComputedStyle = (() => ({ marginLeft: '0px' })) as any
      try {
        testing.track!({ detail: { state: 'move', x: 50 } })
        testing.track!({ detail: { state: 'end', x: 50 } })
      } finally {
        global.getComputedStyle = previous
      }
    } else {
      input.value = '50'
      const props = find(render(), 'uni-slider-browser-input-range').props
      props.onInput({ target: input })
      props.onChange({ target: input })
    }
    expect(emit.mock.calls).toEqual([
      ['update:modelValue', 50],
      ['update:value', 50],
    ])
    expect(trigger.mock.calls.map((call) => call[0])).toEqual([
      'changing',
      'change',
    ])
  })

  test('禁用时用户操作不更新模型', () => {
    const { render, emit, mount, trigger } = setup({
      modelValue: 20,
      disabled: true,
    })
    const { input } = mount()
    if (file === 'index.tsx') {
      render().props.onClick({ x: 50 })
      testing.track!({ detail: { state: 'move', x: 50 } })
    } else {
      input.value = '50'
      const props = find(render(), 'uni-slider-browser-input-range').props
      props.onInput({ target: input })
      props.onChange({ target: input })
    }
    expect(emit).not.toHaveBeenCalled()
    expect(trigger).not.toHaveBeenCalled()
  })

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
    test('模型赋值按 input 的实际步进值渲染，并在重置时同步实际数值', async () => {
      const { props, emit, mount, form } = setup(
        { modelValue: 15, step: 10 },
        true
      )
      const { element, input } = mount()
      const initialValue = Number(input.value)
      expect(element.value).toBe(initialValue)
      props.modelValue = 35
      await nextTick()
      const value = Number(input.value)
      expect(element.value).toBe(value)
      expect(element.trackValue.style.width).toBe(value + '%')
      expect(element.inputValue.innerText).toBe(value.toString())
      expect(emit).not.toHaveBeenCalled()
      form!.addField.mock.calls[0][0].reset()
      expect(emit).toHaveBeenCalledWith('update:modelValue', initialValue)
    })

    test('仅收到 change 时也同步模型，相同值不重复更新', () => {
      const { render, emit, mount } = setup({ modelValue: 20 })
      const { input } = mount()
      input.value = '60'
      const props = find(render(), 'uni-slider-browser-input-range').props
      props.onChange({ target: input })
      props.onChange({ target: input })
      expect(emit.mock.calls).toEqual([
        ['update:modelValue', 60],
        ['update:value', 60],
      ])
    })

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
