import os from 'os'
import path from 'path'
import vm from 'vm'
import { ModuleKind, transpileModule } from 'typescript'

jest.mock('@dcloudio/uni-cli-shared', () => ({
  ...jest.requireActual('@dcloudio/uni-cli-shared'),
  getUniStatistics: jest.fn(),
  parseManifestJsonOnce: jest.fn(),
  parsePagesJson: () => ({ pages: [] }),
  isNormalCompileTarget: () => true,
  isSsr: () => false,
}))

describe.each([
  ['普通 Vue', 'h5', false, false],
  ['小程序 route bridge', 'mp-weixin', true, false],
  ['App Vapor', 'app', true, true],
] as const)('%s 统计调试策略', (_label, platform, appX, dom2) => {
  const previousEnv = { ...process.env }

  beforeEach(() => {
    // 每次重新加载插件，避免一次性日志提示掩盖关闭统计时的输出。
    jest.resetModules()
    process.env.UNI_INPUT_DIR = path.join(os.tmpdir(), 'uni-stat-调试 [] ()')
    process.env.UNI_PLATFORM = platform
    process.env.UNI_APP_X = appX ? 'true' : 'false'
    if (dom2) process.env.UNI_APP_X_DOM2 = 'true'
    else delete process.env.UNI_APP_X_DOM2
    process.env.UNI_STAT_DEBUG = 'true'
  })

  afterEach(() => {
    for (const key of Object.keys(process.env)) {
      if (!(key in previousEnv)) delete process.env[key]
    }
    Object.assign(process.env, previousEnv)
    jest.restoreAllMocks()
  })

  test.each([
    ['development', undefined, false],
    ['development', false, false],
    ['development', true, true],
    ['production', undefined, true],
    ['production', false, true],
    ['production', true, true],
  ] as const)(
    'NODE_ENV=%s，manifest debug=%s，加载统计=%s',
    (nodeEnv, debug, expected) => {
      process.env.NODE_ENV = nodeEnv
      const {
        getUniStatistics,
        normalizePath,
        parseManifestJsonOnce,
      } = require('@dcloudio/uni-cli-shared')
      const statPlugin = require('../../src/plugin').default
      // 编译器加载时会接管 console，完成加载后再监听真实的日志出口。
      for (const level of ['log', 'info', 'warn', 'error'] as const) {
        jest.spyOn(console, level).mockImplementation(() => {})
      }

      for (const type of ['public', 'private']) {
        const statistics: Record<string, unknown> = {
          enable: true,
          type,
          reportInterval: 30,
        }
        if (debug !== undefined) statistics.debug = debug
        getUniStatistics.mockReturnValue(statistics)
        parseManifestJsonOnce.mockReturnValue({
          appid: '__UNI__DEBUG',
          uniStatistics: statistics,
        })
        const plugin = statPlugin()[0]
        const config = plugin.config(
          {},
          {
            command: nodeEnv === 'development' ? 'serve' : 'build',
            mode: nodeEnv,
          }
        )
        plugin.configResolved({})
        const result = plugin.transform(
          'export const app = {}',
          normalizePath(path.join(process.env.UNI_INPUT_DIR!, 'main.js'))
        )

        expect(JSON.parse(config.define['process.env.UNI_STAT_DEBUG'])).toBe(
          debug === true ? 'true' : 'false'
        )
        expect(
          JSON.parse(
            JSON.parse(config.define['process.env.UNI_STATISTICS_CONFIG'])
          )
        ).toEqual({
          enable: true,
          type,
          debug: debug === true,
          reportInterval: 30,
        })
        expect(JSON.parse(config.define['process.env.UNI_STAT_VAPOR'])).toBe(
          expected && appX ? 'true' : 'false'
        )

        if (expected) {
          const entry =
            type === 'private'
              ? appX
                ? '@dcloudio/uni-cloud-stat-vapor'
                : '@dcloudio/uni-cloud-stat'
              : platform === 'mp-weixin'
              ? '@dcloudio/uni-stat-public-mp-weixin'
              : '@dcloudio/uni-stat-public'
          expect(result?.code).toBe(`export const app = {};import '${entry}';`)
        } else {
          if (appX) {
            expect(result?.code).toContain('uni.report = function () {}')
            const runtime = { report: undefined as undefined | Function }
            vm.runInNewContext(
              transpileModule(result!.code, {
                compilerOptions: { module: ModuleKind.CommonJS },
              }).outputText,
              { uni: runtime, exports: {} }
            )
            expect(typeof runtime.report).toBe('function')
            expect(() => runtime.report!('debug_probe', {})).not.toThrow()
          } else {
            expect(result.code).not.toContain('import ')
            const runtime = { report: undefined as undefined | Function }
            vm.runInNewContext(
              transpileModule(result.code, {
                compilerOptions: { module: ModuleKind.CommonJS },
              }).outputText,
              { uni: runtime, exports: {} }
            )
            expect(typeof runtime.report).toBe('function')
            expect(() => runtime.report!('debug_probe', {})).not.toThrow()
          }
          expect(console.warn).toHaveBeenCalledWith('已开启 uni统计 2.0')
          expect(console.warn).toHaveBeenCalledTimes(1)
          expect(console.log).toHaveBeenCalledTimes(2)
          for (const args of (console.log as jest.Mock).mock.calls) {
            expect(args).toHaveLength(0)
          }
          for (const level of ['info', 'error'] as const) {
            expect(console[level]).not.toHaveBeenCalled()
          }
        }
      }
    }
  )
})
