import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import { execFileSync } from 'child_process'
import jscc from 'rollup-plugin-jscc'
import ts from 'typescript'

// 真实 Vapor runtime 必须配套加载同版本 shared，避免使用工作区的 VDOM 版本。
jest.mock('@vue/shared', () =>
  jest.requireActual(
    '../../uni-cli-shared/lib/dom2/web/@vue/shared/dist/shared.cjs.js'
  )
)

const root = path.resolve(__dirname, '../../..')
const components = 'packages/uni-components/src/'

async function preprocess(file: string, vapor: boolean, nodeJs = false) {
  const plugin = jscc({
    values: {
      _X_: 1,
      _X_VAPOR_: +vapor,
      _NODE_JS_: +nodeJs,
      _X_VAPOR_SSR_: 0,
    },
  })
  return (
    await (plugin.load as any).call({}, path.join(root, components, file))
  ).code as string
}

function evaluate(code: string, imports: Record<string, any>) {
  const module = { exports: {} as any }
  const output = ts.transpileModule(code, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText
  new Function('require', 'module', 'exports', output)(
    (id: string) => {
      if (!(id in imports)) throw new Error('缺少测试依赖：' + id)
      return imports[id]
    },
    module,
    module.exports
  )
  return module.exports
}

describe('旧表单组件的 Vapor 过渡适配', () => {
  let dom: any
  let vue: any
  let helpers: any
  let inputElement: any
  let textareaElement: any
  let cjsTextarea: any
  let resizeTextarea: (height: number) => void
  let nativeElements: any
  let NativeUniElement: any
  let fixDisabledColor = false
  const inputs: Record<string, any> = {}
  const apps: any[] = []
  const globals = new Map<string, any>()

  beforeAll(async () => {
    const { JSDOM } = jest.requireActual('jsdom')
    dom = new JSDOM('<!DOCTYPE html><body></body>')
    for (const name of [
      'window',
      'document',
      'Node',
      'Element',
      'HTMLElement',
      'SVGElement',
      'Text',
      'Comment',
      'ShadowRoot',
      'customElements',
      'getComputedStyle',
      '__PLATFORM__',
      '__X__',
      '__NODE_JS__',
    ]) {
      globals.set(name, (global as any)[name])
      ;(global as any)[name] = name === '__PLATFORM__' ? 'h5' : dom.window[name]
    }
    Object.assign(global, { __X__: true, __NODE_JS__: false })
    vue = jest.requireActual(
      path.join(root, 'packages/uni-h5-vue/dist-x-vapor/vue.runtime.cjs.js')
    )
    helpers = evaluate(await preprocess('helpers/form-vapor.ts', true), { vue })
    const nodeRequire = createRequire(
      path.join(root, 'packages/uni-h5/package.json')
    )
    const jsxDir = path.dirname(nodeRequire.resolve('vue-jsx'))
    const compiler = nodeRequire.resolve('@vue-jsx/compiler', {
      paths: [jsxDir],
    })
    const runtime = path.join(
      path.dirname(
        nodeRequire.resolve('@vue-jsx/runtime', { paths: [jsxDir] })
      ),
      'vapor.js'
    )
    const compile = async (name: string, nodeJs = false) =>
      execFileSync(
        process.execPath,
        [
          '-e',
          `
      const fs = require('fs'); const compiler = require(${JSON.stringify(
        compiler
      )});
      process.stdout.write(compiler.transform(fs.readFileSync(0, 'utf8'), {
        filename: '${name}.tsx', vapor: true
      }).code)
    `,
        ],
        {
          input: await preprocess(`vue/${name}/index-vapor.tsx`, true, nodeJs),
          encoding: 'utf8',
        }
      )
    class UniElement extends HTMLElement {
      attachVmProps() {}
    }
    const defineComponent = evaluate(
      await preprocess('helpers/component-vapor.ts', true),
      { vue }
    ).defineComponent
    const shared = jest.requireActual(
      '../../uni-cli-shared/lib/dom2/web/@vue/shared/dist/shared.cjs.js'
    )
    const uniShared = jest.requireActual('@dcloudio/uni-shared')
    NativeUniElement = evaluate(
      await preprocess('helpers/UniElement-vapor.ts', true),
      { '@vue/shared': shared, '@dcloudio/uni-shared': uniShared }
    ).UniElement
    nativeElements = evaluate(
      await preprocess('vue/web-vapor-elements.ts', true),
      {
        '../helpers/UniElement': { UniElement: NativeUniElement },
        '@dcloudio/uni-shared': uniShared,
      }
    )
    nativeElements.installWebVaporElements(dom.window)
    inputElement = evaluate(
      await preprocess('vue/input/element-vapor.ts', true),
      { vue, '../web-vapor-elements': nativeElements }
    )
    textareaElement = evaluate(
      await preprocess('vue/textarea/element-vapor.ts', true),
      { vue, '../web-vapor-elements': nativeElements }
    )
    const builtIn = evaluate(await preprocess('helpers/component.ts', true), {
      '@vue/shared': shared,
      './component-vapor': { defineComponent },
      './animation': { default: {} },
    })
    const fields = evaluate(await preprocess('helpers/useField.ts', true), {
      vue,
      '@vue/shared': shared,
      '@dcloudio/uni-shared': {},
      '@dcloudio/uni-core': {
        getCurrentPageId: () => 1,
        registerViewMethod() {},
      },
      './form-vapor': helpers,
      './throttle': jest.requireActual(
        path.join(root, components, 'helpers/throttle')
      ),
      './useEvent': {
        useCustomEvent:
          (_: any, emit: Function) =>
          (name: string, _event: Event, detail: any) =>
            emit(name, { detail }),
      },
      './useUserAction': {
        useUserAction: () => ({ state: { userAction: true } }),
      },
      './useKeyboard': { props: {}, emit: [], useKeyboard() {} },
    })
    const fieldHelpers = {
      ...fields,
      useField(...args: any[]) {
        return { ...fields.useField(...args), fixDisabledColor }
      },
    }
    const inputState = evaluate(
      await preprocess('vue/input/useInput.ts', true),
      {
        vue,
        '@vue/shared': shared,
        '../../helpers/useField': fieldHelpers,
        './utils': { resolveDigitDecimalPoint() {} },
      }
    )
    const textareaState = evaluate(
      await preprocess('vue/textarea/useTextarea.ts', true),
      {
        vue,
        '@vue/shared': shared,
        '@dcloudio/uni-shared': { LINEFEED: '\n' },
        '../../helpers/useField': fieldHelpers,
        '../../helpers/useScopedAttrs': evaluate(
          await preprocess('helpers/useScopedAttrs.ts', true),
          { vue }
        ),
      }
    )
    for (const name of ['input', 'textarea']) {
      const imports = {
        vue,
        '@vue/shared': shared,
        '@dcloudio/uni-shared': { LINEFEED: '\n' },
        '/vue-jsx/vapor': evaluate(fs.readFileSync(runtime, 'utf8'), { vue }),
        '../../helpers/component': builtIn,
        '../../helpers/UniElement': { UniElement },
        './element-vapor': name === 'input' ? inputElement : textareaElement,
        './useInput': inputState,
        './useTextarea': textareaState,
        '../../helpers/useField': fieldHelpers,
        './utils': { resolveDigitDecimalPoint() {} },
        '../resize-sensor/index-vapor': {
          default: vue.defineVaporComponent({
            props: { initial: Boolean },
            emits: ['resize'],
            setup(_props: any, { emit }: any) {
              // JSDOM 不计算布局，通过真实 resize 事件协议验证高度与行数处理。
              resizeTextarea = (height) => emit('resize', { height })
              return document.createElement('uni-resize-sensor')
            },
          }),
        },
      }
      inputs[name] = evaluate(await compile(name), imports).default
      if (name === 'textarea') {
        const resizeSensor = evaluate(await compile('resize-sensor', true), {
          ...imports,
          './useResizeSensor': evaluate(
            await preprocess('vue/resize-sensor/useResizeSensor.ts', true),
            { vue, '@vue/shared': shared }
          ),
        })
        cjsTextarea = evaluate(await compile(name, true), {
          ...imports,
          '../resize-sensor/index-vapor': resizeSensor,
        }).default
      }
    }
  }, 30000)

  afterEach(() => {
    fixDisabledColor = false
    apps.splice(0).forEach((app) => app.unmount())
    Object.assign(global, { __NODE_JS__: false })
    document.body.innerHTML = ''
    jest.useRealTimers()
  })
  afterAll(() => {
    dom.window.close()
    globals.forEach((value, name) => {
      if (value === undefined) delete (global as any)[name]
      else (global as any)[name] = value
    })
  })

  function mount(setup: Function, form?: any, label?: any) {
    const Child = vue.defineVaporComponent({ setup })
    const app = vue.createVaporApp(
      vue.defineVaporComponent({
        setup() {
          if (form) vue.provide('UNI_FORM_CTX', form)
          if (label) vue.provide('UNI_LABEL_CTX', label)
          return vue.createComponent(Child)
        },
      })
    )
    app.config.warnHandler = (message: string) => {
      throw new Error(message)
    }
    app.config.errorHandler = (error: Error) => {
      throw error
    }
    const host = document.createElement('div')
    document.body.appendChild(host)
    app.mount(host)
    apps.push(app)
    return { app, host }
  }

  function createLabel(web = true) {
    // 使用已同步 Label 的实际注册、选取逻辑，避免模拟实现掩盖多按钮联动问题。
    const source = fs
      .readFileSync(
        path.join(
          root,
          'uni-ext-api/uni_modules/uni-form/components/label/label.vue'
        ),
        'utf8'
      )
      .match(/<script[^>]*>([\s\S]*?)<\/script>/)![1]
    const props = vue.reactive({ for: '', disabled: false })
    const { preprocess } = jest.requireActual(
      path.join(root, 'packages/uni-preprocess')
    )
    const script = preprocess(source, {
      type: 'js',
      context: { WEB: web, APP: !web },
    }).code
    const label = evaluate(
      `import { defineProps, withDefaults, defineOptions, provide } from 'test-macros';
      import { computed, shallowRef, watch, onBeforeUnmount } from 'vue';
      ${script}
      export { ctx, handleTap, children };`,
      {
        vue: {
          computed: vue.computed,
          shallowRef: vue.shallowRef,
          watch: vue.watch,
          onBeforeUnmount() {},
        },
        '../common.ts': evaluate(
          preprocess(
            fs.readFileSync(
              path.join(
                root,
                'uni-ext-api/uni_modules/uni-form/components/common.ts'
              ),
              'utf8'
            ),
            { type: 'js', context: { WEB: web, APP: !web } }
          ).code,
          {}
        ),
        './global.ts': { UniLabelElement: class {} },
        'test-macros': {
          defineProps: () => props,
          withDefaults: (props: any) => props,
          defineOptions() {},
          provide() {},
        },
      }
    )
    return { ...label, props }
  }

  test.each(['DOMTokenList', '数组'])(
    'Label 兼容 %s 类型的 classList',
    (kind) => {
      const label = createLabel(kind === 'DOMTokenList')
      const activate = jest.fn()
      label.ctx.register({ id: 'button', activate, getDisabled: () => false })
      for (const [className, blocked] of [
        ['', false],
        ['button-hover', false],
        ['custom-button button-hover', false],
        ['custom-child', false],
        ['custom uni-checkbox-input', true],
        ['uni-radio-input custom', true],
        ['custom uni-switch-input', true],
      ] as const) {
        const element = document.createElement('span')
        element.className = className
        const event = {
          target:
            kind === 'DOMTokenList'
              ? element
              : { classList: Array.from(element.classList) },
        }
        activate.mockClear()
        // 直接调用以捕获异常，避免 DOM 事件派发仅向控制台报告监听器错误。
        expect(() => label.handleTap(event)).not.toThrow()
        expect(activate).toHaveBeenCalledTimes(blocked ? 0 : 1)
        if (!blocked) expect(activate).toHaveBeenCalledWith(event)
      }
    }
  )

  test('字段取最新值、重置初始值，并处理改名、空名称和卸载', () => {
    const fields = new Map<string, any>()
    const form = {
      registerField: (field: any) => fields.set(field.name, field),
      unregisterField: (name: string) => fields.delete(name),
    }
    const props = vue.reactive({ name: 'input' })
    const state = vue.reactive({ value: 'initial' })
    const { app } = mount(() => {
      helpers.useVaporFormField(props, state)
      return document.createElement('input')
    }, form)
    state.value = 'edited'
    expect(fields.get('input').getValue()).toBe('edited')
    fields.get('input').reset()
    expect(state.value).toBe('initial')
    props.name = 'textarea'
    expect([...fields.keys()]).toEqual(['textarea'])
    props.name = ''
    expect(fields.size).toBe(0)
    props.name = 'restored'
    expect(fields.has('restored')).toBe(true)
    app.unmount()
    apps.pop()
    expect(fields.size).toBe(0)
  })

  test('没有 Form/Label 时可独立使用，不产生注入警告', () => {
    mount(() => {
      helpers.useVaporFormField({ name: 'standalone' }, { value: '' })
      return vue.createComponent(inputs.input)
    })
  })

  test.each(['input', 'textarea'])(
    '%s 使用原生输入节点并同步输入、重置、焦点和禁用状态',
    async (name) => {
      const fields = new Map<string, any>()
      const form = {
        registerField: (field: any) => fields.set(field.name, field),
        unregisterField: (name: string) => fields.delete(name),
      }
      const props = vue.reactive({
        name: 'field',
        value: 'initial',
        disabled: false,
        focus: false,
      })
      const update = jest.fn()
      const { host } = mount(
        () =>
          vue.createComponent(inputs[name], {
            name: () => props.name,
            modelValue: () => props.value,
            disabled: () => props.disabled,
            focus: () => props.focus,
            'onUpdate:modelValue': () => update,
          }),
        form
      )
      await vue.nextTick()
      const element = host.querySelector(name) as HTMLInputElement
      expect(host.firstElementChild).toBe(element)
      expect(host.children).toHaveLength(1)
      expect(element.hasAttribute(`uni-${name}`)).toBe(true)
      expect(element.value).toBe('initial')
      element.value = 'edited'
      element.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
      await vue.nextTick()
      expect(update).toHaveBeenCalledWith('edited')
      expect(fields.get('field').getValue()).toBe('edited')
      fields.get('field').reset()
      await vue.nextTick()
      expect(element.value).toBe('initial')
      props.value = 'external'
      await vue.nextTick()
      expect(element.value).toBe('external')
      props.name = 'renamed'
      props.focus = true
      await vue.nextTick()
      expect([...fields.keys()]).toEqual(['renamed'])
      expect(document.activeElement).toBe(element)
      props.disabled = true
      await vue.nextTick()
      expect(element.disabled).toBe(true)
    }
  )

  test.each(['input', 'textarea'])(
    '%s 的 modelModifiers.lazy 仅在 change 时更新 modelValue',
    async (name) => {
      jest.useFakeTimers()
      const value = vue.ref('initial')
      const updateModel = jest.fn((next: string) => {
        value.value = next
      })
      const updateValue = jest.fn()
      const input = jest.fn()
      const { host } = mount(() =>
        vue.createComponent(inputs[name], {
          modelValue: () => value.value,
          modelModifiers: { lazy: true },
          'onUpdate:modelValue': () => updateModel,
          'onUpdate:value': () => updateValue,
          onInput: () => input,
        })
      )
      const field = host.querySelector(name) as HTMLInputElement
      await vue.nextTick()

      field.value = 'edited'
      field.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
      await vue.nextTick()
      jest.advanceTimersByTime(100)
      await vue.nextTick()
      expect(updateModel).not.toHaveBeenCalled()
      expect(updateValue).toHaveBeenCalledWith('edited')
      expect(input).toHaveBeenCalledTimes(1)

      field.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
      await vue.nextTick()
      expect(updateModel).toHaveBeenCalledTimes(1)
      expect(updateModel).toHaveBeenCalledWith('edited')
      expect(value.value).toBe('edited')
    }
  )

  test.each([true, false])(
    'textarea 在 change 回调前提交 lazy 模型（先触发 input=%s）',
    async (inputFirst) => {
      const value = vue.ref('initial')
      const change = jest.fn((event: { detail: { value: string } }) => ({
        modelValue: value.value,
        eventValue: event.detail.value,
      }))
      const parentChange = jest.fn()
      const { host } = mount(() =>
        vue.createComponent(inputs.textarea, {
          modelValue: () => value.value,
          modelModifiers: { lazy: true },
          'onUpdate:modelValue': () => (next: string) => {
            value.value = next
          },
          onChange: () => change,
        })
      )
      const field = host.querySelector('textarea')!
      host.addEventListener('change', parentChange)
      await vue.nextTick()

      field.value = 'edited'
      if (inputFirst) {
        field.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
      }
      expect(value.value).toBe('initial')

      field.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
      expect(change).toHaveBeenCalledTimes(1)
      expect(change).toHaveReturnedWith({
        modelValue: 'edited',
        eventValue: 'edited',
      })
      expect(parentChange).not.toHaveBeenCalled()
    }
  )

  test('Input 原生根节点首次 ref 可见即具备 Element 能力，更新不重新绑定', async () => {
    const node = vue.shallowRef()
    const value = vue.ref('initial')
    const initialized = jest.spyOn(inputElement, 'initInputElement')
    let mountedRoot: any
    const { host } = mount(() => {
      const component = vue.createComponent(inputs.input, {
        value: () => value.value,
        id: () => 'native-input',
        placeholder: () => '请输入',
      })
      vue.setStaticTemplateRef(component, node)
      vue.onMounted(() => {
        mountedRoot = node.value
        expect(mountedRoot.value).toBe('initial')
        expect(mountedRoot.uniTagName).toBe('INPUT')
      })
      return component
    })
    try {
      const root = node.value
      expect(root).toBe(mountedRoot)
      expect(root).toBe(host.querySelector('#native-input'))
      expect(root).toBeInstanceOf(dom.window.HTMLInputElement)
      expect(root).toBeInstanceOf(NativeUniElement)
      expect(root).toBeInstanceOf(inputElement.UniInputElement)
      expect(root).toBe(host.firstElementChild)
      expect(host.children).toHaveLength(1)
      expect(root.children).toHaveLength(0)
      expect(root.placeholder).toBe('请输入')
      expect(root.constructor).toBe(dom.window.HTMLInputElement)
      expect(root.setAttribute).toBe(dom.window.Element.prototype.setAttribute)
      expect(root.removeAttribute).toBe(
        dom.window.Element.prototype.removeAttribute
      )
      expect(root.attachVmProps).toBeUndefined()
      expect(root.__uniDataset).toBeUndefined()
      expect(dom.window.customElements.get('uni-input')).toBeUndefined()
      expect(root.focus).toBe(dom.window.HTMLElement.prototype.focus)
      await expect(root.getBoundingClientRectAsync()).resolves.toMatchObject({
        width: 0,
        height: 0,
      })
      root.focus({ preventScroll: true })
      expect(document.activeElement).toBe(root)
      root.value = 'manual'
      expect(root.value).toBe('manual')
      value.value = 'updated'
      await vue.nextTick()
      expect(root.value).toBe('updated')
      expect(node.value).toBe(root)
      expect(initialized).toHaveBeenCalledTimes(1)
      class Derived extends inputElement.UniInputElement {}
      expect(root).not.toBeInstanceOf(Derived)
      const plain = document.createElement('input')
      plain.setAttribute('uni-view', '')
      expect(plain).not.toBeInstanceOf(inputElement.UniInputElement)
    } finally {
      initialized.mockRestore()
    }
  })

  test.each(['', 'scoped-hint'])(
    'Input 根节点只继承直接父组件的作用域，class=%s',
    async (placeholderClass) => {
      const Field = vue.defineVaporComponent({
        __scopeId: 'data-v-field',
        setup() {
          const root = document.createElement('section')
          vue.insert(
            vue.createComponent(inputs.input, {
              class: () => 'field',
              'placeholder-class': () => placeholderClass,
              placeholder: () => '请输入',
            }),
            root
          )
          return root
        },
      })
      const Outer = vue.defineVaporComponent({
        __scopeId: 'data-v-outer',
        setup() {
          const root = document.createElement('article')
          vue.insert(vue.createComponent(Field), root)
          return root
        },
      })
      const { host } = mount(() => vue.createComponent(Outer))
      await vue.nextTick()
      const root = host.querySelector('[uni-input].field')!
      expect(root.hasAttribute('data-v-field')).toBe(true)
      expect(root.hasAttribute('data-v-outer')).toBe(false)
      if (placeholderClass) {
        expect(root.querySelector('input')!.hasAttribute('data-v-field')).toBe(
          false
        )
      }
    }
  )

  test.each([
    ['input', '单节点', {}],
    ['input', '自定义占位', { 'placeholder-style': () => 'color: red' }],
    ['textarea', '单节点', {}],
    ['textarea', '自定义占位', { 'placeholder-style': () => 'color: red' }],
    ['textarea', 'auto-height', { 'auto-height': () => true }],
    ['textarea', 'linechange', { onLinechange: () => jest.fn() }],
  ] as const)(
    '%s 根节点支持父组件转发页面外部类，模式=%s',
    async (name, mode, attrs) => {
      const inputClass = vue.ref('custom-input')
      const Wrapper = vue.defineVaporComponent({
        __reserved: true,
        setup: () => vue.createComponent(inputs[name], attrs, null, true),
      })
      const Field = vue.defineVaporComponent({
        __scopeId: 'data-v-field',
        props: { inputClass: String },
        externalClasses: ['input-class'],
        setup(props: { inputClass: string }) {
          const field = (getClass: () => string | string[]) =>
            vue.createComponent(inputs[name], {
              ...attrs,
              class: getClass,
            })
          return [
            vue.createComponent(Wrapper, { class: () => 'local' }),
            field(() => ['uni-my-input', props.inputClass]),
            field(() => props.inputClass),
          ]
        },
      })
      const Page = vue.defineVaporComponent({
        __scopeId: 'data-v-page',
        setup() {
          const root = document.createElement('section')
          vue.insert(
            vue.createComponent(Field, {
              'input-class': () => inputClass.value,
            }),
            root
          )
          return root
        },
      })
      const { host } = mount(() => vue.createComponent(Page))
      const [local, ...roots] = Array.from(
        host.querySelectorAll(`[uni-${name}]`)
      )
      expect(local.matches('.local[data-v-field]')).toBe(true)
      expect(local.hasAttribute('data-v-page')).toBe(false)
      expect(roots).toHaveLength(2)
      for (const root of roots) {
        expect(root.localName).toBe(mode === '单节点' ? name : 'div')
        expect(root.matches('.custom-input[data-v-page]')).toBe(true)
      }
      expect(roots[0].matches('.uni-my-input[data-v-field]')).toBe(true)

      inputClass.value = 'new-input'
      await vue.nextTick()
      for (const root of roots) {
        expect(root.matches('.new-input[data-v-page]')).toBe(true)
        expect(root.classList.contains('custom-input')).toBe(false)
      }
      inputClass.value = ''
      await vue.nextTick()
      for (const root of roots) {
        expect(root.hasAttribute('data-v-page')).toBe(false)
        expect(root.hasAttribute('data-v-field')).toBe(true)
      }
    }
  )

  test('Input 占位节点只继承外部类来源的作用域', async () => {
    const Field = vue.defineVaporComponent({
      __scopeId: 'data-v-field',
      setup() {
        const root = document.createElement('section')
        vue.insert(
          [
            vue.createComponent(inputs.input, {
              'placeholder-class': () => 'scoped-hint secondary-hint',
              placeholder: () => '外部占位类',
            }),
            vue.createComponent(inputs.input, {
              'placeholder-style': () => 'color: red',
              placeholder: () => '占位行内样式',
            }),
          ],
          root
        )
        return root
      },
    })
    const Outer = vue.defineVaporComponent({
      __scopeId: 'data-v-outer',
      setup() {
        const root = document.createElement('article')
        vue.insert(vue.createComponent(Field), root)
        return root
      },
    })
    const { host } = mount(() => vue.createComponent(Outer))
    await vue.nextTick()
    const [classHint, styleHint] = Array.from(
      host.querySelectorAll<HTMLElement>('.uni-input-placeholder')
    )
    expect(Array.from(classHint.classList)).toEqual([
      'uni-input-placeholder',
      'scoped-hint',
      'secondary-hint',
    ])
    expect(classHint.hasAttribute('data-v-field')).toBe(true)
    expect(classHint.hasAttribute('data-v-outer')).toBe(false)
    expect(styleHint.style.color).toBe('red')
    expect(styleHint.hasAttribute('data-v-field')).toBe(false)
    expect(styleHint.hasAttribute('data-v-outer')).toBe(false)
  })

  test('Input 的业务 dataset 透传保留原始值，实例隔离且不拦截手动属性操作', async () => {
    const data = vue.ref({ count: 1 })
    const enabled = vue.ref(true)
    const click = jest.fn((event: Event) => {
      expect(event.currentTarget).toBe(first)
      expect((event.currentTarget as any).dataset).toBe(dataset)
    })
    const { host } = mount(() => [
      vue.createComponent(inputs.input, {
        $: [() => (enabled.value ? { 'data-payload': data.value } : {})],
        onClick: () => click,
      }),
      vue.createComponent(inputs.input),
    ])
    const [first, second] = Array.from(
      host.querySelectorAll('input[uni-input]')
    ) as any[]
    const dataset = first.dataset
    expect(dataset.get('payload')).toBe(data.value)
    expect(first.getAttribute('data-payload')).toBe('[object Object]')
    expect(second.dataset).not.toBe(dataset)
    expect(second.dataset.has('payload')).toBe(false)
    first.click()
    expect(click).toHaveBeenCalledTimes(1)
    expect(click.mock.calls[0][0].target).toBe(first)
    first.setAttribute('data-payload', 'manual')
    expect(dataset.get('payload')).toBe(data.value)
    data.value = { count: 2 }
    await vue.nextTick()
    expect(dataset.get('payload')).toBe(data.value)
    enabled.value = false
    await vue.nextTick()
    expect(dataset.has('payload')).toBe(false)
    expect(first.hasAttribute('data-payload')).toBe(false)
  })

  test.each([
    ['custom-hint', undefined],
    [undefined, 'color: red'],
    ['input-placeholder', 'color: red'],
  ])(
    'Input 多节点结构内更新自定义占位，class=%s、style=%s',
    async (placeholderClass, placeholderStyle) => {
      const props = vue.reactive({
        placeholderClass,
        placeholderStyle,
        placeholder: '请输入',
      })
      const { host } = mount(() =>
        vue.createComponent(inputs.input, {
          placeholderClass: () => props.placeholderClass,
          placeholderStyle: () => props.placeholderStyle,
          placeholder: () => props.placeholder,
        })
      )
      await vue.nextTick()
      const root = host.querySelector('div[uni-input][uni-view]')!
      const field = root.querySelector<HTMLInputElement>(':scope > input')!
      const getPlaceholder = () =>
        root.querySelector<HTMLElement>(':scope > .uni-input-placeholder')
      const placeholder = getPlaceholder()!
      expect(host.firstElementChild).toBe(root)
      expect(Array.from(root.children)).toEqual([field, placeholder])
      expect(field.placeholder).toBe('')
      expect(placeholder.textContent).toBe('请输入')
      if (placeholderClass) {
        expect(placeholder.classList.contains(placeholderClass)).toBe(true)
      }
      expect(placeholder.style.color).toBe(placeholderStyle ? 'red' : '')

      props.placeholderClass = 'updated-hint'
      props.placeholderStyle = 'color: blue'
      props.placeholder = '更新后的占位'
      await vue.nextTick()
      expect(host.firstElementChild).toBe(root)
      expect(root.querySelector('input')).toBe(field)
      expect(getPlaceholder()).toBe(placeholder)
      expect(placeholder.classList.contains('updated-hint')).toBe(true)
      expect(placeholder.style.color).toBe('blue')
      expect(placeholder.textContent).toBe('更新后的占位')

      field.value = '已输入'
      field.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
      await vue.nextTick()
      expect(getPlaceholder()).toBeNull()
      expect(Array.from(root.children)).toEqual([field])
      field.value = ''
      field.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
      await vue.nextTick()
      expect(getPlaceholder()?.textContent).toBe('更新后的占位')
      expect(root.querySelector('input')).toBe(field)

      props.placeholderClass = ''
      await vue.nextTick()
      expect(host.firstElementChild).toBe(root)
      expect(getPlaceholder()?.classList.contains('updated-hint')).toBe(false)
      expect(getPlaceholder()?.style.color).toBe('blue')

      props.placeholderStyle = ''
      await vue.nextTick()
      expect(host.firstElementChild).toBe(root)
      expect(root.querySelector('input')).toBe(field)
      expect(field.placeholder).toBe('')
      expect(getPlaceholder()?.style.color).toBe('')
      expect(getPlaceholder()?.textContent).toBe('更新后的占位')
    }
  )

  test.each([undefined, 'custom-hint'])(
    'Input 的 Enter 只触发 confirm，保留普通 keyup 和捕获监听，class=%s',
    (placeholderClass) => {
      const calls: string[] = []
      const { host } = mount(() =>
        vue.createComponent(inputs.input, {
          ...(placeholderClass === undefined
            ? {}
            : { placeholderClass: () => placeholderClass }),
          onConfirm: () => () => calls.push('confirm'),
          onKeydown: () => () => calls.push('keydown'),
          onKeyupCapture: () => () => calls.push('keyup-capture'),
          onKeyup: () => () => calls.push('keyup'),
          onKeyupOnce: () => () => calls.push('keyup-once'),
        })
      )
      const field = host.querySelector('input')!
      function press(key: string) {
        for (const type of ['keydown', 'keyup']) {
          field.dispatchEvent(
            new dom.window.KeyboardEvent(type, { key, bubbles: true })
          )
        }
      }
      press('Enter')
      expect(calls.splice(0)).toEqual(['keydown', 'keyup-capture', 'confirm'])
      press('a')
      expect(calls.splice(0)).toEqual([
        'keydown',
        'keyup-capture',
        'keyup',
        'keyup-once',
      ])
      press('b')
      expect(calls).toEqual(['keydown', 'keyup-capture', 'keyup'])
    }
  )

  test.each([undefined, 'custom-hint'])(
    'Input 切换搜索和禁用时复用原生输入、保留事件和 ref，class=%s',
    async (placeholderClass) => {
      jest.useFakeTimers()
      fixDisabledColor = true
      const props = vue.reactive({
        confirmType: 'search',
        disabled: false,
        value: 'initial',
      })
      const confirm = jest.fn()
      const update = jest.fn()
      const node = vue.shallowRef()
      const { host } = mount(() => {
        const component = vue.createComponent(inputs.input, {
          confirmType: () => props.confirmType,
          disabled: () => props.disabled,
          modelValue: () => props.value,
          ...(placeholderClass === undefined
            ? {}
            : { placeholderClass: () => placeholderClass }),
          onConfirm: () => confirm,
          'onUpdate:modelValue': () => update,
        })
        vue.setStaticTemplateRef(component, node)
        return component
      })
      await vue.nextTick()
      const root = node.value
      const field = host.querySelector('input')!
      const form = document.createElement('form')
      document.body.append(form)
      form.append(host)
      expect(root).toBe(host.firstElementChild)
      expect(root).toBeInstanceOf(inputElement.UniInputElement)
      expect(field.type).toBe('search')
      expect(field.form).toBeNull()
      expect(host.querySelector('form')).toBeNull()
      root.value = 'search'
      field.dispatchEvent(
        new dom.window.KeyboardEvent('keyup', { key: 'Enter', bubbles: true })
      )
      expect(confirm.mock.calls[0][0].detail.value).toBe('search')

      root.focus()
      expect(document.activeElement).toBe(field)
      props.disabled = true
      props.confirmType = 'done'
      await vue.nextTick()
      expect(field.readOnly).toBe(true)
      expect(root.hasAttribute('uni-disabled')).toBe(true)
      expect(document.activeElement).not.toBe(field)
      expect(field.type).toBe('text')
      expect(field.form).toBe(form)

      props.disabled = false
      props.confirmType = 'search'
      props.value = 'updated'
      await vue.nextTick()
      jest.advanceTimersByTime(100)
      await vue.nextTick()
      expect(field.readOnly).toBe(false)
      expect(root.hasAttribute('uni-disabled')).toBe(false)
      expect(field.form).toBeNull()
      expect(field.type).toBe('search')
      expect(root.value).toBe('updated')
      expect(node.value).toBe(root)
      expect(Array.from(host.querySelectorAll('input'))).toEqual([field])
      root.focus()
      expect(document.activeElement).toBe(field)
      field.value = 'typed'
      field.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
      await vue.nextTick()
      expect(update.mock.calls).toEqual([['typed']])
    }
  )

  test.each([
    ['custom-hint', ''],
    ['', 'color: red'],
  ])(
    'Input 初始化为单节点后仍使用原生占位，class=%s、style=%s',
    async (placeholderClass, placeholderStyle) => {
      const updated = vue.ref(false)
      const { host } = mount(() =>
        vue.createComponent(inputs.input, {
          placeholderClass: () => (updated.value ? placeholderClass : ''),
          placeholderStyle: () => (updated.value ? placeholderStyle : ''),
          placeholder: () => (updated.value ? '更新后的占位' : '原生占位'),
        })
      )
      await vue.nextTick()
      const field = host.querySelector<HTMLInputElement>('input[uni-input]')!
      expect(host.firstElementChild).toBe(field)
      expect(field.placeholder).toBe('原生占位')

      updated.value = true
      await vue.nextTick()
      expect(Array.from(host.children)).toEqual([field])
      expect(field.placeholder).toBe('更新后的占位')
    }
  )

  test.each([
    ['', ''],
    ['custom-hint', ''],
    ['custom-hint', '已输入'],
  ])('Input 接管服务端输入节点，class=%s、value=%s', async (hint, value) => {
    const fieldHTML = `<input class="uni-input-input" value="${value}" type="text" maxlength="Infinity" step="" enterkeyhint="done" autocomplete="off" inputmode="text" ${
      hint ? '' : 'uni-input uni-view placeholder="请输入"'
    }>`
    const placeholderHTML = value
      ? '<!---->'
      : '<div class="uni-input-placeholder custom-hint">请输入</div>'
    const host = document.createElement('div')
    host.innerHTML = hint
      ? `<div uni-input uni-view>${fieldHTML}${placeholderHTML}</div>`
      : fieldHTML
    document.body.appendChild(host)
    const root = host.firstElementChild
    const field = host.querySelector('input')!
    const placeholder = host.querySelector('.uni-input-placeholder')
    const app = vue.createVaporSSRApp(inputs.input, {
      placeholderClass: hint,
      placeholder: '请输入',
      value,
    })
    app.config.warnHandler = (message: string) => {
      throw new Error(message)
    }
    apps.push(app)
    app.mount(host)
    await vue.nextTick()
    expect(host.firstElementChild).toBe(root)
    expect(host.querySelector('input')).toBe(field)
    expect(host.querySelector('.uni-input-placeholder')).toBe(placeholder)
    expect(field.value).toBe(value)
  })

  test.each([undefined, 'custom-hint'])(
    'Textarea 两种根节点暴露 Element 能力，placeholder-class=%s',
    async (hint) => {
      jest.useFakeTimers()
      const node = vue.shallowRef()
      const value = vue.ref('initial')
      const payload = { count: 1 }
      const update = jest.fn()
      const initialized = jest.spyOn(textareaElement, 'initTextareaElement')
      const { host } = mount(() => {
        const component = vue.createComponent(inputs.textarea, {
          value: () => value.value,
          placeholderClass: () => hint,
          'data-payload': () => payload,
          'onUpdate:value': () => update,
        })
        vue.setStaticTemplateRef(component, node)
        vue.onMounted(() => {
          expect(node.value.value).toBe('initial')
          expect(node.value.uniTagName).toBe('TEXTAREA')
        })
        return component
      })
      // useField 在 ref 的 watcher 中安装原生输入监听，先完成本轮挂载调度。
      await vue.nextTick()
      try {
        const root = node.value
        expect(root).toBe(host.firstElementChild)
        expect(root).toBeInstanceOf(
          hint ? dom.window.HTMLDivElement : dom.window.HTMLTextAreaElement
        )
        expect(root).toBeInstanceOf(NativeUniElement)
        expect(root).toBeInstanceOf(nativeElements.UniViewElement)
        expect(root).toBeInstanceOf(textareaElement.UniTextareaElement)
        expect(root).not.toBeInstanceOf(inputElement.UniInputElement)
        expect(root.setAttribute).toBe(
          dom.window.Element.prototype.setAttribute
        )
        expect(root.removeAttribute).toBe(
          dom.window.Element.prototype.removeAttribute
        )
        expect(root.attachVmProps).toBeUndefined()
        expect(dom.window.customElements.get('uni-textarea')).toBeUndefined()
        expect(root.dataset.get('payload')).toBe(payload)
        root.setAttribute('data-payload', 'manual')
        expect(root.dataset.get('payload')).toBe(payload)
        const field = hint ? root.querySelector('textarea') : root
        const focus = jest.spyOn(field, 'focus')
        root.focus({ preventScroll: true })
        expect(focus).toHaveBeenCalledWith({ preventScroll: true })
        root.value = 'manual'
        expect(field.value).toBe('manual')
        // 外层根维持原有状态读取语义，原生根直接读取 DOM 值。
        expect(root.value).toBe(hint ? 'initial' : 'manual')
        expect(update).not.toHaveBeenCalled()
        field.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
        await vue.nextTick()
        expect(root.value).toBe('manual')
        expect(update).toHaveBeenCalledTimes(1)
        value.value = 'updated'
        await vue.nextTick()
        jest.advanceTimersByTime(100)
        await vue.nextTick()
        expect(root.value).toBe('updated')
        expect(field.value).toBe('updated')
        expect(node.value).toBe(root)
        expect(initialized).toHaveBeenCalledTimes(1)
      } finally {
        initialized.mockRestore()
      }
    }
  )

  test.each([false, true])(
    'Textarea 搜索、禁用分支切换后保持响应式与事件，禁用修复=%s',
    async (fixDisabled) => {
      jest.useFakeTimers()
      fixDisabledColor = fixDisabled
      const props = vue.reactive({
        confirmType: 'search',
        disabled: false,
        value: 'initial',
      })
      const update = jest.fn()
      const confirm = jest.fn()
      const change = jest.fn()
      const { host } = mount(() =>
        vue.createComponent(inputs.textarea, {
          confirmType: () => props.confirmType,
          disabled: () => props.disabled,
          modelValue: () => props.value,
          'onUpdate:modelValue': () => update,
          onConfirm: () => confirm,
          onChange: () => change,
        })
      )
      const field = host.querySelector(
        'textarea[uni-textarea]'
      ) as HTMLTextAreaElement
      expect(host.firstElementChild).toBe(field)
      for (let i = 0; i < 4; i++) {
        props.confirmType = i % 2 ? 'search' : 'done'
        props.disabled = true
        await vue.nextTick()
        expect(fixDisabled ? field.readOnly : field.disabled).toBe(true)
        expect(field.hasAttribute('uni-disabled')).toBe(true)
        props.disabled = false
        props.value = 'value-' + i
        await vue.nextTick()
        jest.advanceTimersByTime(100)
        await vue.nextTick()
        expect(field.hasAttribute('uni-disabled')).toBe(false)
        expect(host.firstElementChild).toBe(field)
        expect(host.querySelectorAll('textarea')).toHaveLength(1)
        expect(field.value).toBe(props.value)
        expect(field.getAttribute('form')).toBe(
          props.confirmType === 'search' ? '' : null
        )
        field.focus()
        expect(document.activeElement).toBe(field)
        update.mockClear()
        field.value = 'typed-' + i
        field.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
        await vue.nextTick()
        expect(update).toHaveBeenCalledTimes(1)
        field.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
        expect(change.mock.calls[i][0].detail.value).toBe(field.value)
        field.dispatchEvent(
          new dom.window.KeyboardEvent('keyup', { key: 'Enter', bubbles: true })
        )
        expect(confirm.mock.calls[i][0].detail.value).toBe(field.value)
        const event = new dom.window.KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        })
        field.dispatchEvent(event)
        expect(event.defaultPrevented).toBe(true)
      }
    }
  )

  test.each([
    ['placeholderClass', 'custom-hint'],
    ['placeholderStyle', 'color: red'],
  ])('Textarea 单节点初始化后仍使用原生占位，属性=%s', async (prop, custom) => {
    const hint = vue.ref('')
    const placeholder = vue.ref('原生占位')
    const { host } = mount(() =>
      vue.createComponent(inputs.textarea, {
        [prop]: () => hint.value,
        placeholder: () => placeholder.value,
      })
    )
    const field = host.querySelector<HTMLTextAreaElement>(
      'textarea[uni-textarea]'
    )!
    expect(field.placeholder).toBe('原生占位')

    hint.value = custom
    placeholder.value = '更新后的占位'
    await vue.nextTick()
    expect(Array.from(host.children)).toEqual([field])
    expect(field.placeholder).toBe('更新后的占位')
  })

  test.each([
    ['placeholderClass', 'custom-hint'],
    ['placeholderStyle', 'color: red'],
  ])('Textarea 自定义占位与输入框共用根节点，属性=%s', async (prop, custom) => {
    const hint = vue.ref(custom)
    const { host } = mount(() =>
      vue.createComponent(inputs.textarea, {
        [prop]: () => hint.value,
        style: () => 'padding: 5px',
        placeholder: () => '请输入',
      })
    )
    await vue.nextTick()
    const root = host.querySelector<HTMLElement>('div[uni-textarea]')!
    const field = root.querySelector('textarea')!
    const placeholder = root.querySelector<HTMLElement>(
      '.uni-textarea-placeholder'
    )!
    expect(Array.from(root.children)).toEqual([field, placeholder])
    expect(root.style.padding).toBe('5px')
    expect(field.placeholder).toBe('')
    expect(placeholder.textContent).toBe('请输入')
    if (prop === 'placeholderClass') {
      expect(placeholder.classList.contains(custom)).toBe(true)
    } else {
      expect(placeholder.style.color).toBe('red')
    }

    field.focus()
    hint.value = ''
    await vue.nextTick()
    expect(host.firstElementChild).toBe(root)
    expect(Array.from(root.children)).toEqual([field, placeholder])
    expect(placeholder.className).toBe('uni-textarea-placeholder')
    expect(placeholder.style.color).toBe('')
    expect(document.activeElement).toBe(field)

    field.value = '已输入'
    field.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
    await vue.nextTick()
    expect(Array.from(root.children)).toEqual([field])
  })

  test('普通 CJS 的 Textarea 和 ResizeSensor 以 Vapor 节点挂载', async () => {
    Object.assign(global, { __NODE_JS__: true })
    const { host } = mount(() =>
      vue.createComponent(cjsTextarea, {
        autoHeight: () => true,
        value: () => 'first\nlast',
      })
    )
    await vue.nextTick()

    const root = host.querySelector('div[uni-textarea]')!
    const compute = root.querySelector('.uni-textarea-compute')!
    expect(root.querySelector('textarea')!.value).toBe('first\nlast')
    expect(
      Array.from(compute.children).map((child) => child.textContent)
    ).toEqual(['first', 'last', ''])
    expect(compute.lastElementChild!.hasAttribute('uni-resize-sensor')).toBe(
      true
    )
  })

  test('Textarea 单节点初始化后保持原根和原生高度', async () => {
    const autoHeight = vue.ref(false)
    const listener = vue.shallowRef()
    const { host } = mount(() =>
      vue.createComponent(inputs.textarea, {
        autoHeight: () => autoHeight.value,
        onLinechange: () => listener.value,
        value: () => 'first\nlast',
      })
    )
    const field = host.querySelector<HTMLTextAreaElement>(
      'textarea[uni-textarea]'
    )!
    autoHeight.value = true
    listener.value = jest.fn()
    await vue.nextTick()
    expect(Array.from(host.children)).toEqual([field])
    expect(field.style.height).toBe('')
  })

  test.each([
    ['native', 'first'],
    ['placeholder', ''],
    ['placeholder', 'first'],
    ['autoHeight', 'first'],
    ['linechange', 'first'],
    ['combined', ''],
  ])('Textarea 认领服务端原生节点，模式=%s，value=%s', async (mode, value) => {
    const autoHeight = mode === 'autoHeight'
    const linechange = mode === 'linechange' || mode === 'combined'
    const measure = autoHeight || linechange
    const wrapped = mode !== 'native'
    const customPlaceholder = mode === 'placeholder' || mode === 'combined'
    const fieldHTML = `<textarea class="uni-textarea-textarea" maxlength="Infinity" enterkeyhint="return" ${
      customPlaceholder ? '' : 'placeholder="请输入"'
    } ${
      wrapped
        ? `style="overflow-y:${autoHeight ? 'hidden' : 'auto'}"`
        : 'uni-textarea uni-view'
    }>${value}</textarea>`
    const measureHTML = measure
      ? `<div class="uni-textarea-line"> </div><div class="uni-textarea-compute${
          autoHeight ? ' uni-textarea-compute-auto-height' : ''
        }"><!--[--><div>${
          value || '.'
        }</div><!--]--><uni-resize-sensor></uni-resize-sensor></div>`
      : ''
    const placeholderHTML = !customPlaceholder
      ? ''
      : value
      ? '<!---->'
      : '<div class="uni-textarea-placeholder custom-hint">请输入</div>'
    const host = document.createElement('div')
    host.innerHTML = wrapped
      ? `<div uni-textarea uni-view ${
          measure ? `auto-height="${autoHeight}"` : ''
        }>${fieldHTML}${measureHTML}${placeholderHTML}</div>`
      : fieldHTML
    document.body.appendChild(host)
    const root = host.firstElementChild
    const field = host.querySelector('textarea')!
    const placeholder = host.querySelector('.uni-textarea-placeholder')
    const compute = host.querySelector('.uni-textarea-compute')
    const app = vue.createVaporSSRApp(inputs.textarea, {
      autoHeight,
      ...(linechange ? { onLinechange: () => jest.fn() } : {}),
      placeholderClass: customPlaceholder ? 'custom-hint' : '',
      value,
      placeholder: '请输入',
    })
    const warn = jest.fn()
    app.config.warnHandler = warn
    app.mount(host)
    apps.push(app)
    await vue.nextTick()
    expect(warn).not.toHaveBeenCalled()
    expect(host.firstElementChild).toBe(root)
    expect(host.querySelector('textarea')).toBe(field)
    expect(host.querySelector('.uni-textarea-placeholder')).toBe(placeholder)
    expect(host.querySelector('.uni-textarea-compute')).toBe(compute)
    expect(field.value).toBe(value)
  })

  test('Textarea 自动高度、行数与多行测量内容保持同步', async () => {
    jest.useFakeTimers()
    const props = vue.reactive({ autoHeight: false, value: 'first\n\nlast' })
    const linechange = jest.fn()
    const { host } = mount(() =>
      vue.createComponent(inputs.textarea, {
        autoHeight: () => props.autoHeight,
        value: () => props.value,
        onLinechange: () => linechange,
      })
    )
    const root = host.querySelector('div[uni-textarea]') as HTMLElement
    root.style.lineHeight = '20px'
    const field = root.querySelector('textarea')!
    const compute = root.querySelector('.uni-textarea-compute')!
    const lines = () =>
      Array.from(compute.children)
        .filter((el) => el.tagName === 'DIV')
        .map((el) => el.textContent)
    expect(lines()).toEqual(['first', '.', 'last'])
    resizeTextarea(60)
    await vue.nextTick()
    expect(linechange.mock.calls[0][0].detail).toEqual({
      height: 60,
      heightRpx: (750 / window.innerWidth) * 60,
      lineCount: 3,
    })
    expect(field.style.height).toBe('')
    props.autoHeight = true
    await vue.nextTick()
    expect(root.getAttribute('auto-height')).toBe('true')
    expect(field.style.height).toBe('60px')
    expect(compute.classList.contains('uni-textarea-compute-auto-height')).toBe(
      true
    )
    expect(field.style.overflowY).toBe('hidden')
    props.value = 'changed\nlast'
    await vue.nextTick()
    jest.advanceTimersByTime(100)
    await vue.nextTick()
    expect(lines()).toEqual(['changed', 'last'])
    // line-height 为 normal 时继续使用测量节点的高度。
    root.style.lineHeight = 'normal'
    Object.defineProperty(
      root.querySelector('.uni-textarea-line'),
      'offsetHeight',
      { value: 20 }
    )
    resizeTextarea(40)
    await vue.nextTick()
    expect(field.style.height).toBe('40px')
    expect(linechange.mock.calls[1][0].detail.lineCount).toBe(2)
    props.autoHeight = false
    await vue.nextTick()
    expect(root.getAttribute('auto-height')).toBe('false')
    expect(field.style.height).toBe('')
    expect(field.style.overflowY).toBe('auto')
  })

  test('Label 识别新 Button 根类，内部点击正常冒泡且不联动', () => {
    const label = createLabel()
    const activate = jest.fn()
    label.ctx.register({ id: 'checkbox', activate, getDisabled: () => false })
    label.props.for = 'checkbox'
    const host = document.createElement('div')
    // 新 UVue Button 在 Web 使用带 uni-button 类的 view 根节点。
    host.innerHTML =
      '<div uni-view class="uni-button"><span>提交</span><svg><path /></svg></div>'
    host.addEventListener('click', label.handleTap)
    const bubbled = jest.fn()
    host.addEventListener('click', bubbled)
    const button = host.firstElementChild as HTMLElement
    const targets = [
      button,
      ...Array.from(button.querySelectorAll('*')),
      button.querySelector('span')!.firstChild!,
    ]
    for (const target of targets) {
      target.dispatchEvent(
        new dom.window.MouseEvent('click', { bubbles: true })
      )
    }
    expect(bubbled).toHaveBeenCalledTimes(targets.length)
    expect(activate).not.toHaveBeenCalled()
    button.className = 'uni-button-other'
    button.click()
    expect(activate).toHaveBeenCalledTimes(1)
  })

  test('Input 非 Vapor 保留旧根节点、Custom Element 和 mounted 属性绑定', async () => {
    const vdom = await preprocess('vue/input/index.tsx', false)
    expect(vdom).toContain('class UniInputElement extends UniElement')
    expect(vdom).toContain('<uni-input ref={rootRef}>')
    expect(vdom).toContain('rootElement.attachVmProps(props)')
    expect(vdom).toContain("Object.defineProperty(rootElement, 'value'")
    expect(vdom).not.toMatch(
      /element-vapor|initInputElement|native: true|uni-view/
    )
    const helper = await preprocess('helpers/component.ts', false)
    expect(helper).toContain('customElements.define(')
    expect(helper).not.toContain('rootElement.native')
  })

  test('Textarea 非 Vapor 保留旧根节点、状态 getter 和 mounted 属性绑定', async () => {
    const vdom = await preprocess('vue/textarea/index.tsx', false)
    expect(vdom).toContain('class UniTextareaElement extends UniElement')
    expect(vdom).toContain('<uni-textarea ref={rootRef}')
    expect(vdom).toContain('rootElement.attachVmProps(props)')
    expect(vdom).toContain('return state.value')
    expect(vdom).not.toMatch(
      /element-vapor|initTextareaElement|native: true|uni-view/
    )
  })

  test.each(['helpers/useField.ts'])('%s 按模式隔离新旧协议', async (file) => {
    const vapor = await preprocess(file, true)
    const vdom = await preprocess(file, false)
    expect(vapor).toContain('form-vapor')
    expect(vapor).not.toMatch(
      /uniFormKey|uniLabelKey|from ['"].*useFormField|from ['"]\.\.\/form|from ['"]\.\.\/label/
    )
    expect(vdom).not.toMatch(/form-vapor|useVaporFormField|useVaporButton/)
    expect(vdom).toContain("useFormField('name', state)")
  })
})
