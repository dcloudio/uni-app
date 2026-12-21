import fs from 'fs'
import { transformWebVaporJsx } from '../../../scripts/webVaporJsx'
import path from 'path'
import { createRequire } from 'module'
import { execFileSync } from 'child_process'
import ts from 'typescript'
import jscc from 'rollup-plugin-jscc'
import { PRIMARY_COLOR } from '@dcloudio/uni-shared'

function evaluate(source: string, imports: Record<string, any>) {
  const output = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText
  const module = { exports: {} as any }
  new Function('require', 'module', 'exports', output)(
    (name: string) => {
      if (!(name in imports)) throw new Error('缺少测试依赖：' + name)
      return imports[name]
    },
    module,
    module.exports
  )
  return module.exports
}

describe('Vapor Icon 颜色渲染', () => {
  const root = path.resolve(__dirname, '../../..')
  const globals = new Map<string, any>()
  const apps: any[] = []
  let dom: any
  let vue: any
  let Icon: any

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
    ]) {
      globals.set(name, (global as any)[name])
      ;(global as any)[name] = dom.window[name]
    }
    vue = jest.requireActual(
      path.join(root, 'packages/uni-h5-vue/dist-x-vapor/vue.runtime.cjs.js')
    )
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
    const jsx = evaluate(fs.readFileSync(runtime, 'utf8'), { vue })
    const plugin = jscc({ values: { _X_: 1, _X_VAPOR_: 1, _NODE_JS_: 0 } })
    const source = async (file: string) =>
      (await (plugin.load as any).call({}, path.join(root, file)))
        .code as string
    const svg = evaluate(
      await source('packages/uni-core/src/helpers/icon-vapor.ts'),
      { vue }
    )
    const core = {
      ...evaluate(await source('packages/uni-core/src/helpers/icon.ts'), {
        './icon-vapor': svg,
      }),
      rpx2px: (value: string | number) => Number(value),
    }
    const useIcon = evaluate(
      await source('packages/uni-components/src/vue/icon/useIcon.ts'),
      {
        vue,
        '@dcloudio/uni-shared': jest.requireActual('@dcloudio/uni-shared'),
        '@dcloudio/uni-core': core,
      }
    )
    const compiled = execFileSync(
      process.execPath,
      [
        '-e',
        `
      const fs = require('fs')
      const compiler = require(${JSON.stringify(compiler)})
      process.stdout.write(compiler.transform(fs.readFileSync(0, 'utf8'), { filename: 'icon.tsx', vapor: true }).code)
    `,
      ],
      {
        input: await source(
          'packages/uni-components/src/vue/icon/index-vapor.tsx'
        ),
        encoding: 'utf8',
      }
    )
    Icon = evaluate(transformWebVaporJsx(compiled), {
      vue: { ...vue, initUniElement() {} },
      '/vue-jsx/vapor': jsx,
      '@dcloudio/uni-core': core,
      '../../helpers/component': {
        defineBuiltInComponent: vue.defineVaporComponent,
      },
      '../web-vapor-elements': { UniViewElement: class extends HTMLElement {} },
      './useIcon': useIcon,
    }).default
  })

  afterEach(() => {
    apps.splice(0).forEach((app) => app.unmount())
    document.body.innerHTML = ''
  })
  afterAll(() => {
    dom?.window.close()
    globals.forEach((value, name) => {
      if (value === undefined) delete (global as any)[name]
      else (global as any)[name] = value
    })
  })

  function mount(type: string) {
    const props = vue.reactive({ type, color: '' })
    const host = document.createElement('div')
    document.body.appendChild(host)
    const app = vue.createVaporApp(
      vue.defineVaporComponent({
        setup: () =>
          vue.createComponent(Icon, {
            type: () => props.type,
            color: () => props.color,
          }),
      })
    )
    apps.push(app)
    app.mount(host)
    return { props, host }
  }

  test.each([
    ['success', PRIMARY_COLOR],
    ['success_no_circle', PRIMARY_COLOR],
    ['info', '#10aeff'],
    ['warn', '#f76260'],
    ['waiting', '#10aeff'],
    ['cancel', '#f43530'],
    ['download', PRIMARY_COLOR],
    ['search', '#b2b2b2'],
    ['clear', '#b2b2b2'],
  ])('%s 使用默认颜色，显式传色和清空均可响应', async (type, defaultColor) => {
    const { props, host } = mount(type)
    const element = host.querySelector('[uni-icon]') as HTMLElement
    expect(element.classList.contains('uni-icon-' + type)).toBe(true)
    expect(element.style.color).toBe('')
    const svg = element.querySelector('path')
    if (svg) expect(svg.getAttribute('fill')).toBe(defaultColor)
    else
      expect((element.querySelector('i') as HTMLElement).style.color).toBe('')
    props.color = '#123456'
    await vue.nextTick()
    expect(element.style.color).toBe('rgb(18, 52, 86)')
    if (svg)
      expect(element.querySelector('path')!.getAttribute('fill')).toBe(
        '#123456'
      )
    props.color = ''
    await vue.nextTick()
    expect(element.style.color).toBe('')
    if (svg)
      expect(element.querySelector('path')!.getAttribute('fill')).toBe(
        defaultColor
      )
  })

  test('切换字体和 SVG 图标时，语义 class 同步更新', async () => {
    const { props, host } = mount('info')
    expect(host.querySelector('i')).not.toBeNull()
    props.type = 'download'
    await vue.nextTick()
    expect(
      host.querySelector('[uni-icon]')!.classList.contains('uni-icon-download')
    ).toBe(true)
    expect(host.querySelector('path')!.getAttribute('fill')).toBe(PRIMARY_COLOR)
  })
})
