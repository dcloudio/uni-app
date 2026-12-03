import fs from 'fs'
import path from 'path'
import { execFileSync } from 'child_process'
import {
  compileFrameworkTsx,
  evaluateFramework,
  jsxRuntime,
} from './utils/frameworkTsx'

jest.mock('@vue/shared', () =>
  jest.requireActual(
    '../../uni-cli-shared/lib/dom2/web/@vue/shared/dist/shared.cjs.js'
  )
)

const root = path.resolve(__dirname, '../../..')

function compileTeleports() {
  return JSON.parse(
    execFileSync(
      process.execPath,
      [
        '-e',
        `
const fs = require('fs'), path = require('path'), ts = require('typescript');
const compilerRequire = require('module').createRequire(path.resolve('packages/uni-cli-shared/package.json'));
const alias = compilerRequire('module-alias');
alias.addAliases(Object.fromEntries(['compiler-core', 'compiler-dom', 'compiler-sfc', 'compiler-ssr', 'compiler-vapor', 'shared']
  .map(name => ['@vue/' + name, path.resolve('packages/uni-cli-shared/lib/dom2/web/@vue/' + name)])));
alias.addAlias('@dcloudio/compiler-vapor-web', path.resolve('packages/uni-cli-shared/lib/dom2/web/@vue/compiler-vapor-web'));
const compiler = require('@dcloudio/compiler-vapor-web'), sfc = require('@vue/compiler-sfc');
const transform = {};
new Function('require', 'exports', ts.transpileModule(fs.readFileSync('packages/uni-cli-shared/src/vue/transforms/transformWebVaporTeleport.ts', 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText)(compilerRequire, transform);
const template = '<section class="source"><teleport to="page" :disabled="disabled"><span class="static" :data-origin="origin" /></teleport>' +
  '<teleport :to="&quot;page&quot;" :disabled="disabled"><span class="literal" /></teleport>' +
  '<teleport :to="target" :disabled="disabled" :defer="defer"><span class="dynamic" /></teleport>' +
  '<teleport v-bind="{ to: target, disabled, defer }"><span class="spread" /></teleport>' +
  '<teleport to="#external"><span class="external" /></teleport>' +
  '<component v-if="child" :is="child" origin="child" :target="target" :disabled="disabled" :defer="defer" /></section>';
const options = { mode: 'module', prefixIdentifiers: true, nodeTransforms: [transform.transformWebVaporTeleport] };
const source = '<script setup lang="ts">defineProps<{ target: string | Element; disabled: boolean; defer: boolean; origin: string; child?: any }>()</script><template>' + template + '</template>';
const filename = 'page-teleport.vue';
const descriptor = sfc.parse(source, { filename }).descriptor;
const script = sfc.compileScript(descriptor, { id: 'teleport', vapor: true, inlineTemplate: false });
const render = sfc.compileTemplate({
  source: template, filename, id: 'teleport', vapor: true, compiler,
  compilerOptions: { ...options, bindingMetadata: script.bindings }
});
if (render.errors.length) throw new Error(render.errors.join('\\n'));
const nativeTemplate = '<div><teleport to="#external" /><teleport :to="target" /><teleport v-bind="props" /></div>';
process.stdout.write(JSON.stringify({
  inline: sfc.compileScript(descriptor, { id: 'teleport', vapor: true, inlineTemplate: true,
    templateOptions: { compiler, compilerOptions: options } }).content,
  script: script.content,
  render: render.code,
  native: compiler.compile(nativeTemplate, options).code,
  unchangedNative: compiler.compile(nativeTemplate, { ...options, nodeTransforms: [] }).code,
  ssr: compiler.compileSSR('<teleport to="page"><span /></teleport>', { ...options, ssr: true }).code
}));
`,
      ],
      { cwd: root, encoding: 'utf8' }
    )
  ) as {
    inline: string
    script: string
    render: string
    native: string
    unchangedNative: string
    ssr: string
  }
}

