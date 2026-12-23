import vm from 'vm'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { ModuleKind, transpileModule } from 'typescript'
import { parse } from '@babel/parser'
import type { TransformPluginContext } from 'rollup'
import { uniViteInjectPlugin } from '../../../../uni-cli-shared/src/vite/plugins/inject'
import {
  getLocaleAndScreen,
  getSystemInfo,
  __resetCache as resetSystem,
} from '../../../src/public/adapter/system'
import {
  getPackageInfo,
  __resetCache as resetPackage,
} from '../../../src/public/adapter/package'
import {
  migrateLegacyData,
  __resetState as resetMigration,
} from '../../../src/public/domain/migration'
import {
  buildVisitFields,
  commitVisitOnAck,
  loadVisitSnapshot,
  __resetState as resetVisit,
} from '../../../src/public/domain/visit/firstVisit'
import { storage } from '../../../src/public/infra/storage'
import { createMockStorage } from '../helpers/mockStorage'

import {
  getGlobalObject,
  isUsableUniRuntime,
  probeUniRuntime,
  resolveUniRuntime,
} from '../../../src/public/infra/uniRuntime'

/** 在无 `globalThis` 标识符的沙箱中执行脚本，模拟支付宝等旧版小程序。 */
function runWithoutGlobalThis<T>(script: string): T {
  const sandbox: Record<string, unknown> = {
    global: {},
  }
  ;(sandbox.global as Record<string, unknown>).global = sandbox.global
  return vm.runInNewContext(script, sandbox) as T
}

/** 构造带最小可用 API 的 mock uni（各端 runtime 均远多于此）。 */
function createUsableUni(
  patch: Record<string, unknown> = {}
): Record<string, unknown> {
  return {
    getStorageSync: () => '',
    setStorageSync: () => undefined,
    removeStorageSync: () => undefined,
    ...patch,
  }
}

/** 使用真实 H5 注入插件执行运行时源码，模拟全局对象仅暴露部分 API 的发行环境。 */
function runInjectedRuntime(
  globalUni: Record<string, unknown>,
  injectedUni: Record<string, unknown>
): typeof import('../../../src/public/infra/uniRuntime') {
  const filename = resolve(__dirname, '../../../src/public/infra/uniRuntime.ts')
  const source = transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ModuleKind.ESNext },
  }).outputText
  const apiJson = require('../../../../uni-h5-vite/lib/api.json') as string[]
  const plugin = uniViteInjectPlugin('uni:stat-runtime-test', {
    sourceMap: false,
    'uni.': [
      '@dcloudio/uni-h5',
      ((method: string) => apiJson.includes(method)) as unknown as string,
    ],
  })
  const transformed = (plugin.transform as Function).call(
    {
      parse: (code: string) => parse(code, { sourceType: 'module' }).program,
    } as unknown as TransformPluginContext,
    source,
    filename.replace(/\.ts$/, '.js')
  ) as { code: string }
  const code = transpileModule(transformed.code, {
    compilerOptions: { module: ModuleKind.CommonJS },
  }).outputText
  const sandbox = {
    uni: globalUni,
    process: { env: {} },
    exports: {},
    require: (id: string) => {
      if (id === '@dcloudio/uni-h5') return injectedUni
      throw new Error(`测试中未提供模块：${id}`)
    },
  }
  vm.runInNewContext(code, sandbox, { filename })
  return sandbox.exports as ReturnType<typeof runInjectedRuntime>
}

