import fs from 'fs-extra'
import os from 'os'
import path from 'path'
import type { Plugin } from 'vite'
import { type PluginContext, type TransformPluginContext, watch } from 'rollup'
import { normalizePath } from '../src/utils'
import * as uniModules from '../src/uni_modules'
import { resolveUTSCompiler } from '../src/uts'
import {
  buildNonTreeShakingUniModules,
  getCurrentCompiledUTSPlugins,
  hasUTSPluginCompileErrors,
  resetUTSPluginCompileErrors,
  uniUTSAppUniModulesPlugin,
} from '../src/vite/plugins/uts/uni_modules'

jest.mock('../src/uts', () => ({
  ...jest.requireActual('../src/uts'),
  resolveUTSCompiler: jest.fn(),
  genUniExtApiDeclarationFileOnce: jest.fn(),
}))

function hook<T>(value: T | { handler: T }): T {
  return typeof value === 'object' && value && 'handler' in value
    ? value.handler
    : (value as T)
}

function deferred() {
  let resolve!: () => void
  const promise = new Promise<void>((done) => (resolve = done))
  return { promise, resolve }
}

describe.each(['app-android', 'app-ios', 'app-harmony'] as const)(
  '%s UTS 插件串行编译',
  (platform) => {
    const originalEnv = process.env
    const context = {
      addWatchFile: jest.fn(),
    } as unknown as TransformPluginContext
    const compile = jest.fn()
    const resetMissingCompilerPluginTips = jest.fn()
    let inputDir: string
    let plugin: Plugin

    function transform(id: string, target = plugin) {
      return hook(target.transform!).call(
        context,
        '',
        normalizePath(path.join(inputDir, 'uni_modules', id)) + '?uts-proxy'
      )
    }

    function createPlugin(id: string, dependencies: string[] = []) {
      const dir = path.join(inputDir, 'uni_modules', id)
      fs.outputJSONSync(path.join(dir, 'package.json'), {
        id,
        uni_modules: { dependencies },
      })
      fs.outputFileSync(path.join(dir, 'utssdk', 'index.uts'), '')
    }

    function enableTsc() {
      process.env.UNI_APP_X_TSC = 'true'
      process.env.UNI_APP_X_TSC_DIR = path.join(inputDir, '.tsc')
      process.env.UNI_APP_X_UVUE_DIR = path.join(inputDir, '.uvue')
      const tsc = {
        addRootFile: jest.fn(),
        invalidate: jest.fn(),
        close: jest.fn(),
      }
      const sync = jest.fn()
      Object.assign(resolveUTSCompiler(), {
        createUniXKotlinCompilerOnce: () => tsc,
        createUniXSwiftCompilerOnce: () => tsc,
        createUniXArkTSCompilerOnce: () => tsc,
        syncUniModuleFilesByCompiler: sync,
        resolveTscUniModuleUTSSDKVueFileNames: () => [],
        resolveTscUniModuleIndexFileName: (_platform: string, dir: string) =>
          path.join(dir, 'utssdk', 'index.uts.ts'),
      })
      plugin = uniUTSAppUniModulesPlugin()
      return { tsc, sync }
    }

    beforeEach(() => {
      resetUTSPluginCompileErrors()
      getCurrentCompiledUTSPlugins().clear()
      inputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uts-queue [插件]-'))
      process.env = {
        ...originalEnv,
        NODE_ENV: 'development',
        UNI_APP_X: 'true',
        UNI_APP_X_TSC: 'false',
        UNI_PLATFORM: platform === 'app-harmony' ? 'app-harmony' : 'app',
        UNI_UTS_PLATFORM: platform,
        UNI_INPUT_DIR: inputDir,
        UNI_COMPILE_TARGET: undefined,
      }
      compile.mockReset().mockImplementation(async (dir: string) => ({
        code: path.basename(dir),
        deps: [],
      }))
      jest.mocked(resolveUTSCompiler).mockReturnValue({
        compile,
        compileArkTS: compile,
        resetMissingCompilerPluginTips,
      } as unknown as ReturnType<typeof resolveUTSCompiler>)
      createPlugin('first')
      createPlugin('second')
      plugin = uniUTSAppUniModulesPlugin()
    })

    afterEach(async () => {
      await hook(plugin.buildEnd!).call(context)
      await hook(plugin.closeBundle!).call(context)
      fs.removeSync(inputDir)
      process.env = originalEnv
      jest.clearAllMocks()
    })

    test('跨实例排队，编译未完成时不启动下一个插件', async () => {
      let release!: () => void
      let started!: () => void
      const pending = new Promise<void>((resolve) => (release = resolve))
      const firstStarted = new Promise<void>((resolve) => (started = resolve))
      compile.mockImplementationOnce(async () => {
        started()
        await pending
        return { code: 'first', deps: [] }
      })
      const first = transform('first')
      await firstStarted
      const second = transform('second', uniUTSAppUniModulesPlugin())
      await Promise.resolve()
      expect(compile).toHaveBeenCalledTimes(1)
      release()
      expect(await first).toMatchObject({ code: 'first' })
      expect(await second).toMatchObject({ code: 'second' })
      expect(compile).toHaveBeenCalledTimes(2)
    })

    test.each(['production', 'development'] as const)(
      '%s 原生编译期间允许同步文件，但必须等待编译完成才能更新 TSC',
      async (mode) => {
        process.env.NODE_ENV = mode
        const { tsc, sync } = enableTsc()
        const dir = path.join(inputDir, 'uni_modules', 'second')
        const source = path.join(dir, 'utssdk', 'index.uts')
        if (mode === 'development') {
          await transform('second')
          await hook(plugin.buildEnd!).call(context)
          await hook(plugin.closeBundle!).call(context)
          await hook(plugin.watchChange!).call(context, source, {
            event: 'update',
          })
        }

        const started = deferred()
        const release = deferred()
        compile.mockImplementationOnce(async () => {
          started.resolve()
          await release.promise
          return { code: 'first', deps: [] }
        })
        const first = transform('first')
        await started.promise
        sync.mockClear()
        tsc.addRootFile.mockClear()
        const second = transform('second')
        try {
          await new Promise((resolve) => setImmediate(resolve))
          expect(sync).toHaveBeenCalledTimes(1)
          expect(getCurrentCompiledUTSPlugins().has('second')).toBe(true)
          expect(tsc.addRootFile).not.toHaveBeenCalled()
          expect(tsc.invalidate).not.toHaveBeenCalled()
        } finally {
          release.resolve()
        }
        await Promise.all([first, second])
        if (mode === 'production') {
          expect(tsc.addRootFile).toHaveBeenCalledWith(source + '.ts')
        } else {
          expect(tsc.invalidate).toHaveBeenCalledWith([
            { fileName: normalizePath(source), event: 'update' },
          ])
        }
      }
    )

    test('同批入口可合并更新，原生编译等待全部更新结束，单个失败不阻塞其他插件', async () => {
      const { tsc } = enableTsc()
      const release = deferred()
      tsc.addRootFile.mockImplementationOnce(async () => {
        await release.promise
        throw new Error('入口更新失败')
      })
      const results = Promise.allSettled([
        transform('first'),
        transform('second'),
      ])
      try {
        await new Promise((resolve) => setImmediate(resolve))
        expect(tsc.addRootFile).toHaveBeenCalledTimes(2)
        expect(compile).not.toHaveBeenCalled()
      } finally {
        release.resolve()
      }
      expect(await results).toMatchObject([
        { status: 'rejected', reason: new Error('入口更新失败') },
        { status: 'fulfilled', value: { code: 'second' } },
      ])
    })

    test('开启 TSC 时递归依赖在队列外等待，共享入口只更新一次', async () => {
      const { tsc } = enableTsc()
      createPlugin('parent', ['second', 'first'])
      createPlugin('second', ['first'])
      await Promise.all([transform('parent'), transform('second')])
      expect(compile.mock.calls.map(([dir]) => path.basename(dir))).toEqual([
        'first',
        'second',
        'parent',
      ])
      expect(tsc.addRootFile).toHaveBeenCalledTimes(3)
    })

    test('共享依赖先完成且只编译一次，不阻塞依赖它的插件', async () => {
      createPlugin('parent', ['first'])
      const results = await Promise.all([
        transform('parent'),
        transform('first'),
        transform('second'),
      ])
      expect(results).toMatchObject([
        { code: 'parent' },
        { code: 'first' },
        { code: 'second' },
      ])
      const ids = compile.mock.calls.map(([dir]) => path.basename(dir))
      expect(ids.filter((id) => id === 'first')).toHaveLength(1)
      expect(ids.indexOf('first')).toBeLessThan(ids.indexOf('parent'))
      expect(compile).toHaveBeenCalledTimes(3)
    })

    test.each([true, false])(
      '字节码模式同轮插件失败不能覆盖成功标记（先失败=%s）',
      async (failFirst) => {
        if (platform === 'app-harmony') return
        process.env.UNI_APP_X_DOM2 = 'true'
        process.env.UNI_APP_X_DOM2_DYNAMIC = 'true'
        process.env.UNI_APP_X_UVUE_SCRIPT_ENGINE = 'js'
        process.env.UNI_APP_UTS_CHANGED = ''
        compile.mockImplementation(async (dir: string) => {
          const failed = (path.basename(dir) === 'first') === failFirst
          if (failed) process.env.UNI_APP_UTS_CHANGED_FILES = '[]'
          return { code: '', deps: [], errMsg: failed ? '编译失败' : '' }
        })
        await transform('first')
        expect(process.env.UNI_APP_UTS_CHANGED).toBe(failFirst ? '' : 'true')
        await transform('second')
        expect(process.env.UNI_APP_UTS_CHANGED).toBe('true')
      }
    )

    test('原生插件首编和热更失败都允许构建完成，源码变更才重编', async () => {
      if (platform === 'app-harmony') return
      process.env.UNI_APP_X_DOM2 = 'true'
      process.env.UNI_APP_X_UVUE_SCRIPT_ENGINE = 'js'
      const pluginDir = path.join(inputDir, 'uni_modules', 'first')
      const source = path.join(pluginDir, 'utssdk', 'index.uts')
      const entry = path.join(inputDir, 'main.js')
      const proxy = normalizePath(pluginDir) + '?uts-proxy'
      fs.writeFileSync(entry, 'export { value } from ' + JSON.stringify(proxy))
      compile.mockImplementation(async () => ({
        code: 'export const value = 1',
        deps: [normalizePath(source)],
        errMsg: fs.readFileSync(source, 'utf8').includes('fixed')
          ? ''
          : 'native compile failed',
      }))
      const changes = [entry, source, entry, source]
      const counts: number[] = []
      const errors: boolean[] = []
      let pendingFile: string | undefined
      let timer: ReturnType<typeof setTimeout> | undefined
      let timeout: ReturnType<typeof setTimeout> | undefined
      const watcher = watch({
        input: entry,
        plugins: [plugin],
        output: { dir: path.join(inputDir, 'dist'), format: 'es' },
        watch: { chokidar: { usePolling: true, interval: 10 } },
      })
      watcher.on('change', (id) => {
        if (pendingFile === normalizePath(id)) {
          clearTimeout(timer)
          pendingFile = undefined
        }
      })
      try {
        await new Promise<void>((resolve, reject) => {
          timeout = setTimeout(() => reject(new Error('插件热更超时')), 3000)
          watcher.on('event', async (event) => {
            if (event.code === 'ERROR') {
              await event.result?.close()
              reject(event.error)
            } else if (event.code === 'BUNDLE_END') {
              await event.result.close()
              // 同一文件可能触发多次通知，只有收到预期文件的变更才推进下一轮。
              if (pendingFile) return
              counts.push(compile.mock.calls.length)
              errors.push(hasUTSPluginCompileErrors())
              const file = changes.shift()
              if (file) {
                pendingFile = normalizePath(file)
                const text = changes.length ? '\n' : '\n// fixed'
                const write = () => {
                  fs.appendFileSync(file, text)
                  // 首次写入可能早于监听就绪，未收到通知时再重试。
                  timer = setTimeout(write, 500)
                }
                timer = setTimeout(write, 20)
              } else {
                resolve()
              }
            }
          })
        })
        expect(counts).toEqual([1, 1, 2, 2, 3])
        expect(errors).toEqual([true, true, true, true, false])
        await expect(compile.mock.results[2].value).resolves.toMatchObject({
          errMsg: '',
        })
      } finally {
        clearTimeout(timer)
        clearTimeout(timeout)
        await watcher.close()
      }
    })

    test('WGT 打包会中断缺少原生插件产物的构建', async () => {
      if (platform === 'app-harmony') return
      process.env.NODE_ENV = 'production'
      process.env.UNI_APP_PRODUCTION_TYPE = 'WGT'
      process.env.UNI_APP_X_DOM2 = 'true'
      const fallback = 'wgt-fallback-' + platform
      createPlugin(fallback)
      const getPlugins = jest
        .spyOn(uniModules, 'getNonTreeShakingPlugins')
        .mockReturnValue([fallback])
      const errMsg = '缺少加密插件产物'
      compile.mockResolvedValue({ code: 'export default {}', deps: [], errMsg })
      try {
        await expect(transform('first')).rejects.toThrow(errMsg)
        await expect(buildNonTreeShakingUniModules()).rejects.toThrow(errMsg)
        await expect(buildNonTreeShakingUniModules()).rejects.toThrow(errMsg)
        expect(compile).toHaveBeenCalledTimes(3)
      } finally {
        getPlugins.mockRestore()
      }
    })

    test('交错构建共享缺失提示，输出失败未关闭时重试仍可提示', async () => {
      const second = uniUTSAppUniModulesPlugin()
      Reflect.apply(hook(plugin.buildStart!), context, [])
      Reflect.apply(hook(second.buildStart!), context, [])
      await hook(second.buildEnd!).call(context)
      await hook(second.closeBundle!).call(context)
      await hook(plugin.buildEnd!).call(context)
      expect(resetMissingCompilerPluginTips).toHaveBeenCalledTimes(1)
      Reflect.apply(hook(plugin.buildStart!), context, [])
      expect(resetMissingCompilerPluginTips).toHaveBeenCalledTimes(2)
    })

    test('真实 watcher 失败后先等完依赖和排队任务，再清理并立即重试', async () => {
      createPlugin('parent', ['second'])
      createPlugin('third')
      const entry = path.join(inputDir, 'main.js')
      fs.writeFileSync(
        entry,
        ['first', 'parent', 'third']
          .map(
            (id) =>
              `import ${JSON.stringify(
                normalizePath(path.join(inputDir, 'uni_modules', id)) +
                  '?uts-proxy'
              )}`
          )
          .join('\n') + '\nexport const main = 1'
      )
      const firstStarted = deferred()
      const allRequested = deferred()
      const cleanupStarted = deferred()
      const releaseDependency = deferred()
      const parentStarted = deferred()
      const releaseParent = deferred()
      const completed = deferred()
      const starts: [string, string | undefined][] = []
      const errors: string[] = []
      let requested = 0
      let failed = false
      let rounds = 0
      let closing = false
      let triggerChange: ReturnType<typeof setInterval> | undefined
      let timeout: ReturnType<typeof setTimeout> | undefined
      process.env.HX_IS_CLEAN_CACHE = 'true'
      compile.mockImplementation(async (dir: string) => {
        const id = path.basename(dir)
        starts.push([id, process.env.HX_IS_CLEAN_CACHE])
        if (id === 'first' && !failed) {
          failed = true
          firstStarted.resolve()
          await allRequested.promise
          throw new Error('first failed')
        }
        if (id === 'second') {
          await releaseDependency.promise
        }
        if (id === 'parent') {
          parentStarted.resolve()
          await releaseParent.promise
        }
        return { code: 'export const value = 1', deps: [] }
      })
      const transformHook = hook(plugin.transform!)
      plugin.transform = async function (code, id, options) {
        if (id.endsWith('?uts-proxy')) {
          if (++requested === 3) allRequested.resolve()
          if (!id.endsWith('/first?uts-proxy')) {
            await firstStarted.promise
          }
        }
        return transformHook.call(this, code, id, options)
      }
      const cleanupHook =
        platform === 'app-harmony' ? 'closeBundle' : 'buildEnd'
      const cleanup = hook(plugin[cleanupHook]!)
      plugin[cleanupHook] = async function (this: PluginContext) {
        cleanupStarted.resolve()
        await cleanup.call(this)
      }
      const watcher = watch({
        input: entry,
        plugins: [plugin],
        watch: { chokidar: { usePolling: true, interval: 10 } },
        output: {
          dir: path.join(inputDir, 'dist'),
          format: 'es',
        },
      })
      watcher.on('change', () => clearInterval(triggerChange))
      watcher.on('event', async (event) => {
        if (event.code === 'BUNDLE_START') {
          if (++rounds > 1) {
            clearInterval(triggerChange)
            process.env.HX_IS_CLEAN_CACHE = 'false'
          }
        } else if (event.code === 'ERROR') {
          errors.push(event.error.message)
          if (!closing && errors.length === 1) {
            // 文件监听异步建立，持续修改到首次 change 通知，避免遗漏过早的修改。
            triggerChange = setInterval(() => {
              fs.appendFileSync(entry, '\n// 立即触发下一轮构建')
            }, 20)
          } else {
            completed.resolve()
          }
        } else if (event.code === 'BUNDLE_END') {
          await event.result.close()
          completed.resolve()
        }
      })
      try {
        await cleanupStarted.promise
        await new Promise((resolve) => setImmediate(resolve))
        expect(errors).toEqual([])
        expect(rounds).toBe(1)
        releaseDependency.resolve()
        await parentStarted.promise
        await new Promise((resolve) => setImmediate(resolve))
        // parent 在依赖完成后才入队，收尾也必须等待它，而不是只等之前的队列尾部。
        expect(errors).toEqual([])
        expect(rounds).toBe(1)
        releaseParent.resolve()
        await Promise.race([
          completed.promise,
          new Promise((_, reject) => {
            timeout = setTimeout(
              () => reject(new Error('watcher 重试超时')),
              2000
            )
          }),
        ])
        expect(errors).toEqual(['first failed'])
        expect(rounds).toBe(2)
        expect(resetMissingCompilerPluginTips).toHaveBeenCalledTimes(rounds)
        for (const id of ['first', 'second', 'parent', 'third']) {
          expect(starts.filter(([pluginId]) => pluginId === id)).toEqual([
            [id, 'true'],
            [id, 'false'],
          ])
        }
      } finally {
        closing = true
        clearInterval(triggerChange)
        clearTimeout(timeout)
        releaseDependency.resolve()
        releaseParent.resolve()
        await watcher.close()
      }
    })

    test('错误仍交给调用者，后续任务和下一轮构建继续编译', async () => {
      compile.mockRejectedValueOnce(new Error('compile failed'))
      const results = await Promise.allSettled([
        transform('first'),
        transform('second'),
      ])
      expect(results[0]).toMatchObject({
        status: 'rejected',
        reason: new Error('compile failed'),
      })
      expect(results[1]).toMatchObject({
        status: 'fulfilled',
        value: { code: 'second' },
      })
      await hook(plugin.buildEnd!).call(context)
      await hook(plugin.closeBundle!).call(context)
      expect(await transform('first')).toMatchObject({ code: 'first' })
      expect(compile).toHaveBeenCalledTimes(3)
    })
  }
)