describe('Web Vapor Teleport page 目标', () => {
  let dom: any, vue: any, jsx: any, usePageBody: any
  const globals = new Map<string, any>()
  const apps: any[] = []
  let compiled: ReturnType<typeof compileTeleports>
  let warn: jest.SpyInstance
  let pageHelpers: ReturnType<typeof evaluateFramework>
  let core: ReturnType<typeof evaluateFramework>
  const pageMetaKey = Symbol()

  function contentComponent(inline: boolean) {
    const imports = { vue, '@dcloudio/uni-h5': pageHelpers }
    if (inline) return evaluateFramework(compiled.inline, imports).default
    const component = evaluateFramework(compiled.script, imports).default
    component.render = evaluateFramework(compiled.render, imports).render
    return component
  }

  beforeAll(() => {
    const { JSDOM } = jest.requireActual('jsdom')
    dom = new JSDOM('<!doctype html><body></body>')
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
    ]) {
      globals.set(name, (global as any)[name])
      ;(global as any)[name] = dom.window[name]
    }
    for (const [name, value] of Object.entries({
      __PLATFORM__: 'h5',
      __APP_VIEW__: false,
      __X__: true,
      __NODE_JS__: false,
      __UNI_FEATURE_PULL_DOWN_REFRESH__: false,
      __UNI_FEATURE_NAVIGATIONBAR__: false,
    })) {
      globals.set(name, (global as any)[name])
      ;(global as any)[name] = value
    }
    vue = jest.requireActual(
      path.join(root, 'packages/uni-h5-vue/dist-x-vapor/vue.runtime.cjs.js')
    )
    const page = evaluateFramework(
      fs.readFileSync(
        path.join(root, 'packages/uni-core/src/helpers/page.ts'),
        'utf8'
      ),
      { vue, '@vue/shared': {}, '@dcloudio/uni-shared': {}, './util': {} }
    )
    core = evaluateFramework(
      fs.readFileSync(
        path.join(root, 'packages/uni-core/src/helpers/dialogPage.ts'),
        'utf8'
      ),
      { '@dcloudio/uni-shared': {}, './hook': {}, '@dcloudio/uni-core': page }
    )
    pageHelpers = evaluateFramework(
      fs.readFileSync(
        path.resolve(__dirname, '../src/helpers/pageBody.ts'),
        'utf8'
      ),
      { vue, '@dcloudio/uni-core': { ...page, ...core } }
    )
    jsx = evaluateFramework(fs.readFileSync(jsxRuntime, 'utf8'), { vue })
    const ResizeSensor = vue.defineVaporComponent({ setup: () => [] })
    usePageBody = evaluateFramework(
      compileFrameworkTsx('page/pageBody', true),
      {
        vue,
        '/vue-jsx/vapor': jsx,
        '@dcloudio/uni-components': { ResizeSensor },
        './page-refresh/component.vue': {},
        './page-refresh': {},
        '../../../helpers/safeArea': {},
        '../../../helpers/useBackgroundColorContent': {
          useBackgroundColorContent: () => {},
        },
      }
    ).default
    compiled = compileTeleports()
  })
  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    apps.splice(0).forEach((app) => app.unmount())
    document.body.innerHTML = ''
    const calls = warn.mock.calls
    warn.mockRestore()
    expect(calls).toHaveLength(0)
  })
  afterAll(() => {
    dom.window.close()
    for (const [name, value] of globals) (global as any)[name] = value
  })

  test.each([true, false])(
    '页面模板及子组件在普通页、弹页和缓存恢复时定位到各自正文（inline=%s）',
    async (inline) => {
      const originalRoutes = (global as any).__uniRoutes
      ;(global as any).__uniRoutes = [
        { path: '/dialog', meta: { navigationBar: { style: 'custom' } } },
      ]
      try {
        const Content = contentComponent(inline)
        const RouteContent = contentComponent(inline)
        const routeSetup = RouteContent.setup
        RouteContent.setup = (...args: any[]) => {
          const instance = vue.getCurrentInstance()
          instance.$pageInstance = instance
          instance.proxy.$basePage = { id: vue.inject(pageMetaKey).id }
          return routeSetup(...args)
        }
        const asyncContent = vue.defineVaporAsyncComponent(() =>
          Promise.resolve(RouteContent)
        )
        const target = vue.ref('#external' as string | Element)
        const disabled = vue.ref(false)
        const active = vue.ref(true)
        const defineSystemComponent = (options: any) => {
          const setup = options.setup
          options.setup = (...args: any[]) => setup(...args)()
          return vue.defineVaporComponent(options)
        }
        const Page = evaluateFramework(
          compileFrameworkTsx('page/index-vapor', true),
          {
            vue,
            '/vue-jsx/vapor': jsx,
            '@dcloudio/uni-components': { defineSystemComponent },
            '../../../helpers/useDocumentTitle': { useDocumentTitle: () => {} },
            '../../../helpers/dom': { getStateId: () => 1 },
            '../../../helpers/pageBody': {
              usePageBodyScrollPosition: () => {},
            },
            '../../setup/provide': {
              providePageMeta: (id: number) => {
                const meta = vue.reactive({
                  id,
                  route: 'index',
                  navigationBar: { style: 'custom' },
                })
                vue.provide(pageMetaKey, meta)
                return meta
              },
              usePageRoute: () => ({ query: {} }),
            },
            './dialogPageRenderer-vapor': { dialogPageRenderer: vue.ref(null) },
            './pageHead-vapor': {},
            './pageBody-vapor': { default: usePageBody },
            '../../setup/page': { createDialogPageId: () => -1 },
            '@dcloudio/uni-core': core,
          }
        ).default
        Page.__uniPageComponent = vue.defineVaporComponent({
          setup() {
            return vue.createComponent(asyncContent, {
              child: () => Content,
              origin: () => 'direct',
              target: () => target.value,
              disabled: () => disabled.value,
              defer: () => false,
            })
          },
        })
        const DialogHost = vue.defineVaporComponent({
          setup() {
            const hostPage = vue.getCurrentInstance()
            hostPage.$pageInstance = hostPage
            hostPage.proxy.$basePage = { id: 1 }
            return vue.createComponent(Page, {
              route: () => '/dialog',
              'data-type': () => 'dialog',
            })
          },
        })
        const Pages = vue.defineVaporComponent({
          setup() {
            vue.provide('parentInstance', {
              $dialogPages: vue.ref([{}]),
              $systemDialogPages: vue.ref([]),
            })
            return [vue.createComponent(Page), vue.createComponent(DialogHost)]
          },
        })
        const Other = vue.defineVaporComponent({
          setup: () => document.createElement('aside'),
        })
        const Root = vue.defineVaporComponent({
          setup: () =>
            vue.createComponent(
              vue.VaporKeepAlive,
              { matchBy: () => 'key' },
              {
                default: () =>
                  vue.createDynamicComponent(
                    () => vue.createComponent(active.value ? Pages : Other),
                    null,
                    null,
                    5,
                    () => (active.value ? 'pages' : 'other')
                  ),
              }
            ),
        })
        const host = document.createElement('div')
        const external = document.createElement('aside')
        external.id = 'external'
        const nativePage = document.createElement('page')
        document.body.append(host, external, nativePage)
        const app = vue.createVaporApp(Root)
        apps.push(app)
        app.mount(host)
        await new Promise<void>((resolve) => setImmediate(resolve))
        await vue.nextTick()
        const bodies = Array.from(host.querySelectorAll('uni-page-body'))
        expect(bodies.map((body) => body.getAttribute('data-page-id'))).toEqual(
          ['1', '-1']
        )
        for (const body of bodies) {
          expect(
            body.querySelector(':scope > .static[data-origin="direct"]')
          ).not.toBeNull()
          expect(
            body.querySelector(':scope > .static[data-origin="child"]')
          ).not.toBeNull()
          expect(body.querySelector(':scope > .literal')).not.toBeNull()
        }
        for (const cls of ['dynamic', 'spread', 'external']) {
          expect(external.querySelectorAll('.' + cls)).toHaveLength(4)
        }
        target.value = 'page'
        await vue.nextTick()
        expect(nativePage.querySelectorAll('.dynamic')).toHaveLength(4)
        expect(nativePage.querySelectorAll('.spread')).toHaveLength(4)
        target.value = external
        disabled.value = true
        await vue.nextTick()
        for (const body of bodies) {
          expect(body.querySelector('.source .static')).not.toBeNull()
          expect(body.querySelector('.source .literal')).not.toBeNull()
        }
        active.value = false
        await vue.nextTick()
        expect(bodies.every((body) => !body.isConnected)).toBe(true)
        disabled.value = false
        await vue.nextTick()
        active.value = true
        await vue.nextTick()
        for (const body of bodies) {
          expect(body.isConnected).toBe(true)
          expect(
            body.querySelector(':scope > .static[data-origin="direct"]')
          ).not.toBeNull()
          expect(
            body.querySelector(':scope > .static[data-origin="child"]')
          ).not.toBeNull()
          expect(body.querySelector(':scope > .literal')).not.toBeNull()
        }
        expect(external.querySelectorAll('.dynamic')).toHaveLength(4)
        expect(external.querySelectorAll('.spread')).toHaveLength(4)
      } finally {
        ;(global as any).__uniRoutes = originalRoutes
      }
    }
  )

  test('只转换编译期确定为 page 的目标，其他绑定保持原生编译结果', () => {
    for (const code of [compiled.inline, compiled.render]) {
      expect(code).toContain('@dcloudio/uni-h5')
      expect(code.match(/_usePageTeleportTarget\(\)/g)).toHaveLength(2)
    }
    expect(compiled.native).toBe(compiled.unchangedNative)
    expect(compiled.ssr).toContain('"page"')
    expect(compiled.ssr).not.toContain('usePageTeleportTarget')
  })
})