describe('infra/uniRuntime', () => {
  test('支付宝 worker 无全局对象时仍可解析模块级 my', () => {
    const filename = resolve(
      __dirname,
      '../../../src/public/infra/uniRuntime.ts'
    )
    const source = transpileModule(readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ModuleKind.CommonJS },
    }).outputText
    const host = {
      env: { clientName: 'alipay' },
      getAppIdSync: () => 'ali-app',
    }
    const sandbox = {
      globalThis: undefined,
      global: undefined,
      self: undefined,
      window: undefined,
      my: host,
      exports: {},
    }
    vm.runInNewContext(source, sandbox, { filename })
    const runtime =
      sandbox.exports as typeof import('../../../src/public/infra/uniRuntime')
    expect(runtime.getAlipayHost()).toBe(host)
  })

  test('getGlobalObject 在无 globalThis 标识符时不抛错', () => {
    const result = runWithoutGlobalThis<Record<string, unknown>>(`
      (function () {
        function getGlobalObject() {
          if (typeof globalThis !== 'undefined' && globalThis != null) {
            return globalThis
          }
          if (typeof global !== 'undefined' && global != null) {
            return global
          }
          if (typeof self !== 'undefined' && self != null) {
            return self
          }
          try {
            if (typeof window !== 'undefined' && window != null) {
              return window
            }
          } catch (e) {}
          return {}
        }
        return getGlobalObject()
      })()
    `)
    expect(result).toBeTruthy()
    expect(typeof result).toBe('object')
  })

  test('resolveUniRuntime 不抛错', () => {
    expect(() => resolveUniRuntime()).not.toThrow()
  })

  test('getGlobalObject 在当前 Node 环境可返回对象', () => {
    expect(() => getGlobalObject()).not.toThrow()
    expect(typeof getGlobalObject()).toBe('object')
  })

  test('probeUniRuntime 在当前 Node 环境可返回探测结果', () => {
    expect(() => probeUniRuntime()).not.toThrow()
    expect(typeof probeUniRuntime().globalThisAvailable).toBe('boolean')
  })

  test('isUsableUniRuntime：空对象 / null 为 false', () => {
    expect(isUsableUniRuntime(null)).toBe(false)
    expect(isUsableUniRuntime({})).toBe(false)
  })

  test('isUsableUniRuntime：含 getStorageSync 或 onCreateVueApp 等为 true', () => {
    expect(isUsableUniRuntime(createUsableUni())).toBe(true)
    expect(isUsableUniRuntime({ onCreateVueApp: () => undefined })).toBe(true)
    expect(isUsableUniRuntime({ request: () => undefined })).toBe(true)
    expect(isUsableUniRuntime({ onAppShow: () => undefined })).toBe(true)
  })

  test('resolveUniRuntime：H5 发行空桩 global.uni={} 时返回 undefined', () => {
    const prev = (globalThis as unknown as { uni?: unknown }).uni
    try {
      ;(globalThis as unknown as { uni: unknown }).uni = {}
      expect(resolveUniRuntime()).toBeUndefined()
      expect(probeUniRuntime().globalThisUniStub).toBe(true)
      expect(probeUniRuntime().resolved).toBe(false)
    } finally {
      ;(globalThis as unknown as { uni?: unknown }).uni = prev
    }
  })

  test('resolveUniRuntime：global 为完整 uni 时优先 globalThis', () => {
    const prev = (globalThis as unknown as { uni?: unknown }).uni
    const usable = createUsableUni({ marker: 'global' })
    try {
      ;(globalThis as unknown as { uni: unknown }).uni = usable
      expect(resolveUniRuntime()).toBe(usable)
      expect(probeUniRuntime().source).toBe('globalThis')
      expect(probeUniRuntime().globalThisUniStub).toBe(false)
    } finally {
      ;(globalThis as unknown as { uni?: unknown }).uni = prev
    }
  })

  test('resolveUniRuntime：global 空桩时不误用空对象', () => {
    const prev = (globalThis as unknown as { uni?: unknown }).uni
    try {
      ;(globalThis as unknown as { uni: unknown }).uni = {}
      const resolved = resolveUniRuntime()
      expect(resolved).not.toEqual({})
      expect(resolved === undefined || isUsableUniRuntime(resolved)).toBe(true)
    } finally {
      ;(globalThis as unknown as { uni?: unknown }).uni = prev
    }
  })

  test('H5：只有 request 的全局对象不会遮蔽注入的存储 API', () => {
    const globalUni = { request: jest.fn() }
    const injected = createUsableUni()
    const runtime = runInjectedRuntime(globalUni, injected)
    const required = [
      'getStorageSync',
      'setStorageSync',
      'removeStorageSync',
    ] as const

    expect(runtime.resolveUniRuntime(['request'])).toBe(globalUni)
    expect(runtime.probeUniRuntime(required)).toMatchObject({
      source: 'injected',
      globalThisUniStub: true,
      uni: injected,
    })
  })

  test('H5：只有存储读取方法的全局对象不能作为完整存储来源', () => {
    const runtime = runInjectedRuntime(
      { getStorageSync: () => '' },
      createUsableUni()
    )
    expect(
      runtime.probeUniRuntime([
        'getStorageSync',
        'setStorageSync',
        'removeStorageSync',
      ]).source
    ).toBe('injected')
  })

  test('H5：设备 API 可独立取自注入来源，无需全局对象同时暴露存储方法', () => {
    const getDeviceInfo = jest.fn(() => ({ deviceId: 'framework-device-id' }))
    const runtime = runInjectedRuntime(createUsableUni(), { getDeviceInfo })
    expect(runtime.probeUniRuntime(['getDeviceInfo'])).toMatchObject({
      source: 'injected',
      uni: { getDeviceInfo },
    })
    expect(runtime.resolveUniRuntime(['getSystemInfoSync'])).toBeUndefined()
  })

  test('部分全局对象不遮蔽系统、窗口与应用信息的注入 API', () => {
    const runtime = runInjectedRuntime(
      { request: jest.fn() },
      {
        getSystemInfoSync: () => ({ model: 'legacy', language: 'en' }),
        getDeviceInfo: () => ({ deviceModel: 'PC', osName: 'macos' }),
        getAppBaseInfo: () => ({
          appId: 'app-id',
          appName: 'App',
          hostPackageName: 'com.example.app',
          hostLanguage: 'zh_CN',
        }),
        getWindowInfo: () => ({ windowWidth: 1280, windowHeight: 720 }),
      }
    )
    const resolver = jest
      .spyOn(
        require('../../../src/public/infra/uniRuntime') as typeof import('../../../src/public/infra/uniRuntime'),
        'resolveUniRuntime'
      )
      .mockImplementation(runtime.resolveUniRuntime)
    const env = process.env as Record<string, string | undefined>
    const originalPlatform = env.UNI_PLATFORM
    try {
      env.UNI_PLATFORM = 'h5'
      resetSystem()
      resetPackage()
      expect(getSystemInfo()).toMatchObject({ md: 'PC', osP: 'macos' })
      expect(getLocaleAndScreen()).toMatchObject({
        lang: 'zh-CN',
        ww: 1280,
        wh: 720,
      })

      env.UNI_PLATFORM = 'app'
      expect(getPackageInfo()).toMatchObject({
        tdaid: 'app-id',
        pkn: 'com.example.app',
        an: 'App',
      })
    } finally {
      if (originalPlatform === undefined) delete env.UNI_PLATFORM
      else env.UNI_PLATFORM = originalPlatform
      resolver.mockRestore()
      resetSystem()
      resetPackage()
    }
  })

  describe('H5 注入 API 与真实存储、迁移、访问状态调用链', () => {
    const appid = 'runtime-integration'
    const prefix = `UNI_STAT_DATA:${appid}:`
    const env = process.env as Record<string, string | undefined>
    let previousEnv: Record<string, string | undefined>
    let persisted: ReturnType<typeof createMockStorage>
    let resolver: jest.SpyInstance

    beforeEach(() => {
      previousEnv = {
        UNI_APP_ID: env.UNI_APP_ID,
        UNI_PLATFORM: env.UNI_PLATFORM,
        UNI_STAT_VAPOR: env.UNI_STAT_VAPOR,
      }
      env.UNI_APP_ID = appid
      env.UNI_PLATFORM = 'h5'
      delete env.UNI_STAT_VAPOR
      persisted = createMockStorage()
      const runtime = runInjectedRuntime(
        { request: jest.fn() },
        { ...persisted }
      )
      resolver = jest
        .spyOn(
          require('../../../src/public/infra/uniRuntime') as typeof import('../../../src/public/infra/uniRuntime'),
          'resolveUniRuntime'
        )
        .mockImplementation(runtime.resolveUniRuntime)
      storage.__resetCache()
      resetVisit()
      resetMigration()
    })

    afterEach(() => {
      resolver.mockRestore()
      storage.__resetCache()
      resetVisit()
      resetMigration()
      for (const key of Object.keys(previousEnv)) {
        if (previousEnv[key] === undefined) delete env[key]
        else env[key] = previousEnv[key]
      }
    })

    test('新用户六次冷启动：持久化访问记录，只有首次 lvts=0', () => {
      const firstTime = 1_700_000_000
      const visits: ReturnType<typeof buildVisitFields>[] = []
      for (let i = 0; i < 6; i++) {
        // 仅清除内存，持久化数据跨冷启动保留。
        storage.__resetCache()
        resetVisit()
        const now = firstTime + i * 100
        expect(loadVisitSnapshot().degraded).toBe(false)
        const visit = buildVisitFields(now)
        visits.push(visit)
        expect(visit).toEqual({
          fvts: firstTime,
          lvts: i === 0 ? 0 : now - 100,
          tvc: i + 1,
        })
        commitVisitOnAck(now)
        expect(persisted.__inspect()).toMatchObject({
          [`${prefix}visit:fvts`]: firstTime,
          [`${prefix}visit:lvts`]: now,
          [`${prefix}visit:tvc`]: i + 1,
        })
      }
      expect(visits.filter((visit) => visit.lvts === 0)).toHaveLength(1)
    })

    test('升级用户先迁移历史，再冷启动时仍按老用户推进访问次数', () => {
      const legacyKey = `$$STAT__DBDATA:${appid}`
      const legacy = {
        __first__visit__time: 1000,
        __last__visit__time: 2000,
        __total__visit__count: 5,
      }
      persisted.setStorageSync(legacyKey, legacy)

      expect(migrateLegacyData()).toBe(true)
      expect(persisted.__inspect()).toMatchObject({
        [`${prefix}migration:done`]: 1,
        [`${prefix}visit:fvts`]: 1000,
        [`${prefix}visit:lvts`]: 2000,
        [`${prefix}visit:tvc`]: 5,
        [legacyKey]: legacy,
      })
      expect(loadVisitSnapshot()).toEqual({
        fvts: 1000,
        lvts: 2000,
        tvc: 5,
        isNewUser: false,
        degraded: false,
      })
      expect(buildVisitFields(3000)).toEqual({ fvts: 1000, lvts: 2000, tvc: 6 })
      commitVisitOnAck(3000)

      storage.__resetCache()
      resetVisit()
      resetMigration()
      expect(migrateLegacyData()).toBe(false)
      expect(loadVisitSnapshot()).toMatchObject({
        fvts: 1000,
        lvts: 3000,
        tvc: 6,
        isNewUser: false,
        degraded: false,
      })
      expect(buildVisitFields(4000)).toEqual({ fvts: 1000, lvts: 3000, tvc: 7 })
      expect(persisted.__inspect()[legacyKey]).toEqual(legacy)
    })
  })
})
