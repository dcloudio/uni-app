import path from 'path'
import type { ResolvedConfig } from 'vite'
import { JSDOM } from 'jsdom'
import { compileStyle } from '@vue/compiler-sfc'
import { createTransformIndexHtml } from '../src/plugin/transformIndexHtml'

jest.mock('@dcloudio/compiler-vapor-web', () => ({
  UNI_APP_SCOPE_ID: require('../../uni-cli-shared/lib/dom2/web/@vue/shared')
    .UNI_APP_SCOPE_ID,
}))
const { UNI_APP_SCOPE_ID } = require('@dcloudio/compiler-vapor-web')

describe('h5 index.html Web Vapor 占位符', () => {
  const originalEnv = {
    UNI_APP_X: process.env.UNI_APP_X,
    UNI_APP_X_DOM2: process.env.UNI_APP_X_DOM2,
    UNI_INPUT_DIR: process.env.UNI_INPUT_DIR,
    UNI_PLATFORM: process.env.UNI_PLATFORM,
  }
  const html =
    '<!DOCTYPE html><html lang="zh"><head><title>old</title></head><body><div id="app"><!--app-html--></div></body></html>'

  beforeEach(() => {
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_PLATFORM = 'h5'
    process.env.UNI_INPUT_DIR = path.resolve(
      __dirname,
      '../../playground/ssr-x/src'
    )
  })

  afterAll(() => {
    Object.entries(originalEnv).forEach(([name, value]) => {
      if (value === undefined) {
        delete process.env[name]
      } else {
        process.env[name] = value
      }
    })
  })

  async function transform(config: Partial<ResolvedConfig>, source = html) {
    const hook = createTransformIndexHtml({
      resolvedConfig: config as ResolvedConfig,
    }) as Function
    return (await hook(source)).html as string
  }

  test('Web Vapor CSR 移除占位符', async () => {
    const result = await transform({ command: 'serve', server: {} as any })
    expect(result).toContain('<title>hello</title>')
    expect(result).toContain('<div id="app"></div>')
    expect(result).toContain(`<html ${UNI_APP_SCOPE_ID} lang="zh">`)
  })

  test('Web Vapor SSR 开发保留占位符', async () => {
    const result = await transform({
      command: 'serve',
      server: { middlewareMode: true } as any,
    })
    expect(result).toContain('<!--app-html-->')
    expect(result).toContain(`<html ${UNI_APP_SCOPE_ID} lang="zh">`)
  })

  test.each([{ ssr: true }, { ssrManifest: true }])(
    'Web Vapor SSR 构建保留占位符：%p',
    async (build) => {
      const result = await transform({ command: 'build', build: build as any })
      expect(result).toContain('<!--app-html-->')
      expect(result).toContain(`<html ${UNI_APP_SCOPE_ID} lang="zh">`)
    }
  )

  test('Web VDOM 保留占位符', async () => {
    delete process.env.UNI_APP_X_DOM2
    const result = await transform({ command: 'serve', server: {} as any })
    expect(result).toContain('<!--app-html-->')
    expect(result).not.toContain(UNI_APP_SCOPE_ID)
  })

  test('CSR 发行首屏可匹配 scoped :root，普通组件选择器保持隔离', async () => {
    const result = await transform({ command: 'build', build: {} as any })
    const { code, errors } = compileStyle({
      source: ':root { --color: red } .box { color: red }',
      filename: 'App.uvue',
      id: UNI_APP_SCOPE_ID,
      scoped: true,
    })
    expect(errors).toHaveLength(0)
    const dom = new JSDOM(result)
    const document = dom.window.document
    const rootSelector = code.slice(0, code.indexOf('{')).trim()
    expect(document.querySelector(rootSelector)).toBe(document.documentElement)
    expect(document.body.hasAttribute(UNI_APP_SCOPE_ID)).toBe(false)
    expect(result).not.toContain('<!--app-html-->')
    dom.window.close()
  })

  test('只标记实际 html 标签，保留属性和注释，重复转换不重复添加', async () => {
    const source =
      '<!-- <html> -->\n<!DOCTYPE html><HTML title="a > b" lang="zh"><head></head><body><script>const s = "<html>"</script></body></HTML>'
    const config = { command: 'serve' as const, server: {} as any }
    const result = await transform(config, source)
    expect(result).toContain('<!-- <html> -->')
    expect(result).toContain(
      `<HTML ${UNI_APP_SCOPE_ID} title="a > b" lang="zh">`
    )
    expect(result).toContain('const s = "<html>"')
    expect(await transform(config, result)).toBe(result)
  })
})
