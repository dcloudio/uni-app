import { EventEmitter } from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { compileScript, parse } from '@vue/compiler-sfc'
import {
  cleanUrl,
  initPreContext,
  normalizePath,
} from '@dcloudio/uni-cli-shared'
import { type RollupCache, rollup } from 'rollup'
import type { ModuleNode, ResolvedConfig, ViteDevServer } from 'vite'
import { createInputPlaceholderClasses } from '../src/plugin/inputPlaceholderClasses'

describe('Web Vapor Input 占位类收集', () => {
  const originalEnv = { ...process.env }
  let project: string
  let inputDir: string

  beforeEach(() => {
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    initPreContext('h5', undefined, 'web', true)
    project = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-placeholder-'))
    inputDir = path.join(project, '应用 [web] (src)')
    fs.mkdirSync(inputDir)
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    fs.rmSync(project, { recursive: true, force: true })
  })

  function writeComponent(file: string, source: string, scriptSetup?: string) {
    const filename = path.join(inputDir, file)
    fs.mkdirSync(path.dirname(filename), { recursive: true })
    const script = scriptSetup
      ? `<script setup lang="ts">${scriptSetup}</script>`
      : ''
    fs.writeFileSync(filename, `<template>${source}</template>${script}`)
    return filename
  }

  const placeholderProps =
    'const props = defineProps<{ placeholderClass?: string }>()'

  function writeField(forwards: boolean) {
    return writeComponent(
      'components/Field.uvue',
      forwards
        ? '<input :placeholder-class="props.placeholderClass"/>'
        : '<input placeholder-class=""/>',
      placeholderProps
    )
  }

  function expectClasses(
    registry: ReturnType<typeof createInputPlaceholderClasses>,
    ...names: string[]
  ) {
    expect(new Set(registry.getClasses().keys())).toEqual(
      new Set(['input-placeholder', ...names])
    )
  }

  function watch(
    registry: ReturnType<typeof createInputPlaceholderClasses>,
    classes: string[] = [],
    hmr = true
  ) {
    const watcher = Object.assign(new EventEmitter(), { add: jest.fn() })
    const modulesByFile = new Map<string, Set<ModuleNode>>()
    const updateModule = jest.fn<void, [ModuleNode]>()
    const reloadModule = jest.fn(async (module: ModuleNode) => {
      updateModule(module)
    })
    const invalidateModule = jest.fn()
    const send = jest.fn()
    registry.getClasses()
    const server = {
      watcher,
      config: { server: { hmr } },
      reloadModule,
      moduleGraph: {
        getModulesByFile: (file: string) => modulesByFile.get(file),
        getModuleById: (id: string) =>
          [...(modulesByFile.get(cleanUrl(id)) || [])].find(
            (module) => module.id === id
          ),
        invalidateModule,
      },
      ws: { send },
    } as unknown as ViteDevServer
    registry.watch(server)
    async function hotUpdate(file: string, modules: ModuleNode[] = []) {
      const updated = await registry.handleHotUpdate({
        file,
        modules,
        server,
        timestamp: Date.now(),
        read: () => fs.readFileSync(file, 'utf8'),
      })
      for (const module of updated || modules) updateModule(module)
    }
    function addModule(id: string) {
      const module = {
        id: normalizePath(id),
        importers: new Set([{ id: cleanUrl(id) } as ModuleNode]),
      } as ModuleNode
      const file = cleanUrl(module.id!)
      let modules = modulesByFile.get(file)
      if (!modules) modulesByFile.set(file, (modules = new Set()))
      modules.add(module)
      return module
    }
    function addStyle(id: string, classes: string[], from = id) {
      const module = addModule(id)
      registry.getStyleRecorder(from)!(new Set(classes))
      return module
    }
    const css = addStyle(path.join(inputDir, 'global.css'), classes)
    return {
      watcher,
      css,
      addModule,
      addStyle,
      updateModule,
      reloadModule,
      invalidateModule,
      send,
      hotUpdate,
    }
  }

  function watchBuild(
    registry: ReturnType<typeof createInputPlaceholderClasses>,
    classes?: string[]
  ) {
    const hooks = registry.buildWatchHooks()
    const options = { compiler: { parse } }
    hooks.configResolved({
      command: 'build',
      build: { watch: {} },
      resolve: { preserveSymlinks: true },
      plugins: [{ name: 'vite:vue', api: { options } }],
    } as unknown as ResolvedConfig)
    const context = {
      meta: { watchMode: true },
      addWatchFile: jest.fn(),
    } as unknown as ThisParameterType<typeof hooks.transform>
    const css = path.join(inputDir, 'global.css')
    if (classes) registry.getStyleRecorder(css)!(new Set(classes))
    const { handler } = hooks.shouldTransformCachedModule
    const needsTransform = (id: string, meta: object) =>
      handler.call(context, {
        id,
        meta,
      } as Parameters<typeof handler>[0])
    return { hooks, context, css, needsTransform, options }
  }

  test('首次使用可跨组件找到静态类、有限绑定和默认类', () => {
    writeComponent(
      'pages/home.uvue',
      '<input placeholder-class="hint ^muted"/>'
    )
    writeComponent(
      'components/form.vue',
      `<view>
        <input :placeholder-class="active ? 'selected' : &quot;idle&quot;"/>
        <input :placeholderClass="'literal'"/>
        <input/>
        <textarea placeholder-class="textarea-hint"/>
        <view class="unrelated"/>
      </view>`
    )
    writeComponent(
      'node_modules/example.vue',
      '<input placeholder-class="ignored"/>'
    )
    const registry = createInputPlaceholderClasses(inputDir)
    expectClasses(registry, 'hint', 'muted', 'selected', 'idle', 'literal')
  })

  test('空项目及只含空占位类和普通类的项目均保留固定默认类', () => {
    expectClasses(createInputPlaceholderClasses(inputDir))
    writeComponent(
      'index.uvue',
      '<view><input placeholder-class=""/><textarea/><view class="hint"/></view>'
    )
    expectClasses(createInputPlaceholderClasses(inputDir))
  })

  test('收集 Input 直接对象绑定和顶层 const 中的静态占位类', () => {
    writeComponent(
      'index.uvue',
      `<view>
        <input v-bind="{ 'placeholder-class': 'object-hint', class: 'ordinary' }"/>
        <input v-bind="{ placeholderClass: 'camel-hint' }"/>
        <input :placeholder-class="hint"/>
        <view v-for="shadowed in values">
          <input :placeholder-class="shadowed"/>
        </view>
      </view>`,
      `const literal = 'const-hint'
       const hint = literal
       const shadowed = 'unrelated'
       const values = ['dynamic']`
    )
    const registry = createInputPlaceholderClasses(inputDir)
    expectClasses(registry, 'object-hint', 'camel-hint', 'const-hint')
  })

  test('收集 Vue 显式导入的 ref 初值与 computed 静态分支', () => {
    writeComponent(
      'index.uvue',
      `<view>
        <input :placeholder-class="initial"/>
        <input :placeholder-class="conditional"/>
        <input :placeholder-class="fromGetter"/>
        <input :placeholder-class="Vue.ref('template-call')"/>
      </view>`,
      `import { ref as makeRef, computed as derive } from 'vue'
       import * as Vue from 'vue'
       const initial = makeRef('initial-hint')
       const conditional = Vue.computed(() => valid ? 'ready-hint' : 'error-hint')
       const fromGetter = derive(function () { return 'getter-hint' })
       const unused = makeRef('unused-hint')
       const valid = true`
    )
    expectClasses(
      createInputPlaceholderClasses(inputDir),
      'initial-hint',
      'ready-hint',
      'error-hint',
      'getter-hint'
    )
  })

  test('收集 ref 初值和调用带 TypeScript 断言的占位类', () => {
    writeComponent(
      'index.uvue',
      `<view>
        <input :placeholder-class="assertedValue"/>
        <input :placeholder-class="assertedCall"/>
        <input :placeholder-class="nested"/>
        <input :placeholder-class="staticHint"/>
      </view>`,
      `import { ref, type Ref } from 'vue'
       const assertedValue = ref('value-hint' as const)
       const assertedCall = ref('call-hint') as Ref<string>
       const nested = ref(('nested-hint' as const)!)!
       const staticHint = ('static-hint' as const)!
       const unused = ref('unused-hint' as const)`
    )
    expectClasses(
      createInputPlaceholderClasses(inputDir),
      'value-hint',
      'call-hint',
      'nested-hint',
      'static-hint'
    )
  })

  test('生产监听中 computed 等价改写为提前返回时保留占位类', () => {
    function writeGetter(getter: string) {
      return writeComponent(
        'index.uvue',
        '<input :placeholder-class="hint"/>',
        `import { computed, ref } from 'vue'
         const invalid = ref(false)
         const hint = computed(${getter})`
      )
    }
    const filename = writeGetter(
      "() => invalid.value ? 'error-hint' : 'ready-hint'"
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { hooks, context, css, needsTransform } = watchBuild(registry, [
      'error-hint',
      'new-error-hint',
      'ready-hint',
    ])
    hooks.buildStart.call(context)
    expectClasses(registry, 'error-hint', 'ready-hint')
    const meta = hooks.transform.call(context, '', css)!.meta

    writeGetter(`() => {
      if (invalid.value) return 'error-hint'
      return 'ready-hint'
    }`)
    hooks.watchChange.call(context, filename)
    hooks.buildStart.call(context)
    expectClasses(registry, 'error-hint', 'ready-hint')
    expect(needsTransform(css, meta)).toBeUndefined()

    writeGetter(`() => {
      if (false) return 'inactive-hint'
      if (invalid.value) {
        return 'new-error-hint'
      } else {
        return 'ready-hint'
      }
      return 'unreachable-hint'
    }`)
    hooks.watchChange.call(context, filename)
    hooks.buildStart.call(context)
    expectClasses(registry, 'new-error-hint', 'ready-hint')
    expect(needsTransform(css, meta)).toBe(true)
  })

  test('computed 存在局部声明时不误收外层同名常量', () => {
    writeComponent(
      'index.uvue',
      '<input :placeholder-class="hint"/>',
      `import { computed } from 'vue'
       const value = 'unrelated-hint'
       const hint = computed(() => {
         if (false) { var value = 'local-hint' }
         return value
       })`
    )
    expectClasses(createInputPlaceholderClasses(inputDir))
  })

  test('自动导入只识别未被本地声明和其它导入遮蔽的 Vue 调用', () => {
    writeComponent(
      'auto.uvue',
      `<view>
        <input :placeholder-class="initial"/>
        <input :placeholder-class="conditional"/>
      </view>`,
      `const initial = ref('auto-ref')
       const conditional = computed(() => initial.value ? 'auto-ready' : 'auto-error')`
    )
    fs.writeFileSync(
      path.join(inputDir, 'other.ts'),
      'export const ref = (_initial: string) => "ordinary"'
    )
    writeComponent(
      'shadowed.uvue',
      `<view>
        <input :placeholder-class="fromImport"/>
        <input :placeholder-class="fromFunction"/>
      </view>`,
      `import { ref } from './other'
       function computed(_getter: () => string) { return 'ordinary' }
       const fromImport = ref('non-vue-ref')
       const fromFunction = computed(() => 'non-vue-computed')`
    )
    writeComponent(
      'local.uvue',
      '<input :placeholder-class="initial"/>',
      `const ref = (_initial: string) => 'ordinary'
       const initial = ref('local-ref')`
    )
    expectClasses(createInputPlaceholderClasses(inputDir))

    const registry = createInputPlaceholderClasses(inputDir)
    registry.buildWatchHooks().configResolved({
      command: 'serve',
      plugins: [{ name: 'unplugin-auto-import' }],
    } as unknown as ResolvedConfig)
    expectClasses(registry, 'auto-ref', 'auto-ready', 'auto-error')
  })

  test('从正式编译的默认脚本语言解析未指定 lang 的占位常量', () => {
    fs.writeFileSync(
      path.join(inputDir, 'index.uvue'),
      `<template><input :placeholder-class="hint"/></template>
      <script setup>const hint: string = 'default-ts-hint'</script>`
    )
    const registry = createInputPlaceholderClasses(inputDir)
    registry.buildWatchHooks().configResolved({
      command: 'serve',
      plugins: [
        { name: 'vite:vue', api: { options: { defaultScriptLang: 'ts' } } },
      ],
    } as unknown as ResolvedConfig)
    expectClasses(registry, 'default-ts-hint')
  })

  test('只收集 Web 条件分支的脚本常量，其他分支变更不作废样式', async () => {
    const writePage = (nonWebClass: string) =>
      writeComponent(
        'index.uvue',
        `<view>
          <!-- #ifdef WEB -->
          <input :placeholder-class="hint"/>
          <!-- #endif -->
          <!-- #ifndef WEB -->
          <input placeholder-class="non-web-template"/>
          <!-- #endif -->
        </view>`,
        `
        // #ifdef WEB
        const hint = 'web-hint'
        // #endif
        // #ifndef WEB
        const hint = '${nonWebClass}'
        // #endif
        `
      )
    const page = writePage('non-web-hint')
    const registry = createInputPlaceholderClasses(inputDir)
    const { hotUpdate, updateModule } = watch(registry, [
      'web-hint',
      'non-web-hint',
      'updated-non-web-hint',
    ])
    expectClasses(registry, 'web-hint')

    writePage('updated-non-web-hint')
    await hotUpdate(page)
    expectClasses(registry, 'web-hint')
    expect(updateModule).not.toHaveBeenCalled()
  })

  function writeDefaultClassPage() {
    writeComponent(
      'index.uvue',
      '<view><Field/><Caption/></view>',
      `import Field from './components/Field.uvue'
       import Caption from './components/Caption.uvue'`
    )
  }

  test.each([
    ['内联 Props 类型', '{ placeholderClass?: string }', ''],
    ['外部 Props 类型', 'Props', "import type { Props } from '../props'\n"],
  ])(
    '%s 下只收集直接转交给 Input 的 withDefaults 默认类',
    async (_, type, imports) => {
      if (imports) {
        fs.writeFileSync(
          path.join(inputDir, 'props.ts'),
          'export interface Props { placeholderClass?: string }'
        )
      }
      const script = (value: string) =>
        `${imports}const props = withDefaults(defineProps<${type}>(), {
        placeholderClass: '${value}'
      })`
      const writeDefaultField = (value: string) =>
        writeComponent(
          'components/Field.uvue',
          '<input :placeholder-class="props.placeholderClass"/>',
          script(value)
        )
      const field = writeDefaultField('field-default')
      writeComponent(
        'components/Caption.uvue',
        '<view>{{ props.placeholderClass }}<input placeholder-class=""/></view>',
        script('caption-default')
      )
      writeDefaultClassPage()
      const registry = createInputPlaceholderClasses(inputDir)
      const { hotUpdate, updateModule } = watch(registry, [
        'field-default',
        'updated-field-default',
      ])
      expectClasses(registry, 'field-default')

      writeDefaultField('updated-field-default')
      await hotUpdate(field)
      expectClasses(registry, 'updated-field-default')
      expect(updateModule).toHaveBeenCalledTimes(1)
    }
  )

  test.each([
    [
      '解构默认',
      'hint',
      "const { placeholderClass: hint = 'field-default' } = defineProps<{ placeholderClass?: string }>()",
    ],
    [
      '运行时 prop 默认',
      'props.placeholderClass',
      "const props = defineProps({ placeholderClass: { type: String, default: 'field-default' } })",
    ],
  ])('只收集实际转交给 Input 的 defineProps %s类', (_, binding, script) => {
    writeComponent(
      'components/Field.uvue',
      `<input :placeholder-class="${binding}"/>`,
      script
    )
    writeComponent(
      'components/Caption.uvue',
      `<view>{{ ${binding} }}<input placeholder-class=""/></view>`,
      script.replace('field-default', 'caption-default')
    )
    writeDefaultClassPage()
    expectClasses(createInputPlaceholderClasses(inputDir), 'field-default')
  })

  test('Input 整对象绑定只透传 defineProps 中的占位类', () => {
    writeComponent(
      'components/Field.uvue',
      '<input v-bind="props"/>',
      `const props = defineProps({
        placeholderClass: { type: String, default: 'field-default' }
      })`
    )
    writeComponent(
      'components/Plain.uvue',
      '<view>{{ placeholderClass }}<input v-bind="props"/></view>',
      `defineProps<{ placeholderClass?: string }>()
       const props = { maxlength: 8 }`
    )
    writeComponent(
      'components/Other.uvue',
      '<view>{{ placeholderClass }}<input v-bind="props"/></view>',
      `const props = defineProps<{ maxlength?: number }>()
       const placeholderClass = 'ordinary-text'`
    )
    writeComponent(
      'components/Override.uvue',
      '<input v-bind="props" placeholder-class="fixed-hint"/>',
      placeholderProps
    )
    writeComponent(
      'index.uvue',
      `<view>
        <Field/><Field placeholder-class="caller-hint"/>
        <Plain placeholder-class="plain-hint"/>
        <Other placeholder-class="other-hint"/>
        <Override placeholder-class="overridden-hint"/>
      </view>`,
      `import Field from './components/Field.uvue'
       import Plain from './components/Plain.uvue'
       import Other from './components/Other.uvue'
       import Override from './components/Override.uvue'`
    )
    expectClasses(
      createInputPlaceholderClasses(inputDir),
      'field-default',
      'caller-hint',
      'fixed-hint'
    )
  })

  test('只收集能够隐式透传给单根 Input 的未声明属性', () => {
    const components = [
      ['Plain', '<!-- #ifndef WEB --><view/><!-- #endif --><input/>'],
      ['Explicit', '<input placeholder-class="inner-default"/>'],
      [
        'Declared',
        '<input placeholder-class="inner-winner"/>',
        placeholderProps,
      ],
      ['Disabled', '<input/>', 'defineOptions({ inheritAttrs: false })'],
      ['Typed', '<input/>', 'defineProps<{ label?: string }>()'],
      [
        'ExternalDeclared',
        '<input/>',
        `import type { Props } from './attrs'
         defineProps<Props>()`,
      ],
      ['Multiple', '<input/><view/>'],
      ['Nested', '<view><input/></view>'],
      ['Loop', '<input v-for="key in 2" :key="key"/>'],
      ['Options', '<input/>'],
    ] as const
    for (const [tag, template, script] of components) {
      const file = writeComponent(`components/${tag}.uvue`, template, script)
      if (tag === 'Options') {
        fs.appendFileSync(
          file,
          '<script>export default { inheritAttrs: false }</script>'
        )
      }
    }
    fs.writeFileSync(
      path.join(inputDir, 'components/attrs.ts'),
      'export interface Props { placeholderClass?: string }'
    )
    writeComponent(
      'index.uvue',
      `<view>${components
        .map(([tag]) => `<${tag} placeholder-class="${tag}-caller"/>`)
        .join('')}</view>`,
      components
        .map(([tag]) => `import ${tag} from './components/${tag}.uvue'`)
        .join('\n')
    )

    expectClasses(
      createInputPlaceholderClasses(inputDir),
      'Plain-caller',
      'Explicit-caller',
      'Typed-caller',
      'inner-default',
      'inner-winner'
    )
  })

  test('单根条件链仅从可接收 attrs 的 Input 分支收集占位类', () => {
    const forwarded = [
      ['First', '<input v-if="first"/><view v-else/>'],
      [
        'ElseIf',
        '<text v-if="first"/><!-- 分支注释 --><v-uni-input v-else-if="second"/><view v-else/>',
      ],
      ['Else', '<text v-if="first">只读</text><input v-else/>'],
      ['Grouped', '<template v-if="first"><input/></template>'],
      [
        'GroupedElse',
        '<template v-if="first"><view/><view/></template><template v-else><input/></template>',
      ],
      [
        'NestedCondition',
        '<template v-if="first"><text v-if="second"/><input v-else/></template>',
      ],
    ]
    const excluded = [
      ['Fragment', '<input v-if="first"/><view v-if="second"/>'],
      ['SeparateRoot', '<input v-if="first"/><view v-else/><view/>'],
      ['GroupedFragment', '<template v-if="first"><input/><view/></template>'],
      ['LoopBranch', '<view v-if="first"/><input v-else v-for="i in 2"/>'],
      ['Nested', '<view><text v-if="first"/><input v-else/></view>'],
    ]
    const components = [...forwarded, ...excluded]
    for (const [tag, template] of components) {
      writeComponent(
        `components/${tag}.uvue`,
        template,
        'defineProps<{ first?: boolean; second?: boolean }>()'
      )
    }
    writeComponent(
      'index.uvue',
      `<view>${components
        .map(([tag]) => `<${tag} placeholder-class="${tag}-caller"/>`)
        .join('')}</view>`,
      components
        .map(([tag]) => `import ${tag} from './components/${tag}.uvue'`)
        .join('\n')
    )
    expectClasses(
      createInputPlaceholderClasses(inputDir),
      ...forwarded.map(([tag]) => `${tag}-caller`)
    )
  })

  test('Input 显式转交 $attrs 和 $props，遵循声明、覆盖和局部作用域', () => {
    const binding = '<input v-bind="$attrs"/>'
    const spread = '<input v-bind="{ ...$attrs, maxlength: 30 }"/>'
    const props = '<input v-bind="$props"/>'
    const disableInheritance = 'defineOptions({ inheritAttrs: false })'
    const components = [
      ['Attrs', binding],
      ['Declared', binding, placeholderProps],
      ['Before', '<input placeholder-class="before-default" v-bind="$attrs"/>'],
      ['After', `<input v-bind="$attrs" :placeholder-class="'after-class'"/>`],
      ['Loop', '<input v-for="$attrs in [{}]" v-bind="$attrs"/>'],
      ['Slot', `<SlotSource v-slot="{ $attrs }">${binding}</SlotSource>`],
      ['Spread', spread],
      ['SpreadDeclared', spread, placeholderProps],
      ['SpreadLoop', `<view v-for="$attrs in [{}]">${spread}</view>`],
      [
        'SpreadBefore',
        `<input v-bind="{ placeholderClass: 'spread-default', ...$attrs }"/>`,
      ],
      [
        'SpreadAfter',
        `<input v-bind="{ ...$attrs, placeholderClass: 'spread-override' }"/>`,
      ],
      ['Props', props, placeholderProps],
      [
        'PropsMember',
        '<input :placeholder-class="$props.placeholderClass"/>',
        `type Base = { placeholderClass?: string }
         defineProps<Partial<Base>>()`,
      ],
      ['PropsMissing', props, 'defineProps<{ label?: string }>()'],
      [
        'PropsLoop',
        `<view v-for="$props in [{}]">${props}</view>`,
        placeholderProps,
      ],
      [
        'PropsOverride',
        '<input v-bind="$props" placeholder-class="props-override"/>',
        placeholderProps,
      ],
    ] as const
    for (const [tag, template, script] of components) {
      writeComponent(
        `components/${tag}.uvue`,
        `<view>${template}</view>`,
        script ? `${disableInheritance}\n${script}` : disableInheritance
      )
    }
    writeComponent(
      'index.uvue',
      `<view>${components
        .map(([tag]) => `<${tag} placeholder-class="${tag}-caller"/>`)
        .join('')}</view>`,
      components
        .map(([tag]) => `import ${tag} from './components/${tag}.uvue'`)
        .join('\n')
    )
    expectClasses(
      createInputPlaceholderClasses(inputDir),
      'Attrs-caller',
      'Before-caller',
      'before-default',
      'after-class',
      'Spread-caller',
      'SpreadBefore-caller',
      'spread-default',
      'spread-override',
      'Props-caller',
      'PropsMember-caller',
      'props-override'
    )
  })

  test('混用占位属性键时按 Vapor 原始键插入顺序收集类', async () => {
    const options = 'defineOptions({ inheritAttrs: false })'
    const writeField = (key: 'placeholderClass' | 'placeholder-class') =>
      writeComponent(
        'components/Field.uvue',
        `<view><input v-bind="{ ...$attrs, '${key}': 'fixed-hint' }"/></view>`,
        options
      )
    const field = writeField('placeholderClass')
    writeComponent(
      'components/ExistingKey.uvue',
      `<view>
        <input v-bind="{ placeholderClass: 'initial-hint', ...$attrs }"
               :placeholderClass="'last-hint'"/>
      </view>`,
      options
    )
    writeComponent(
      'index.uvue',
      `<view>
        <Field v-bind="{ placeholderClass: 'caller-default' }" placeholder-class="caller-final"/>
        <Field placeholder-class="single-kebab"/>
        <Field placeholderClass="single-camel"/>
        <Field placeholder-class="reverse-default" v-bind="{ placeholderClass: 'reverse-final' }"/>
        <Field v-bind="{ placeholderClass: '' }" placeholder-class="caller-with-empty-camel"/>
        <ExistingKey placeholder-class="caller-with-existing-key"/>
      </view>`,
      `import Field from './components/Field.uvue'
       import ExistingKey from './components/ExistingKey.uvue'`
    )

    const registry = createInputPlaceholderClasses(inputDir)
    const fixed = [
      'fixed-hint',
      'initial-hint',
      'last-hint',
      'caller-with-existing-key',
    ]
    expectClasses(registry, ...fixed, 'caller-final', 'caller-with-empty-camel')

    const { hotUpdate, updateModule, css } = watch(registry, [
      'caller-final',
      'reverse-final',
    ])
    writeField('placeholder-class')
    await hotUpdate(field)
    expectClasses(registry, ...fixed, 'reverse-final')
    expect(updateModule).toHaveBeenCalledWith(css)
  })

  test('直接读取从本地接口继承的占位属性', () => {
    writeComponent(
      'components/Field.uvue',
      '<view><input :placeholder-class="props.placeholderClass"/></view>',
      `interface Base { placeholderClass?: string }
       interface Props extends Base { maxlength?: number }
       const props = defineProps<Props>()`
    )
    writeComponent(
      'index.uvue',
      '<Field placeholder-class="caller-hint"/>',
      "import Field from './components/Field.uvue'"
    )
    expectClasses(createInputPlaceholderClasses(inputDir), 'caller-hint')
  })

  test.each(['||', '??'])(
    '占位属性用 %s 设置回退时，收集调用方和回退类',
    (operator) => {
      writeComponent(
        'components/Field.uvue',
        `<view><input :placeholder-class="props.placeholderClass ${operator} 'field-default'"/></view>`,
        placeholderProps
      )
      writeComponent(
        'components/Shadowed.uvue',
        `<view><input v-for="props in items" :placeholder-class="props.placeholderClass ${operator} 'shadowed-default'"/></view>`,
        `${placeholderProps}
         const items = [{ placeholderClass: '' }]`
      )
      writeComponent(
        'components/Condition.uvue',
        `<view><input :placeholder-class="props.placeholderClass && 'guarded-hint'"/></view>`,
        placeholderProps
      )
      writeComponent(
        'index.uvue',
        `<view>
          <Field/>
          <Field placeholder-class="caller-hint"/>
          <Shadowed placeholder-class="unused-hint"/>
          <Condition placeholder-class="condition-only-hint"/>
        </view>`,
        `import Field from './components/Field.uvue'
         import Shadowed from './components/Shadowed.uvue'
         import Condition from './components/Condition.uvue'`
      )
      expectClasses(
        createInputPlaceholderClasses(inputDir),
        'caller-hint',
        'field-default',
        'shadowed-default',
        'guarded-hint'
      )
    }
  )

  test('外部 Props 去掉默认值后仍收集调用方的占位类', async () => {
    fs.writeFileSync(
      path.join(inputDir, 'props.ts'),
      'export interface Props { placeholderClass?: string }'
    )
    const writeExternalField = (props: string) =>
      writeComponent(
        'components/Field.uvue',
        '<input :placeholder-class="props.placeholderClass"/>',
        `import type { Props } from '../props'
         const props = ${props}`
      )
    const field = writeExternalField(
      `withDefaults(defineProps<Props>(), { placeholderClass: 'field-default' })`
    )
    writeComponent(
      'index.uvue',
      '<view><Field/><Field placeholder-class="caller-hint"/></view>',
      `import Field from './components/Field.uvue'`
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { hotUpdate, updateModule } = watch(registry, [
      'field-default',
      'caller-hint',
    ])
    expectClasses(registry, 'field-default', 'caller-hint')

    writeExternalField('defineProps<Props>()')
    await hotUpdate(field)
    expectClasses(registry, 'caller-hint')
    expect(updateModule).toHaveBeenCalledTimes(1)
  })

  test.each([
    ['本地继承类型', 'interface Props extends Base {}', 'Props'],
    ['本地交叉类型', 'type Props = Base & { maxlength?: number }', 'Props'],
    ['内联交叉类型', '', 'Base & { maxlength?: number }'],
    ['内联 Partial', '', 'Partial<Base>'],
    [
      '联合类型别名',
      'type Props = (Base & { numeric?: true }) | (Base & { numeric?: false })',
      'Props',
    ],
  ])('%s可以收集和监听继承的外部占位属性', async (_, declaration, type) => {
    const base = path.join(inputDir, 'base.ts')
    fs.writeFileSync(
      base,
      'export interface Base { placeholderClass?: string }'
    )
    const script = `import type { Base } from '../base'
       ${declaration}
       const props = defineProps<${type}>()`
    writeComponent(
      'components/Field.uvue',
      '<view><input v-bind="props"/></view>',
      script
    )
    writeComponent(
      'components/DirectField.uvue',
      '<view><input :placeholder-class="props.placeholderClass"/></view>',
      script
    )
    writeComponent(
      'index.uvue',
      '<view><Field placeholder-class="caller-hint"/><DirectField placeholder-class="direct-hint"/></view>',
      `import Field from './components/Field.uvue'
       import DirectField from './components/DirectField.uvue'`
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { watcher, hotUpdate, updateModule } = watch(registry, [
      'caller-hint',
      'direct-hint',
    ])
    expectClasses(registry, 'caller-hint', 'direct-hint')
    expect(watcher.add.mock.calls.flat(2)).toContain(base)

    fs.writeFileSync(base, 'export interface Base { label?: string }')
    await hotUpdate(base)
    expectClasses(registry)
    expect(updateModule).toHaveBeenCalledTimes(1)
  })

  test('内联工具类型按 Vue 解析后的 Props 收集占位类', () => {
    fs.writeFileSync(
      path.join(inputDir, 'base.ts'),
      'export interface Base { placeholderClass?: string; label?: string }'
    )
    const cases = [
      ['Picked', "Pick<Base, 'placeholderClass'>", 'props.placeholderClass'],
      ['PartialField', 'Partial<Base>', 'props.placeholderClass'],
      ['Omitted', "Omit<Base, 'label'>", 'props'],
      ['Filtered', "Omit<Base, 'placeholderClass'>", 'props'],
      [
        'LocalPick',
        "Pick<Base, 'placeholderClass'>",
        'props',
        'type Pick<T, K> = { label?: string }',
      ],
    ]
    for (const [name, type, binding, declaration = ''] of cases) {
      const attr = binding === 'props' ? 'v-bind' : ':placeholder-class'
      writeComponent(
        `components/${name}.uvue`,
        `<view><input ${attr}="${binding}"/></view>`,
        `import type { Base } from '../base'
         ${declaration}
         const props = defineProps<${type}>()`
      )
    }
    writeComponent(
      'index.uvue',
      `<view>${cases
        .map(([name]) => `<${name} placeholder-class="${name}-hint"/>`)
        .join('')}</view>`,
      cases
        .map(([name]) => `import ${name} from './components/${name}.uvue'`)
        .join('\n')
    )
    expectClasses(
      createInputPlaceholderClasses(inputDir),
      'Picked-hint',
      'PartialField-hint',
      'Omitted-hint'
    )
  })

  test('联合 Props 类型按 Vue 解析结果收集占位类', () => {
    const declarations = `
      type TextProps = { mode?: 'text'; placeholderClass?: string }
      type NumericProps = { mode: 'number'; placeholderClass?: string }
    `
    writeComponent(
      'components/Inline.uvue',
      '<view><input :placeholder-class="props.placeholderClass"/></view>',
      `${declarations}const props = defineProps<TextProps | NumericProps>()`
    )
    writeComponent(
      'components/Alias.uvue',
      '<view><input v-bind="props"/></view>',
      `${declarations}
       type Props = TextProps | NumericProps
       const props = defineProps<Props>()`
    )
    writeComponent(
      'components/Filtered.uvue',
      '<view><input v-bind="props"/></view>',
      `${declarations}
       const props = defineProps<Pick<TextProps, 'mode'> | Pick<NumericProps, 'mode'>>()`
    )
    writeComponent(
      'index.uvue',
      `<view>
        <Inline placeholder-class="inline-hint"/>
        <Alias placeholder-class="alias-hint"/>
        <Filtered placeholder-class="filtered-hint"/>
      </view>`,
      `import Inline from './components/Inline.uvue'
       import Alias from './components/Alias.uvue'
       import Filtered from './components/Filtered.uvue'`
    )
    expectClasses(
      createInputPlaceholderClasses(inputDir),
      'inline-hint',
      'alias-hint'
    )
  })

  function writeImportedPropsFields() {
    const props = path.join(inputDir, 'field-props.ts')
    const writeProps = (declaration: string) =>
      fs.writeFileSync(props, `export interface Props { ${declaration} }`)
    writeProps('placeholderClass?: string')
    fs.writeFileSync(
      path.join(inputDir, 'other-props.ts'),
      'export interface Props { maxlength?: number }'
    )
    for (const [name, type] of [
      ['Field', 'field-props'],
      ['Other', 'other-props'],
    ]) {
      writeComponent(
        `components/${name}.uvue`,
        '<view><input v-bind="props"/></view>',
        `import type { Props } from '../${type}'
         const props = defineProps<Props>()`
      )
    }
    writeComponent(
      'index.uvue',
      '<view><Field placeholder-class="caller-hint"/><Other placeholder-class="unused-hint"/></view>',
      `import Field from './components/Field.uvue'
       import Other from './components/Other.uvue'`
    )
    return { props, writeProps }
  }

  test('外部 Props 整对象透传在冷启动和类型变动时准确收集占位类', async () => {
    const { props, writeProps } = writeImportedPropsFields()
    const registry = createInputPlaceholderClasses(inputDir)
    expectClasses(registry, 'caller-hint')
    const { watcher, hotUpdate, updateModule } = watch(registry, [
      'caller-hint',
    ])
    expect(watcher.add.mock.calls.flat(2)).toContain(props)

    writeProps('placeholderClass?: string; maxlength?: number')
    await hotUpdate(props)
    expectClasses(registry, 'caller-hint')
    expect(updateModule).not.toHaveBeenCalled()

    writeProps('maxlength?: number')
    await hotUpdate(props)
    expectClasses(registry)
    expect(updateModule).toHaveBeenCalledTimes(1)

    writeProps('placeholderClass?: string')
    await hotUpdate(props)
    expectClasses(registry, 'caller-hint')
    expect(updateModule).toHaveBeenCalledTimes(2)
  })

  test('生产监听同时刷新样式和依赖外部类型的组件脚本', () => {
    const { props } = writeImportedPropsFields()
    const base = path.join(inputDir, 'base-props.ts')
    fs.writeFileSync(base, 'export interface Base {}')
    fs.writeFileSync(
      props,
      "import type { Base } from './base-props'\nexport interface Props extends Base {}"
    )
    const filename = path.join(inputDir, 'components/Field.uvue')
    const source = fs.readFileSync(filename, 'utf8')
    const scriptOptions = {
      id: 'field',
      fs: {
        fileExists: fs.existsSync,
        readFile: (file: string) => fs.readFileSync(file, 'utf8'),
      },
    }
    const { descriptor } = parse(source, { filename })
    expect(compileScript(descriptor, scriptOptions).content).not.toContain(
      'placeholderClass:'
    )

    const registry = createInputPlaceholderClasses(inputDir)
    const { hooks, context, css, needsTransform, options } = watchBuild(
      registry,
      ['caller-hint']
    )
    hooks.buildStart.call(context)
    expect(context.addWatchFile).toHaveBeenCalledWith(props)
    expect(context.addWatchFile).toHaveBeenCalledWith(base)
    jest.mocked(context.addWatchFile).mockClear()
    hooks.transform.call(context, '', filename)
    expect(jest.mocked(context.addWatchFile).mock.calls).toEqual([
      [props],
      [base],
    ])
    expectClasses(registry)
    const previous = hooks.transform.call(context, '', css)!.meta
    expect(needsTransform(css, previous)).toBeUndefined()

    const otherFile = path.join(inputDir, 'components/Other.uvue')
    const otherSource = fs.readFileSync(otherFile, 'utf8')
    const otherDescriptor = options.compiler.parse(otherSource, {
      filename: otherFile,
    }).descriptor
    fs.writeFileSync(
      base,
      'export interface Base { placeholderClass?: string }'
    )
    hooks.watchChange.call(context, base)
    hooks.buildStart.call(context)
    expectClasses(registry, 'caller-hint')
    expect(needsTransform(css, previous)).toBe(true)
    const updated = options.compiler.parse(source, { filename }).descriptor
    expect(updated).not.toBe(descriptor)
    expect(updated.source).toBe(source)
    expect(compileScript(updated, scriptOptions).content).toContain(
      'placeholderClass:'
    )
    expect(
      options.compiler.parse(otherSource, { filename: otherFile }).descriptor
    ).toBe(otherDescriptor)

    const current = hooks.transform.call(context, '', css)!.meta
    fs.writeFileSync(
      base,
      'export interface Base { placeholderClass?: string; label?: string }'
    )
    hooks.watchChange.call(context, base)
    hooks.buildStart.call(context)
    expect(needsTransform(css, current)).toBeUndefined()
    const next = options.compiler.parse(source, { filename }).descriptor
    expect(compileScript(next, scriptOptions).content).toContain('label:')
  })

  test('占位类查询复用正式类型读取配置并清理访问过的类型缓存', () => {
    const { props, writeProps } = writeImportedPropsFields()
    writeProps('placeholderClass?: string; value?: boolean')
    const compilerFs = {
      fileExists: fs.existsSync,
      readFile: jest.fn((file: string) =>
        path.resolve(file) === props
          ? 'export interface Props { value?: number }'
          : fs.readFileSync(file, 'utf8')
      ),
    }
    const registry = createInputPlaceholderClasses(inputDir)
    registry.buildWatchHooks().configResolved({
      command: 'serve',
      plugins: [
        { name: 'vite:vue', api: { options: { script: { fs: compilerFs } } } },
      ],
    } as unknown as ResolvedConfig)
    expectClasses(registry)
    expect(compilerFs.readFile).toHaveBeenCalled()
    compilerFs.readFile.mockClear()

    const filename = path.join(inputDir, 'components/Field.uvue')
    const { descriptor } = parse(fs.readFileSync(filename, 'utf8'), {
      filename,
    })
    const script = compileScript(descriptor, { id: 'field', fs: compilerFs })
    expect(compilerFs.readFile).toHaveBeenCalledTimes(1)
    expect(script.content).toContain('value: { type: Number, required: false }')
  })

  test('开发时仅在候选集合变化后作废已转换的样式', async () => {
    const first = writeComponent(
      'first.uvue',
      '<input placeholder-class="hint input-placeholder"/>'
    )
    const second = writeComponent(
      'second.uvue',
      '<input placeholder-class="hint"/>'
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { watcher, css, updateModule, reloadModule, send, hotUpdate } = watch(
      registry,
      ['hint', 'updated', 'added']
    )

    fs.unlinkSync(first)
    watcher.emit('unlink', first)
    expectClasses(registry, 'hint')
    expect(updateModule).not.toHaveBeenCalled()

    writeComponent('second.uvue', '<input placeholder-class="updated"/>')
    await hotUpdate(second)
    expectClasses(registry, 'updated')
    expect(updateModule).toHaveBeenCalledTimes(1)
    expect(updateModule).toHaveBeenCalledWith(css)
    expect(reloadModule).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()

    const added = writeComponent(
      'added.uvue',
      '<input placeholder-class="added"/>'
    )
    watcher.emit('add', added)
    expectClasses(registry, 'added', 'updated')
    expect(updateModule).toHaveBeenCalledTimes(2)
    expect(reloadModule).toHaveBeenCalledTimes(1)
    expect(reloadModule).toHaveBeenLastCalledWith(css)

    fs.unlinkSync(added)
    watcher.emit('unlink', added)
    expectClasses(registry, 'updated')
    expect(reloadModule).toHaveBeenCalledTimes(2)
    expect(reloadModule).toHaveBeenLastCalledWith(css)
  })

  test('将相关样式及 direct 请求合并到 Vue 的同一批热更新', async () => {
    const styles =
      '<style scoped>.second{color:red}</style><style scoped>.ordinary{color:green}</style>'
    const filename = writeComponent(
      'field.uvue',
      '<input placeholder-class="first"/>'
    )
    fs.appendFileSync(filename, styles)
    const registry = createInputPlaceholderClasses(inputDir)
    const {
      watcher,
      css,
      addStyle,
      updateModule,
      reloadModule,
      send,
      hotUpdate,
    } = watch(registry, ['first', 'second'])
    const globalCss = path.join(inputDir, 'global.css')
    const direct = addStyle(
      `${globalCss}?direct`,
      ['first', 'second'],
      globalCss
    )
    const scoped = addStyle(
      `${filename}?vue&type=style&index=0&scoped=field&lang.css`,
      ['second']
    )
    const other = `${filename}?vue&type=style&index=1&scoped=field&lang.css`
    addStyle(other, ['unmapped'])
    registry.getStyleRecorder(other)!(new Set(['ordinary']))
    addStyle(path.join(inputDir, 'unrelated.css'), ['ordinary'])

    writeComponent('field.uvue', '<input placeholder-class="second"/>')
    fs.appendFileSync(filename, styles)
    const template = { id: filename } as ModuleNode
    await hotUpdate(filename, [template, scoped])
    expect(updateModule.mock.calls.map(([module]) => module)).toEqual([
      template,
      scoped,
      css,
      direct,
    ])
    expect(reloadModule).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()

    const added = writeComponent(
      'added.uvue',
      '<input placeholder-class="unmapped"/>'
    )
    watcher.emit('add', added)
    expectClasses(registry, 'second', 'unmapped')
    expect(updateModule).toHaveBeenCalledTimes(4)
    expect(send).not.toHaveBeenCalled()
  })

  test.each([
    ['删除样式块', ''],
    ['替换样式语言', '<style scoped lang="scss">.second{color:blue}</style>'],
    ['移除 scoped', '<style>.second{color:blue}</style>'],
    ['改为外链样式', '<style scoped src="./field.css"/>'],
    ['改为 CSS Modules', '<style scoped module>.second{color:blue}</style>'],
  ])('开发监听在%s时丢弃过期的内联样式请求', async (_, replacement) => {
    const filename = writeComponent(
      'field.uvue',
      '<input placeholder-class="first"/>'
    )
    fs.appendFileSync(filename, '<style scoped>.first{color:red}</style>')
    const registry = createInputPlaceholderClasses(inputDir)
    const { css, addModule, addStyle, hotUpdate, updateModule } = watch(
      registry,
      ['first', 'second']
    )
    const stale = addStyle(
      `${filename}?vue&type=style&index=0&scoped=field&lang.css`,
      ['first', 'second']
    )
    const template = addModule(filename)
    writeComponent('field.uvue', '<input placeholder-class="second"/>')
    fs.appendFileSync(filename, replacement)
    await hotUpdate(filename, [stale])
    expectClasses(registry, 'second')
    expect(updateModule.mock.calls).toEqual([[css], [template]])

    const another = writeComponent('another.uvue', '<input/>')
    updateModule.mockClear()
    writeComponent('another.uvue', '<input placeholder-class="first"/>')
    await hotUpdate(another)
    expectClasses(registry, 'first', 'second')
    expect(updateModule.mock.calls).toEqual([[css]])
  })

  test('后续组件修改占位类时跳过已卸载的内联样式', async () => {
    const owner = writeComponent('owner.uvue', '<view/>')
    fs.appendFileSync(owner, '<style scoped>.first{color:red}</style>')
    const field = writeComponent(
      'field.uvue',
      '<input placeholder-class="first"/>'
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { addStyle, hotUpdate, updateModule } = watch(registry)
    const stale = addStyle(
      `${owner}?vue&type=style&index=0&scoped=owner&lang.css`,
      ['first']
    )
    const direct = addStyle(path.join(inputDir, 'web.css?direct'), ['first'])
    direct.importers.clear()
    writeComponent('owner.uvue', '<view/>')
    await hotUpdate(owner)
    stale.importers.clear()
    expect(updateModule).not.toHaveBeenCalled()

    writeComponent('field.uvue', '<input placeholder-class="second"/>')
    await hotUpdate(field)
    expect(updateModule.mock.calls).toEqual([[direct]])
  })

  test('关闭 HMR 后仍作废命中候选变化的样式缓存', () => {
    const file = writeComponent(
      'field.uvue',
      '<input placeholder-class="first"/>'
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { watcher, css, addStyle, reloadModule, invalidateModule, send } =
      watch(registry, ['first', 'second'], false)
    addStyle(path.join(inputDir, 'unrelated.css'), ['ordinary'])

    writeComponent('field.uvue', '<input placeholder-class="second"/>')
    watcher.emit('change', file)

    expectClasses(registry, 'second')
    expect(invalidateModule).toHaveBeenCalledTimes(1)
    expect(invalidateModule).toHaveBeenCalledWith(css, expect.any(Set))
    expect(reloadModule).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()
  })

  function writePlaceholderRelay(name: string, ...targets: string[]) {
    return writeComponent(
      `components/${name}.uvue`,
      `<view>${targets
        .map((tag) => `<${tag} :placeholder-class="props.placeholderClass"/>`)
        .join('')}</view>`,
      `${placeholderProps}
       ${targets.map((tag) => `import ${tag} from './${tag}.uvue'`).join('\n')}`
    )
  }

  function writePlaceholderRelayCaller(name: string) {
    writeComponent(
      'index.uvue',
      `<${name} placeholder-class="caller-hint"/>`,
      `import ${name} from './components/${name}.uvue'`
    )
  }

  test('只按需展开多层隐式包装器，并终止循环查询', () => {
    writeComponent('components/Field.uvue', '<input/>')
    writeComponent(
      'components/Relay.uvue',
      '<Field/>',
      "import Field from './Field.uvue'"
    )
    writeComponent(
      'components/Outer.uvue',
      '<Relay/>',
      "import Relay from './Relay.uvue'"
    )
    writeComponent(
      'components/Alpha.uvue',
      '<Beta v-if="loop"/>',
      "import Beta from './Beta.uvue'; const loop = false"
    )
    writeComponent(
      'components/Beta.uvue',
      '<Alpha/>',
      "import Alpha from './Alpha.uvue'"
    )
    writeComponent(
      'index.uvue',
      '<view><Outer placeholder-class="caller-hint"/><Alpha placeholder-class="cycle-hint"/></view>',
      `import Outer from './components/Outer.uvue'
       import Alpha from './components/Alpha.uvue'`
    )

    expectClasses(createInputPlaceholderClasses(inputDir), 'caller-hint')
  })

  test.each([
    ['{ maxlength: 30 }', true],
    ["{ 'data-field': true, ['aria-label']: 'field' }", true],
    ["{ placeholderClass: 'relay-hint' }", false],
    ["{ ['placeholder-class']: 'relay-hint' }", false],
    ["{ [key]: 'relay-hint' }", false],
    ['{ ...attrs }', false],
    ['{ __proto__: attrs }', false],
  ])(
    '隐式包装器按对象绑定 %s 的键判断占位属性能否原样透传',
    (object, forwards) => {
      writeComponent(
        'components/Field.uvue',
        `<view><input v-bind="{ placeholderClass: 'seed-hint', ...$attrs }" :placeholderClass="'fixed-hint'"/></view>`,
        'defineOptions({ inheritAttrs: false })'
      )
      writeComponent(
        'components/Relay.uvue',
        `<Field v-bind="${object}"/>`,
        `import Field from './Field.uvue'
       const key = 'placeholder-class'
       const attrs = { 'placeholder-class': 'relay-hint' }`
      )
      writePlaceholderRelayCaller('Relay')

      const classes = createInputPlaceholderClasses(inputDir).getClasses()
      expect(classes.has('fixed-hint')).toBe(true)
      expect(classes.has('caller-hint')).toBe(forwards)
    }
  )

  test('按需查询记住空结果，包装器新增、断链和删除后仍更新样式', async () => {
    writeComponent('components/Field.uvue', '<input/>')
    const middle = path.join(inputDir, 'components', 'Middle.uvue')
    const writeMiddle = (forwards: boolean) =>
      writeComponent(
        'components/Middle.uvue',
        forwards ? '<Field/>' : '<view/>',
        "import Field from './Field.uvue'"
      )
    const outer = writeComponent(
      'components/Outer.uvue',
      '<Middle/>',
      "import Middle from './Middle.uvue'"
    )
    const writeCaller = (name: string) =>
      writeComponent(
        'index.uvue',
        `<Outer placeholder-class="${name}"/>`,
        "import Outer from './components/Outer.uvue'"
      )
    writeCaller('old-hint')
    const registry = createInputPlaceholderClasses(inputDir)
    const { watcher, hotUpdate, updateModule } = watch(registry, [
      'caller-hint',
    ])
    expectClasses(registry)

    const readFile = jest.spyOn(fs, 'readFileSync')
    try {
      await hotUpdate(writeCaller('caller-hint'))
      expect(readFile.mock.calls.some(([file]) => file === outer)).toBe(false)
      expect(readFile.mock.calls.some(([file]) => file === middle)).toBe(false)
    } finally {
      readFile.mockRestore()
    }
    expect(updateModule).not.toHaveBeenCalled()

    watcher.emit('add', writeMiddle(true))
    expectClasses(registry, 'caller-hint')
    expect(updateModule).toHaveBeenCalledTimes(1)

    await hotUpdate(writeMiddle(false))
    expectClasses(registry)
    expect(updateModule).toHaveBeenCalledTimes(2)

    await hotUpdate(writeMiddle(true))
    expectClasses(registry, 'caller-hint')
    expect(updateModule).toHaveBeenCalledTimes(3)

    fs.unlinkSync(middle)
    watcher.emit('unlink', middle)
    expectClasses(registry)
    expect(updateModule).toHaveBeenCalledTimes(4)
  })

  test('冷启动沿多层显式 Props 和 attrs 透传找到 Input', () => {
    writeField(true)
    writeComponent(
      'components/Relay.uvue',
      '<view><Field v-bind="$attrs"/></view>',
      `import Field from './Field.uvue'
       defineOptions({ inheritAttrs: false })`
    )
    writePlaceholderRelay('Outer', 'Relay')
    writePlaceholderRelayCaller('Outer')

    expectClasses(createInputPlaceholderClasses(inputDir), 'caller-hint')
  })

  test('多层原样转发 attrs 时，更新允许转发的原始占位属性键', async () => {
    const options = 'defineOptions({ inheritAttrs: false })'
    const writeField = (key: 'placeholderClass' | 'placeholder-class') =>
      writeComponent(
        'components/Field.uvue',
        `<view><input v-bind="{ ...$attrs, '${key}': 'fixed-hint' }"/></view>`,
        options
      )
    const field = writeField('placeholderClass')
    for (const [name, target] of [
      ['Outer', 'Relay'],
      ['Relay', 'Field'],
    ]) {
      writeComponent(
        `components/${name}.uvue`,
        `<view><${target} v-bind="$attrs"/></view>`,
        `import ${target} from './${target}.uvue'; ${options}`
      )
    }
    writeComponent(
      'index.uvue',
      `<view>
        <Outer placeholderClass="camel-first" placeholder-class="kebab-last"/>
        <Outer placeholder-class="kebab-first" placeholderClass="camel-last"/>
      </view>`,
      "import Outer from './components/Outer.uvue'"
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { hotUpdate, updateModule } = watch(registry, [
      'kebab-last',
      'camel-last',
    ])
    expectClasses(registry, 'fixed-hint', 'kebab-last')

    writeField('placeholder-class')
    await hotUpdate(field)
    expectClasses(registry, 'fixed-hint', 'camel-last')
    expect(updateModule).toHaveBeenCalledTimes(1)
  })

  test('开发监听在多条转发路径全部断开后作废样式，恢复一条即可重建', async () => {
    const writeLeaf = (name: string, forwards: boolean) =>
      writeComponent(
        `components/${name}.uvue`,
        forwards
          ? '<input :placeholder-class="props.placeholderClass"/>'
          : '<input/>',
        placeholderProps
      )
    writeLeaf('First', true)
    writeLeaf('Second', true)
    writePlaceholderRelay('Left', 'First')
    writePlaceholderRelay('Right', 'Second')
    writePlaceholderRelay('Outer', 'Left', 'Right')
    writePlaceholderRelayCaller('Outer')
    const registry = createInputPlaceholderClasses(inputDir)
    const { hotUpdate, updateModule } = watch(registry, ['caller-hint'])
    expectClasses(registry, 'caller-hint')

    await hotUpdate(writeLeaf('First', false))
    expectClasses(registry, 'caller-hint')
    expect(updateModule).not.toHaveBeenCalled()

    await hotUpdate(writePlaceholderRelay('Right'))
    expectClasses(registry)
    expect(updateModule).toHaveBeenCalledTimes(1)

    await hotUpdate(writeLeaf('First', true))
    expectClasses(registry, 'caller-hint')
    expect(updateModule).toHaveBeenCalledTimes(2)

    await hotUpdate(writePlaceholderRelay('Right', 'Second'))
    expectClasses(registry, 'caller-hint')
    expect(updateModule).toHaveBeenCalledTimes(2)
  })

  test('循环转发只在能够到达 Input 时收集占位类', async () => {
    writeField(false)
    writePlaceholderRelay('Alpha', 'Beta')
    writeComponent(
      'components/Beta.uvue',
      `<view>
        <Alpha v-if="loop" :placeholder-class="props.placeholderClass"/>
        <Field :placeholder-class="props.placeholderClass"/>
      </view>`,
      `${placeholderProps}
       import Alpha from './Alpha.uvue'
       import Field from './Field.uvue'
       const loop = false`
    )
    writePlaceholderRelayCaller('Alpha')
    const registry = createInputPlaceholderClasses(inputDir)
    const { hotUpdate, updateModule } = watch(registry, ['caller-hint'])
    expectClasses(registry)

    await hotUpdate(writeField(true))
    expectClasses(registry, 'caller-hint')
    expect(updateModule).toHaveBeenCalledTimes(1)

    await hotUpdate(writeField(false))
    expectClasses(registry)
    expect(updateModule).toHaveBeenCalledTimes(2)
  })

  test('开发监听只保留组件实际转交给 Input 的占位类', async () => {
    const field = writeField(true)
    writeComponent(
      'components/Caption.uvue',
      '<view>{{ props.placeholderClass }}<input placeholder-class=""/></view>',
      placeholderProps
    )
    writeComponent(
      'index.uvue',
      '<view><Field placeholder-class="hint"/><Caption placeholder-class="unused"/></view>',
      `import Field from '@/components/Field.uvue'
       import Caption from './components/Caption.uvue'`
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { hotUpdate, css, updateModule, send } = watch(registry, ['hint'])
    expectClasses(registry, 'hint')

    writeField(false)
    await hotUpdate(field)
    expectClasses(registry)
    expect(updateModule).toHaveBeenCalledTimes(1)
    expect(updateModule).toHaveBeenCalledWith(css)

    writeField(true)
    await hotUpdate(field)
    expectClasses(registry, 'hint')
    expect(updateModule).toHaveBeenCalledTimes(2)
    expect(send).not.toHaveBeenCalled()
  })

  test('生产监听在 Vue 缓存判断前只作废命中候选变化的样式', async () => {
    const filename = writeComponent(
      'field.uvue',
      '<input placeholder-class="first"/>'
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { hooks, context, css, needsTransform } = watchBuild(registry)
    fs.writeFileSync(css, '.first { color: red } .second { color: blue }')
    const unrelated = path.join(inputDir, 'ordinary.css')
    fs.writeFileSync(unrelated, '.ordinary { color: green }')
    const classesByFile = new Map([
      [css, ['first', 'second']],
      [unrelated, ['ordinary']],
    ])
    const transform = jest.fn((code: string, id: string) => {
      const classes = classesByFile.get(path.resolve(id))
      if (!classes) return
      registry.getStyleRecorder(id)!(new Set(classes))
      return {
        ...hooks.transform.call(context, code, id),
        code: `export default ${JSON.stringify(
          classes.filter((name) => registry.getClasses().has(name))
        )}`,
      }
    })
    async function build(cache?: RollupCache) {
      hooks.buildStart.call(context)
      const bundle = await rollup({
        input: [css, unrelated],
        cache,
        plugins: [
          { name: 'vite:vue', shouldTransformCachedModule: () => false },
          {
            name: 'uni:h5',
            shouldTransformCachedModule: {
              order: hooks.shouldTransformCachedModule.order,
              handler: ({ id, meta }) => needsTransform(id, meta),
            },
            transform,
          },
        ],
      })
      try {
        const { output } = await bundle.generate({ format: 'es' })
        const code = output
          .flatMap((chunk) => (chunk.type === 'chunk' ? [chunk.code] : []))
          .join('\n')
        return { cache: bundle.cache, code }
      } finally {
        await bundle.close()
      }
    }

    const first = await build()
    expect(first.code).toContain('first')
    expect(transform).toHaveBeenCalledTimes(2)
    writeComponent(
      'field.uvue',
      '<input placeholder-class="first" maxlength="4"/>'
    )
    hooks.watchChange.call(context, filename)
    const unchanged = await build(first.cache)
    expect(unchanged.code).toBe(first.code)
    expect(transform).toHaveBeenCalledTimes(2)

    const added = writeComponent(
      'added.uvue',
      '<input placeholder-class="unmapped"/>'
    )
    hooks.watchChange.call(context, added)
    const unmapped = await build(unchanged.cache)
    expectClasses(registry, 'first', 'unmapped')
    expect(unmapped.code).toBe(first.code)
    expect(transform).toHaveBeenCalledTimes(2)

    writeComponent('field.uvue', '<input placeholder-class="second"/>')
    hooks.watchChange.call(context, filename)
    const updated = await build(unmapped.cache)
    expect(updated.code).toContain('second')
    expect(updated.code).not.toContain('first')
    expect(transform).toHaveBeenCalledTimes(3)
    expect(path.resolve(transform.mock.calls[2][1])).toBe(css)
  })

  test('生产监听仅在候选变化时重新转换缓存的样式', () => {
    const file = writeComponent(
      'field.uvue',
      '<input placeholder-class="first"/>'
    )
    const field = writeField(true)
    writeComponent(
      'index.uvue',
      '<Field placeholder-class="hint"/>',
      `import Field from './components/Field.uvue'`
    )
    const registry = createInputPlaceholderClasses(inputDir)
    const { hooks, context, css, needsTransform } = watchBuild(registry, [
      'first',
      'second',
      'third',
      'hint',
    ])

    hooks.buildStart.call(context)
    expect(context.addWatchFile).toHaveBeenCalledWith(file)
    expectClasses(registry, 'first', 'hint')
    const firstMeta = hooks.transform.call(context, '', css)!.meta
    expect(needsTransform(css, firstMeta)).toBeUndefined()

    writeComponent('field.uvue', '<input placeholder-class="second"/>')
    hooks.watchChange.call(context, file)
    hooks.buildStart.call(context)
    expectClasses(registry, 'second', 'hint')
    expect(needsTransform(css, firstMeta)).toBe(true)
    expect(
      needsTransform(path.join(inputDir, 'main.js'), firstMeta)
    ).toBeUndefined()
    const secondMeta = hooks.transform.call(context, '', css)!.meta

    writeComponent(
      'field.uvue',
      '<input placeholder-class="second" maxlength="4"/>'
    )
    hooks.watchChange.call(context, file)
    hooks.buildStart.call(context)
    expect(needsTransform(css, secondMeta)).toBeUndefined()

    const added = writeComponent(
      'added.uvue',
      '<input placeholder-class="third"/>'
    )
    fs.unlinkSync(file)
    hooks.watchChange.call(context, file)
    hooks.buildStart.call(context)
    expect(context.addWatchFile).toHaveBeenCalledWith(added)
    expectClasses(registry, 'third', 'hint')
    expect(needsTransform(css, secondMeta)).toBe(true)
    const thirdMeta = hooks.transform.call(context, '', css)!.meta

    writeField(false)
    hooks.watchChange.call(context, field)
    hooks.buildStart.call(context)
    expectClasses(registry, 'third')
    expect(needsTransform(css, thirdMeta)).toBe(true)
  })

  test('生产监听清理已经离开构建图的 scoped 样式入口', () => {
    const registry = createInputPlaceholderClasses(inputDir)
    const { hooks, context, needsTransform } = watchBuild(registry)
    const page = path.join(inputDir, 'field.uvue')
    const previous = `${page}?vue&type=style&index=0&scoped=old&lang.css`
    const current = `${page}?vue&type=style&index=0&scoped=new&lang.css`
    registry.getStyleRecorder(previous)!(new Set(['old-hint']))
    const cache = hooks.transform.call(context, '', previous)!.meta
    registry.getStyleRecorder(current)!(new Set(['new-hint']))
    const currentCache = hooks.transform.call(context, '', current)!.meta
    const buildContext = {
      ...context,
      getModuleIds: () =>
        [current.replace('&lang.css', '&direct&lang.css')].values(),
    }

    hooks.buildEnd.call(buildContext, new Error('构建失败'))
    expect(needsTransform(previous, cache)).toBeUndefined()

    hooks.buildEnd.call(buildContext, undefined)
    expect(hooks.transform.call(context, '', previous)).toBeUndefined()
    expect(needsTransform(previous, cache)).toBe(true)
    expect(needsTransform(current, currentCache)).toBeUndefined()
  })

  test('生产监听重试尚未读完的隐式包装器查询', () => {
    writeComponent('components/Field.uvue', '<input/>')
    const outer = writeComponent(
      'components/Outer.uvue',
      '<Field/>',
      "import Field from './Field.uvue'"
    )
    writeComponent('index.uvue', '<view/>')
    const registry = createInputPlaceholderClasses(inputDir)
    const { hooks, context, css, needsTransform } = watchBuild(registry, [
      'caller-hint',
    ])
    hooks.buildStart.call(context)
    const meta = hooks.transform.call(context, '', css)!.meta
    const page = writeComponent(
      'index.uvue',
      '<Outer placeholder-class="caller-hint"/>',
      "import Outer from './components/Outer.uvue'"
    )
    hooks.watchChange.call(context, page)
    const fallback = fs.readFileSync
    const readError = Object.assign(new Error('模板读取失败'), { code: 'EIO' })
    const read = jest
      .spyOn(fs, 'readFileSync')
      .mockImplementation((...args) => {
        if (args[0] === outer) throw readError
        return fallback(...args)
      })
    try {
      expect(() => hooks.buildStart.call(context)).toThrow(readError)
      expectClasses(registry)
      expect(needsTransform(css, meta)).toBeUndefined()
    } finally {
      read.mockRestore()
    }

    hooks.buildStart.call(context)
    expectClasses(registry, 'caller-hint')
    expect(needsTransform(css, meta)).toBe(true)
  })

  test('生产监听在模板读取失败后完整恢复并作废旧样式', () => {
    writeComponent('first.uvue', '<input placeholder-class="original"/>')
    writeComponent('second.uvue', '<view/>')
    const fallback = fs.readFileSync
    const registry = createInputPlaceholderClasses(inputDir)
    const { hooks, context, css, needsTransform } = watchBuild(registry, [
      'original',
      'updated',
    ])
    hooks.buildStart.call(context)
    const meta = hooks.transform.call(context, '', css)!.meta

    const [changed, unreadable] = fs
      .readdirSync(inputDir, { withFileTypes: true })
      .map((entry) => entry.name)
    const changedFile = writeComponent(
      changed,
      '<input placeholder-class="updated"/>'
    )
    const unreadableFile = path.join(inputDir, unreadable)
    hooks.watchChange.call(context, changedFile)
    hooks.watchChange.call(context, unreadableFile)
    const readError = Object.assign(new Error('模板读取失败'), { code: 'EIO' })
    const read = jest
      .spyOn(fs, 'readFileSync')
      .mockImplementation((...args) => {
        if (args[0] === unreadableFile) throw readError
        return fallback(...args)
      })
    try {
      expect(() => hooks.buildStart.call(context)).toThrow(readError)
      expectClasses(registry, 'original')
    } finally {
      read.mockRestore()
    }

    // 恢复权限或磁盘状态时，可能只有失败的模板收到新的变化事件。
    hooks.watchChange.call(context, unreadableFile)
    hooks.buildStart.call(context)
    expect(registry.getClasses().has('updated')).toBe(true)
    expect(needsTransform(css, meta)).toBe(true)
  })
})
