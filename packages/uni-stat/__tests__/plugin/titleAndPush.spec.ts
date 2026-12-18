import fs from 'fs'
import os from 'os'
import path from 'path'
import vm from 'vm'
import { ModuleKind, transpileModule } from 'typescript'
import { createRequire } from 'module'
import { parse } from '@babel/parser'
import {
  getUniStatistics,
  isSsr,
  normalizePath,
  parseManifestJsonOnce,
} from '@dcloudio/uni-cli-shared'
import { uniViteInjectPlugin } from '../../../uni-cli-shared/src/vite/plugins/inject'
import statPlugin from '../../src/plugin'
import { tryRun } from '../../src/public/infra/safe'

const { transformSync } = createRequire(require.resolve('vite/package.json'))(
  'esbuild'
)

jest.mock('@dcloudio/uni-cli-shared', () => ({
  ...jest.requireActual('@dcloudio/uni-cli-shared'),
  getUniStatistics: jest.fn(),
  parseManifestJsonOnce: jest.fn(),
  isNormalCompileTarget: () => true,
  isSsr: jest.fn(() => false),
}))

describe('统计编译期标题与可选 Push API', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-stat-标题 [] ()-'))
  const previousEnv = { ...process.env }
  beforeAll(() => {
    fs.writeFileSync(
      path.join(root, 'manifest.json'),
      JSON.stringify({ appid: '__UNI__TITLE_PUSH', h5: {} })
    )
    fs.writeFileSync(
      path.join(root, 'pages.json'),
      JSON.stringify({
        pages: [
          { path: 'pages/index/index' },
          {
            path: 'pages/detail/detail',
            style: { navigationBarTitleText: '详情标题' },
          },
        ],
        globalStyle: { navigationBarTitleText: '全局标题' },
      })
    )
  })
  beforeEach(() => {
    process.env.UNI_INPUT_DIR = root
    process.env.UNI_PLATFORM = 'h5'
    process.env.NODE_ENV = 'production'
    process.env.UNI_APP_X = 'false'
    delete process.env.UNI_APP_X_DOM2
    ;(isSsr as jest.Mock).mockReturnValue(false)
  })
  afterEach(() => {
    for (const key of Object.keys(process.env))
      if (!(key in previousEnv)) delete process.env[key]
    Object.assign(process.env, previousEnv)
  })
  afterAll(() => fs.rmSync(root, { recursive: true, force: true }))

  function configure(
    push = false,
    type: 'public' | 'private' = 'public',
    enable = true,
    command: 'build' | 'serve' = 'build'
  ) {
    const statistics = {
      enable,
      type,
      debug: true,
      collectItems: { uniPushClientID: push },
    }
    ;(getUniStatistics as jest.Mock).mockReturnValue(statistics)
    ;(parseManifestJsonOnce as jest.Mock).mockReturnValue({
      appid: '__UNI__TITLE_PUSH',
      uniStatistics: statistics,
    })
    const plugin = statPlugin()[0]
    const config = (plugin.config as Function).call(
      {},
      {},
      { command, mode: command === 'serve' ? 'development' : 'production' }
    )
    ;(plugin.configResolved as Function).call({}, {})
    return { plugin, define: config.define as Record<string, string> }
  }

  test.each(['h5', 'app', 'mp-weixin'])(
    '%s 公有标题页面优先、全局回退，私有标题保持原规则',
    (platform) => {
      process.env.UNI_PLATFORM = platform as typeof process.env.UNI_PLATFORM
      configure()
      expect(JSON.parse(process.env.UNI_STAT_TITLE_JSON!)).toEqual({
        'pages/index/index': '全局标题',
        'pages/detail/detail': '详情标题',
      })
      configure(false, 'private')
      expect(JSON.parse(process.env.UNI_STAT_TITLE_JSON!)).toEqual({
        'pages/detail/detail': '详情标题',
      })
    }
  )

  function compilePush(
    { plugin, define }: ReturnType<typeof configure>,
    api: Function
  ) {
    const filename = normalizePath(
      path.resolve(__dirname, '../../src/public/adapter/push.ts')
    )
    const source = fs.readFileSync(filename, 'utf8')
    const transformedSource = (plugin.transform as Function).call(
      {},
      source,
      filename
    )
    // 编译插件先处理模块，再经真实框架 API 注入器；开发模式不依赖全局 define 求值。
    const compiled = transformSync(transformedSource?.code ?? source, {
      loader: 'ts',
      format: 'esm',
      define,
    }).code
    const inject = uniViteInjectPlugin('uni:stat-push-test', {
      sourceMap: false,
      'uni.': [
        '@dcloudio/uni-h5',
        ((method: string) => method === 'getPushClientId') as unknown as string,
      ],
    })
    const transformed = (inject.transform as Function).call(
      {
        parse: (code: string) => parse(code, { sourceType: 'module' }).program,
      },
      compiled,
      filename.replace(/\.ts$/, '.js')
    )
    const code = transformed?.code ?? compiled
    const exports: Record<string, Function> = {}
    vm.runInNewContext(
      transpileModule(code, {
        compilerOptions: { module: ModuleKind.CommonJS },
      }).outputText,
      {
        exports,
        setTimeout,
        clearTimeout,
        require: (id: string) => {
          if (id === '@dcloudio/uni-h5') return { getPushClientId: api }
          if (id === '../infra/uniRuntime')
            return { resolveUniRuntime: () => ({}) }
          if (id === '../infra/safe') return { tryRun }
          throw new Error(`未提供编译模块：${id}`)
        },
      }
    )
    return { exports, code }
  }

  test('默认关闭时不引入 Push API，入口保持副作用导入', async () => {
    const { plugin, define } = configure()
    const result = (plugin.transform as Function).call(
      {},
      'export const app = {}',
      normalizePath(path.join(root, 'main.js'))
    )
    expect(result.code).toBe(
      "export const app = {};import '@dcloudio/uni-stat-public';"
    )
    const api = jest.fn()
    const compiled = compilePush({ plugin, define }, api)
    expect(compiled.code).not.toContain('@dcloudio/uni-h5')
    await expect(
      compiled.exports.getPushClientId({ enabled: true })
    ).resolves.toMatchObject({ reason: 'unsupported' })
    expect(api).not.toHaveBeenCalled()
  })

  test.each([
    ['build', true],
    ['build', false],
    ['serve', true],
    ['serve', false],
  ] as const)(
    '%s 显式开启 CID，自动引入=%s：均能经框架注入取得 API',
    async (command, enable) => {
      const configured = configure(true, 'public', enable, command)
      expect(Object.values(configured.define)).not.toContain(
        'uni.getPushClientId'
      )
      const api = jest.fn(({ success }) => success({ cid: 'injected-cid' }))
      const compiled = compilePush(configured, api)
      await expect(
        compiled.exports.getPushClientId({ enabled: true })
      ).resolves.toEqual({ ok: true, cid: 'injected-cid' })
      expect(api).toHaveBeenCalledTimes(1)
    }
  )

  test('SSR 保留原标题规则，不引入统计入口或 Push API', () => {
    ;(isSsr as jest.Mock).mockReturnValue(true)
    const { plugin, define } = configure(true)
    expect(JSON.parse(process.env.UNI_STAT_TITLE_JSON!)).toEqual({
      'pages/detail/detail': '详情标题',
    })
    expect(
      (plugin.transform as Function).call(
        {},
        '',
        normalizePath(path.join(root, 'main.js'))
      )
    ).toBeUndefined()
    expect(compilePush({ plugin, define }, jest.fn()).code).not.toContain(
      '@dcloudio/uni-h5'
    )
  })

  test.each([
    ['h5', false, '@dcloudio/uni-cloud-stat'],
    ['web', true, '@dcloudio/uni-cloud-stat-vapor'],
  ] as const)(
    '私有版 %s 保留原有入口，不添加公有 Push 接线',
    (platform, vapor, entry) => {
      process.env.UNI_PLATFORM = platform
      process.env.UNI_APP_X = vapor ? 'true' : 'false'
      const { plugin, define } = configure(true, 'private')
      const result = (plugin.transform as Function).call(
        {},
        'export const app = {}',
        normalizePath(path.join(root, 'main.js'))
      )
      expect(result.code).toBe(`export const app = {};import '${entry}';`)
      expect(compilePush({ plugin, define }, jest.fn()).code).not.toContain(
        '@dcloudio/uni-h5'
      )
    }
  )
})
