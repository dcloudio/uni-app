import fs from 'fs-extra'
import os from 'os'
import path from 'path'
import type { Plugin } from 'vite'
import {
  type PluginContext,
  type RollupCache,
  type TransformPluginContext,
  rollup,
  watch,
} from 'rollup'
import { normalizePath } from '../src/utils'
import { resolveUTSCompiler } from '../src/uts'
import {
  buildNonTreeShakingUniModules,
  buildUTSPlugins,
  buildUniExtApis,
  getCurrentCompiledUTSPlugins,
  hasUTSPluginCompileErrors,
  setUTSPluginErrorHandler,
  uniUTSAppUniModulesPlugin,
} from '../src/vite/plugins/uts/uni_modules'
import * as uniModules from '../src/uni_modules'

jest.mock('../src/uts', () => ({
  ...jest.requireActual('../src/uts'),
  resolveUTSCompiler: jest.fn(),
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

describe.each([
  ['app-android', true],
  ['app-ios', true],
  ['app-harmony', true],
  ['app-android', false],
  ['app-ios', false],
] as const)(
  '%s UTS 插件串行编译（uni-app x=%s）', // 同时覆盖普通 uni-app 与 uni-app x。
  (platform, isX) => {
    const originalEnv = process.env
    const context = {
      addWatchFile: jest.fn(),
    } as unknown as TransformPluginContext
    const compile = jest.fn()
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

    beforeEach(() => {
      inputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uts-queue-'))
      process.env = {
        ...originalEnv,
        NODE_ENV: 'development',
        UNI_APP_X: isX ? 'true' : 'false',
        UNI_APP_X_TSC: 'false',
        UNI_PLATFORM: platform === 'app-harmony' ? 'app-harmony' : 'app',
        UNI_UTS_PLATFORM: platform,
        UNI_INPUT_DIR: inputDir,
        UNI_COMPILE_TARGET: undefined,
      }
      setUTSPluginErrorHandler()
      compile.mockReset().mockImplementation(async (dir: string) => ({
        code: path.basename(dir),
        deps: [],
      }))
      jest.mocked(resolveUTSCompiler).mockReturnValue({
        compile,
        compileArkTS: compile,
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
      setUTSPluginErrorHandler()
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

    test.each([false, true])(
      '错误回调统一处理普通及加密插件失败（加密=%s）',
      async (encrypt) => {
        if (platform === 'app-harmony') return
        const dep = path.join(inputDir, 'native-source')
        compile.mockResolvedValue({
          code: 'export const value = 1',
          deps: [dep],
          errMsg: '插件失败',
          encrypt,
        })
        const onError = jest.fn()
        setUTSPluginErrorHandler(onError)
        await expect(transform('first')).resolves.toMatchObject({
          code: 'export const value = 1',
        })
        expect(onError).toHaveBeenCalledWith(new Error('插件失败'))
        expect(context.addWatchFile).toHaveBeenCalledWith(dep)
        await hook(plugin.buildEnd!).call(context)

        onError.mockImplementation((error) => {
          throw error
        })
        await expect(transform('first')).rejects.toThrow('插件失败')
        await hook(plugin.buildEnd!).call(context)

        setUTSPluginErrorHandler()
        await expect(transform('first')).rejects.toThrow('插件失败')
      }
    )

    test.each([
      ['非摇树插件', '返回失败'],
      ['非摇树插件', '抛出异常'],
      ['非摇树插件', '首次容错'],
      ['provider', '返回失败'],
      ['provider', '抛出异常'],
      ['provider', '首次容错'],
    ])(
      'writeBundle 的%s%s后可重试，成功后不重复编译',
      async (kind, failure) => {
        if (platform === 'app-harmony') return
        const id = `late-${platform}-${isX}-${kind}-${failure}`
        const tolerated = failure === '首次容错'
        const onError = jest.fn()
        if (tolerated) setUTSPluginErrorHandler(onError)
        createPlugin(id)
        const getPlugins =
          kind === 'provider'
            ? jest
                .spyOn(uniModules, 'getUniExtApiPlugins')
                .mockReturnValue([{ plugin: id }])
            : jest
                .spyOn(uniModules, 'getNonTreeShakingPlugins')
                .mockReturnValue([id])
        compile.mockImplementation(async () => {
          if (failure === '抛出异常') throw new Error('native failed')
          return {
            code: 'export default {}',
            deps: [],
            errMsg: 'native failed',
          }
        })
        const entry = path.join(inputDir, 'main.js')
        fs.writeFileSync(entry, 'export const main = 1')
        const buildRound = async (failProject = false) => {
          const bundle = await rollup({
            input: entry,
            plugins: [
              plugin,
              {
                name: 'late-uts-compile',
                async writeBundle() {
                  const compileRemaining =
                    kind === 'provider'
                      ? buildUniExtApis
                      : buildNonTreeShakingUniModules
                  await compileRemaining()
                  // 同一轮多次兜底不能重复编译，容错的失败也一样。
                  await compileRemaining()
                  if (failProject) throw new Error('project failed')
                },
              },
            ],
          })
          try {
            await bundle.write({ dir: path.join(inputDir, 'dist') })
          } finally {
            await bundle.close()
          }
        }
        try {
          for (let attempt = 1; attempt <= 2; attempt++) {
            onError.mockClear()
            await expect(buildRound(tolerated)).rejects.toThrow(
              tolerated ? 'project failed' : 'native failed'
            )
            expect(compile).toHaveBeenCalledTimes(attempt)
            expect(getCurrentCompiledUTSPlugins().has(id)).toBe(tolerated)
            if (tolerated) {
              expect(onError).toHaveBeenCalledTimes(1)
              expect(onError).toHaveBeenCalledWith(new Error('native failed'))
            }
          }
          compile.mockResolvedValue({
            code: 'export default {}',
            deps: [],
            errMsg: '',
          })
          await expect(buildRound()).resolves.toBeUndefined()
          expect(compile).toHaveBeenCalledTimes(3)
          expect(getCurrentCompiledUTSPlugins().has(id)).toBe(true)
          await expect(buildRound()).resolves.toBeUndefined()
          expect(compile).toHaveBeenCalledTimes(3)
        } finally {
          getPlugins.mockRestore()
        }
      }
    )

    test.each([
      [false, 0],
      [true, 0],
      [false, 1],
      [true, 1],
      [false, 2],
      [true, 2],
    ])(
      '失败代理及依赖需要重试，成功后继续复用（项目失败=%s，依赖层数=%s）',
      async (projectFailed, depth) => {
        if (platform === 'app-harmony') return
        createPlugin('parent', ['first'])
        createPlugin('grandparent', ['parent'])
        const imported = ['first', 'parent', 'grandparent'][Number(depth)]
        const entry = path.join(inputDir, 'main.js')
        const proxy = (id: string) =>
          normalizePath(path.join(inputDir, 'uni_modules', id)) + '?uts-proxy'
        fs.writeFileSync(
          entry,
          [
            `import { value as failed } from ${JSON.stringify(
              proxy(imported)
            )}`,
            `import { value as healthy } from ${JSON.stringify(
              proxy('second')
            )}`,
            'export { failed, healthy }',
          ].join('\n')
        )
        let repaired = false
        compile.mockImplementation(async (dir: string) => ({
          code: `export const value = ${repaired ? 2 : 1}`,
          deps: [],
          errMsg:
            path.basename(dir) === 'first' && !repaired ? 'native failed' : '',
        }))
        const onError = jest.fn()
        setUTSPluginErrorHandler(onError)
        let cache: RollupCache | undefined
        const run = async (failProject: boolean) => {
          const bundle = await rollup({
            input: entry,
            cache,
            plugins: [
              plugin,
              {
                name: 'application-output',
                writeBundle() {
                  if (failProject) throw new Error('application failed')
                },
              },
            ],
          })
          // 与 watcher 一致：writeBundle 失败前，模块缓存已经保存。
          cache = bundle.cache
          try {
            return await bundle.write({ dir: path.join(inputDir, 'dist') })
          } finally {
            await bundle.close()
          }
        }
        if (projectFailed) {
          await expect(run(true)).rejects.toThrow('application failed')
        } else {
          await run(false)
          // 首次项目成功后，热更新的原生编译失败必须抛错。
          onError.mockImplementation((error) => {
            throw error
          })
        }
        expect(onError).toHaveBeenCalledTimes(1)
        onError.mockClear()
        fs.appendFileSync(entry, '\nexport const applicationChanged = true')
        if (projectFailed) await run(false)
        else await expect(run(false)).rejects.toThrow('native failed')
        expect(onError).toHaveBeenCalledTimes(1)
        const count = (id: string) =>
          compile.mock.calls.filter(([dir]) => path.basename(dir) === id).length
        expect(count('first')).toBe(2)
        expect(count('second')).toBe(1)

        repaired = true
        onError.mockClear()
        const result = await run(false)
        expect(result.output[0]).toMatchObject({
          code: expect.stringContaining('= 2;'),
        })
        expect(count('first')).toBe(3)
        await run(false)
        expect(count('first')).toBe(3)
        expect(count('second')).toBe(1)
        expect(onError).not.toHaveBeenCalled()
      }
    )

    test.each(['直接引用', '依赖引用', '批量编译'])(
      '共享失败结果的消费实例独立保留错误，且不重复编译或报告（%s）',
      async (consumer) => {
        if (platform === 'app-harmony') return
        const other = uniUTSAppUniModulesPlugin()
        const onError = jest.fn()
        setUTSPluginErrorHandler(onError)
        await hook(plugin.buildStart!).call(context, {} as any)
        await hook(other.buildStart!).call(context, {} as any)
        compile.mockResolvedValueOnce({
          code: 'export default {}',
          deps: [],
          errMsg: 'native failed',
        })
        await transform('first')
        if (consumer === '直接引用') {
          await transform('first', other)
        } else if (consumer === '依赖引用') {
          createPlugin('parent', ['first'])
          // 父插件异常时，消费实例也必须保留已经复用的依赖错误。
          compile.mockRejectedValueOnce(new Error('parent syntax failed'))
          await expect(transform('parent', other)).rejects.toThrow(
            'parent syntax failed'
          )
        } else {
          await buildUTSPlugins(['first'], context)
        }
        const count = () =>
          compile.mock.calls.filter(([dir]) => path.basename(dir) === 'first')
            .length
        expect(count()).toBe(1)
        expect(onError).toHaveBeenCalledTimes(1)
        await hook(plugin.buildEnd!).call(context)
        await hook(other.buildEnd!).call(context)

        // 原编译实例移除引用后重试，另一侧仍持有失败结果。
        await hook(plugin.buildStart!).call(context, {} as any)
        await transform('second')
        await hook(plugin.buildEnd!).call(context)
        expect(hasUTSPluginCompileErrors()).toBe(true)

        // 消费实例修复成功后，才清除最后一份错误状态。
        await hook(other.buildStart!).call(context, {} as any)
        await transform('first', other)
        await hook(other.buildEnd!).call(context)
        expect(hasUTSPluginCompileErrors()).toBe(false)
        expect(count()).toBe(2)
        expect(onError).toHaveBeenCalledTimes(1)
      }
    )

    test.each([false, true])(
      'writeBundle 的依赖任务不跨轮复用，修复后恢复缓存（项目失败=%s）',
      async (projectFailed) => {
        if (platform === 'app-harmony') return
        const parent = `late-parent-${platform}-${isX}-${projectFailed}`
        const dep = `late-dep-${platform}-${isX}-${projectFailed}`
        createPlugin(parent, [dep])
        createPlugin(dep)
        const getPlugins = jest
          .spyOn(uniModules, 'getNonTreeShakingPlugins')
          .mockReturnValue([parent])
        const onError = jest.fn()
        setUTSPluginErrorHandler(onError)
        let repaired = false
        compile.mockImplementation(async (dir: string) => ({
          code: 'export const value = 1',
          deps: [],
          errMsg:
            path.basename(dir) === dep && !repaired ? 'native failed' : '',
        }))
        const entry = path.join(inputDir, 'main.js')
        fs.writeFileSync(entry, 'export const main = 1')
        let cache: RollupCache | undefined
        const run = async (failProject = false) => {
          const bundle = await rollup({
            input: entry,
            cache,
            plugins: [
              plugin,
              {
                name: 'late-plugins',
                async writeBundle() {
                  await buildNonTreeShakingUniModules()
                  if (failProject) throw new Error('project failed')
                },
              },
            ],
          })
          cache = bundle.cache
          try {
            await bundle.write({ dir: path.join(inputDir, 'dist') })
          } finally {
            await bundle.close()
          }
        }
        const count = () =>
          compile.mock.calls.filter(([dir]) => path.basename(dir) === dep)
            .length
        try {
          if (projectFailed)
            await expect(run(true)).rejects.toThrow('project failed')
          else await run()
          expect(onError).toHaveBeenCalledTimes(1)
          if (!projectFailed)
            onError.mockImplementation((error) => {
              throw error
            })
          // 下一轮将原先晚编译的父插件改为直接导入，不能绕过依赖的错误处理。
          const proxy =
            normalizePath(path.join(inputDir, 'uni_modules', parent)) +
            '?uts-proxy'
          fs.writeFileSync(
            entry,
            `import { value } from ${JSON.stringify(proxy)}; export { value }`
          )
          if (projectFailed) await run()
          else await expect(run()).rejects.toThrow('native failed')
          expect(count()).toBe(2)
          expect(onError).toHaveBeenCalledTimes(2)
          repaired = true
          await run()
          expect(count()).toBe(3)
          await run()
          expect(count()).toBe(3)
        } finally {
          getPlugins.mockRestore()
        }
      }
    )

    test('Vue/nvue 独立重试保留另一侧错误，修复后清除汇总', async () => {
      if (platform === 'app-harmony') return
      const other = uniUTSAppUniModulesPlugin()
      setUTSPluginErrorHandler(jest.fn())
      await hook(plugin.buildStart!).call(context, {} as any)
      compile.mockResolvedValueOnce({
        code: 'export default {}',
        deps: [],
        errMsg: 'native failed',
      })
      await transform('first')
      await hook(plugin.buildEnd!).call(context)
      expect(hasUTSPluginCompileErrors()).toBe(true)

      await hook(other.buildStart!).call(context, {} as any)
      compile.mockRejectedValueOnce(new Error('syntax failed'))
      await expect(transform('second', other)).rejects.toThrow('syntax failed')
      await hook(other.buildEnd!).call(context)
      expect(hasUTSPluginCompileErrors()).toBe(true)
      await hook(other.buildStart!).call(context, {} as any)
      await transform('second', other)
      await hook(other.buildEnd!).call(context)
      expect(hasUTSPluginCompileErrors()).toBe(true)

      await hook(plugin.buildStart!).call(context, {} as any)
      await transform('first')
      await hook(plugin.buildEnd!).call(context)
      expect(hasUTSPluginCompileErrors()).toBe(false)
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
