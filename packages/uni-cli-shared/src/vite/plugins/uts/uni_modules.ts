import type { Plugin } from 'vite'
import fs from 'fs-extra'
import path from 'path'
import { once, parseUrl } from '@dcloudio/uni-shared'
import { dataToEsm } from '@rollup/pluginutils'
import type { ChangeEvent, PluginContext } from 'rollup'
import type {
  CompileResult,
  SyncUniModulesFilePreprocessor,
  UniXCompiler,
} from '@dcloudio/uni-uts-v1'
import {
  genUniExtApiDeclarationFileOnce,
  initUTSKotlinAutoImportsOnce,
  initUTSSwiftAutoImportsOnce,
  isUTSProxy,
  isUniHelpers,
  parseKotlinPackageWithPluginId,
  parseSwiftModuleWithPluginId,
  resolveUTSAppJsEntry,
  resolveUTSAppModule,
  resolveUTSCompiler,
  resolveUTSCompilerVersion,
  tscOutDir,
  uvueOutDir,
} from '../../../uts'
import { parseVueRequest } from '../../utils'
import {
  getNonTreeShakingPlugins,
  getUniExtApiPlugins,
  getUniExtApiProviders,
  parseUTSModuleDeps,
} from '../../../uni_modules'
import {
  type CloudCompileParams,
  checkEncryptUniModules,
  resolveEncryptUniModule,
  resolveUniModuleNativeEntry,
} from '../../../uni_modules.cloud'
import { isUniAppXAndroidNative, isUniAppXJsEngine } from '../../../x'
import { createWorkerTransformer } from '../../../workers'
import { initUts2jsSharedDataOptions } from '../../../dom2'
import {
  camelize,
  capitalize,
  enableSourceMap,
  installDepTips,
  isNormalCompileTarget,
  normalizePath,
} from '../../../utils'
import { parseManifestJsonOnce } from '../../../json'
import { emptyDir } from '../../../fs'
import { initScopedPreContext } from '../../../preprocess/context'
import { isInHBuilderX } from '../../../hbx'
import { appendConsoleExpr, rewriteConsoleExpr } from '../../../logs/console'
import { getWorkers } from '../../../workers'
import { initSourceFileCallback } from '../../../dom2'
import { initUasmTransformerCreator } from '../../../uasm'

/* eslint-disable no-restricted-globals */
const { preprocess } = require('../../../../lib/preprocess')

export function rewriteUniModulesConsoleExpr(
  fileName: string,
  content: string
) {
  // 仅开发模式补充console.log的at信息
  if (process.env.NODE_ENV !== 'development') {
    return content
  }
  if (content.includes('console.')) {
    return rewriteConsoleExpr(
      '__f__',
      '',
      normalizePath(
        path.relative(process.env.UNI_INPUT_DIR, fileName.split('?')[0])
      ),
      content,
      false
    ).code
  }
  return content
}

let ts: typeof import('typescript') | undefined

function getTs() {
  if (!ts) {
    ts = resolveUTSCompiler().getTypeScript()
  }
  return ts!
}

function appendUniModulesConsoleExpr(fileName: string, content: string) {
  // 仅开发模式补充console.log的at信息
  if (process.env.NODE_ENV !== 'development') {
    return content
  }
  if (content.includes('console.')) {
    return appendConsoleExpr(
      normalizePath(
        path.relative(process.env.UNI_INPUT_DIR, fileName.split('?')[0])
      ),
      content,
      ts || getTs()
    )
  }
  return content
}

function createUniModulesSyncFilePreprocessor(
  platform: UniApp.PLATFORM,
  utsPlatform: 'app-android' | 'app-ios' | 'app-harmony',
  isX: boolean
): SyncUniModulesFilePreprocessor {
  const { preVueContext, preUVueContext } = initScopedPreContext(
    platform,
    undefined,
    utsPlatform,
    isX
  )
  const preContext = isX ? preUVueContext : preVueContext
  if (!isX) {
    if (utsPlatform === 'app-android') {
      preContext.APP_ANDROID = true
    }
    if (utsPlatform === 'app-ios') {
      preContext.APP_IOS = true
    }
    if (utsPlatform === 'app-harmony') {
      preContext.APP_HARMONY = true
    }
  }
  function preJs(jsCode: string) {
    return preprocess(jsCode, preContext, { type: 'js' })
  }

  function preHtml(htmlCode: string) {
    return preprocess(htmlCode, preContext, { type: 'html' })
  }

  return async (content, fileName) => {
    const extname = path.extname(fileName)
    if (extname === '.json') {
      return dataToEsm(JSON.parse(preJs(content)), {
        namedExports: true,
        preferConst: true,
      })
    } else if (extname === '.uts' || extname === '.ts') {
      return replaceExtApiPages(
        rewriteUniModulesConsoleExpr(fileName, preJs(content))
      )
    } else if (extname === '.uvue' || extname === '.vue') {
      return rewriteUniModulesConsoleExpr(
        fileName,
        preUTSSDKVueFile(fileName, preJs(preHtml(content)))
      )
    }
    return content
  }
}

function preUTSSDKVueFile(filename: string, content: string) {
  if (
    filename.includes('utssdk') &&
    (filename.includes('app-android') || filename.includes('app-ios'))
  ) {
    const { parse } =
      require('@vue/compiler-sfc') as typeof import('@vue/compiler-sfc')
    const { descriptor } = parse(content, {
      sourceMap: false,
      pad: 'line',
    })
    if (descriptor.script?.content) {
      return (
        descriptor.script.content +
        // 补充 template 内容
        `/*${descriptor.template?.content}*/`
      )
    }
    return content
  }
  return content
}

function replaceExtApiPages(code: string) {
  // 定制实现
  if (process.env.UNI_COMPILE_EXT_API_PAGES) {
    const pages: Record<string, string> = JSON.parse(
      process.env.UNI_COMPILE_EXT_API_PAGES
    )
    Object.keys(pages).forEach((page) => {
      code = code.replaceAll(page, pages[page])
    })
  }
  return code
}

export function createAppAndroidUniModulesSyncFilePreprocessorOnce(
  isX: boolean
) {
  return isX
    ? createUniXAppAndroidUniModulesSyncFilePreprocessorOnce()
    : createUniAppAndroidUniModulesSyncFilePreprocessorOnce()
}

export function createAppIosUniModulesSyncFilePreprocessorOnce(isX: boolean) {
  return isX
    ? createUniXAppIosUniModulesSyncFilePreprocessorOnce()
    : createUniAppIosUniModulesSyncFilePreprocessorOnce()
}

export function createAppHarmonyUniModulesSyncFilePreprocessorOnce(
  isX: boolean
) {
  return isX
    ? createUniXAppHarmonyUniModulesSyncFilePreprocessorOnce()
    : createUniAppHarmonyUniModulesSyncFilePreprocessorOnce()
}

const createUniAppAndroidUniModulesSyncFilePreprocessorOnce = once(() => {
  return createUniModulesSyncFilePreprocessor('app', 'app-android', false)
})

const createUniAppIosUniModulesSyncFilePreprocessorOnce = once(() => {
  return createUniModulesSyncFilePreprocessor('app', 'app-ios', false)
})

const createUniAppHarmonyUniModulesSyncFilePreprocessorOnce = once(() => {
  return createUniModulesSyncFilePreprocessor(
    'app-harmony',
    'app-harmony',
    false
  )
})

const createUniXAppAndroidUniModulesSyncFilePreprocessorOnce = once(() => {
  return createUniModulesSyncFilePreprocessor('app', 'app-android', true)
})

const createUniXAppIosUniModulesSyncFilePreprocessorOnce = once(() => {
  return createUniModulesSyncFilePreprocessor('app', 'app-ios', true)
})

const createUniXAppHarmonyUniModulesSyncFilePreprocessorOnce = once(() => {
  return createUniModulesSyncFilePreprocessor(
    'app-harmony',
    'app-harmony',
    true
  )
})

const utsModuleCaches = new Map<string, () => Promise<void | CompileResult>>()
const compiledUniModules = new Map<string, CompileResult>()
const pendingUTSCompiles = new Set<Promise<void | CompileResult>>()
const activeUTSBuilds = new Set<symbol>()
const failedUTSPluginCompilers = new Set<symbol>()
const failedFallbackUTSPlugins = new Set<string>()

export function resetUTSPluginCompileErrors() {
  activeUTSBuilds.clear()
  failedUTSPluginCompilers.clear()
  failedFallbackUTSPlugins.clear()
}

export function hasUTSPluginCompileErrors() {
  return failedUTSPluginCompilers.size > 0 || failedFallbackUTSPlugins.size > 0
}

export function getCompiledUniModule(pluginId: string) {
  return compiledUniModules.get(pluginId)
}

interface UniUTSPluginOptions {
  x?: boolean
  extApis?: Record<string, [string, string]>
  isSingleThread?: boolean
}

const utsPlugins = new Set<string>()
const utsProviders = new Set<string>()

export function getCurrentCompiledUTSPlugins() {
  return utsPlugins
}
export function getCurrentCompiledUTSProviders() {
  return utsProviders
}

let uniExtApiCompiler = async (providerOnly: boolean = false) => {}
let nonTreeShakingUniModulesCompiler = async () => {}
let utsPluginsCompiler = async (
  plugins: string[],
  pluginContext?: PluginContext
) => {}

// 多个 Vite 插件实例共享队列，递归编译依赖必须在队列外执行，避免互相等待。
let utsCompileQueue = Promise.resolve()
let pendingRootUpdates: Promise<void> | undefined

// TSC 会合并连续的入口更新。允许同批更新并发，但不能与 Rust 读取中间产物或 invalidate 重叠。
function enqueueUTSRootFile(compiler: UniXCompiler, file: string) {
  const result = utsCompileQueue.then(() => compiler.addRootFile(file))
  pendingRootUpdates = Promise.allSettled([pendingRootUpdates, result]).then(
    () => {}
  )
  return result
}

function enqueueUTSCompile<T extends unknown[], R>(
  compile: (...args: T) => Promise<R>,
  ...args: T
): Promise<R> {
  const result = (pendingRootUpdates ?? utsCompileQueue).then(() =>
    compile(...args)
  )
  pendingRootUpdates = undefined
  // 保留当前任务的错误，同时允许后续插件及热更新继续编译。
  utsCompileQueue = result.then(
    () => {},
    () => {}
  )
  return result
}

function emptyCacheDir(platform: 'app-android' | 'app-ios' | 'app-harmony') {
  const uvueOutputDir = uvueOutDir(platform)
  const tscOutputDir = tscOutDir(platform)
  function emptyUVueDir() {
    if (fs.existsSync(uvueOutputDir)) {
      emptyDir(uvueOutputDir)
    }
  }
  emptyUVueDir()
  function emptyTscDir() {
    if (fs.existsSync(tscOutputDir)) {
      emptyDir(tscOutputDir)
    }
  }
  emptyTscDir()
}

const emptyKotlinCacheDirOnce = once(() => {
  emptyCacheDir('app-android')
})

const emptySwiftCacheDirOnce = once(() => {
  emptyCacheDir('app-ios')
})

const emptyHarmonyCacheDirOnce = once(() => {
  emptyCacheDir('app-harmony')
})

const handleCompileResult = (
  result: CompileResult,
  pluginContext?: PluginContext
) => {
  // 字节码模式下原生编译失败会写入空清单，不能覆盖同轮其他插件的成功标记。
  if (
    !result.errMsg ||
    process.env.UNI_APP_UTS_CHANGED_FILES !== '[]' ||
    process.env.UNI_APP_X_DOM2_DYNAMIC !== 'true' ||
    process.env.UNI_PLATFORM !== 'app' ||
    !isNormalCompileTarget()
  ) {
    process.env.UNI_APP_UTS_CHANGED = 'true'
  }
  if (pluginContext) {
    result.deps.forEach((dep) => {
      pluginContext.addWatchFile(dep)
    })
  }
}

// 该插件仅限app-android、app-ios、app-harmony
export function uniUTSAppUniModulesPlugin(
  options: UniUTSPluginOptions = {}
): Plugin {
  const isX = process.env.UNI_APP_X === 'true'
  const inputDir = process.env.UNI_INPUT_DIR
  process.env.UNI_UTS_USING_ROLLUP = 'true'
  const uniModulesDir = normalizePath(path.resolve(inputDir, 'uni_modules'))

  // 非 x 项目，非 HBuilderX
  if (!isX && !isInHBuilderX()) {
    try {
      resolveUTSCompiler(true)
    } catch (e) {
      return {
        name: 'uni:uts-uni_modules-placeholder',
        apply: 'build',
        enforce: 'pre',
        resolveId(id) {
          if (isUTSProxy(id) || isUniHelpers(id)) {
            return id
          }
        },
        load(id) {
          if (isUTSProxy(id)) {
            console.error(
              installDepTips(
                'devDependencies',
                '@dcloudio/uni-uts-v1',
                resolveUTSCompilerVersion()
              )
            )
            process.exit(0)
            return ''
          }
        },
      }
    }
  }

  const {
    createUniXKotlinCompilerOnce,
    createUniXSwiftCompilerOnce,
    createUniXArkTSCompilerOnce,
    resetMissingCompilerPluginTips,
    syncUniModuleFilesByCompiler,
    resolveTscUniModuleIndexFileName,
    resolveTscUniModuleUTSSDKVueFileNames,
  } = resolveUTSCompiler()

  const resolveWorkers = () => getWorkers()

  const uniXKotlinCompiler =
    process.env.UNI_APP_X_TSC === 'true' &&
    (process.env.UNI_UTS_PLATFORM === 'app-android' ||
      process.env.UNI_UTS_PLATFORM === 'app')
      ? createUniXKotlinCompilerOnce({
          resolveWorkers,
          createWorkerTransformer,
          loadUasmTransformer: initUasmTransformerCreator('app-android'),
          sharedData: initUts2jsSharedDataOptions(),
          sourceFileCallback: initSourceFileCallback(),
        })
      : null
  const uniXSwiftCompiler =
    process.env.UNI_APP_X_TSC === 'true' &&
    (process.env.UNI_UTS_PLATFORM === 'app-ios' ||
      process.env.UNI_UTS_PLATFORM === 'app')
      ? createUniXSwiftCompilerOnce({
          resolveWorkers,
          createWorkerTransformer,
          loadUasmTransformer: initUasmTransformerCreator('app-ios'),
          sharedData: initUts2jsSharedDataOptions(),
        })
      : null
  const uniXArkTSCompiler =
    process.env.UNI_APP_X_TSC === 'true' &&
    process.env.UNI_UTS_PLATFORM === 'app-harmony'
      ? createUniXArkTSCompilerOnce({
          resolveWorkers,
          createWorkerTransformer,
          loadUasmTransformer: initUasmTransformerCreator('app-harmony'),
          sharedData: initUts2jsSharedDataOptions(),
        })
      : null

  if (uniXKotlinCompiler) {
    emptyKotlinCacheDirOnce()
    genUniExtApiDeclarationFileOnce(tscOutDir('app-android'))
  }
  if (uniXSwiftCompiler) {
    emptySwiftCacheDirOnce()
    genUniExtApiDeclarationFileOnce(tscOutDir('app-ios'))
  }
  if (uniXArkTSCompiler) {
    emptyHarmonyCacheDirOnce()
    genUniExtApiDeclarationFileOnce(tscOutDir('app-harmony'))
  }

  const changedFiles = new Map<
    string,
    {
      fileName: string
      event: ChangeEvent
    }[]
  >()
  const compilerId = Symbol()

  const compilePlugin = (pluginDir: string, pluginContext?: PluginContext) => {
    // 跟踪完整任务，包含队列外的文件同步和依赖编译。
    const task = doCompilePlugin(pluginDir, pluginContext).then((result) => {
      if (
        result?.errMsg &&
        (process.env.UNI_UTS_PLATFORM === 'app-android' ||
          process.env.UNI_UTS_PLATFORM === 'app-ios') &&
        (process.env.NODE_ENV !== 'development' ||
          !isNormalCompileTarget() ||
          isUniAppXAndroidNative())
      ) {
        handleCompileResult(result, pluginContext)
        // 插件已输出具体诊断。
        throw Object.assign(new Error(result.errMsg), { customPrint: () => {} })
      }
      if (result?.errMsg) {
        result.meta = { ...result.meta, utsPluginCompileFailed: true }
      }
      // 兜底入口没有 Rollup 代理模块，成功产出后清除此前的错误。
      if (result?.meta?.utsPluginCompileFailed) {
        if (!pluginContext)
          failedFallbackUTSPlugins.add(normalizePath(pluginDir))
      } else {
        failedFallbackUTSPlugins.delete(normalizePath(pluginDir))
      }
      return result
    })
    pendingUTSCompiles.add(task)
    const settled = () => {
      pendingUTSCompiles.delete(task)
    }
    task.then(settled, () => {
      // 兜底入口没有代理模块，失败后恢复候选资格。
      if (!pluginContext) utsPlugins.delete(path.basename(pluginDir))
      settled()
    })
    return task
  }

  const doCompilePlugin = async (
    pluginDir: string,
    pluginContext?: PluginContext
  ): Promise<void | CompileResult> => {
    const pluginId = path.basename(pluginDir)

    if (uniXKotlinCompiler) {
      const platform = 'app-android'
      await syncUniModuleFilesByCompiler(
        platform,
        uniXKotlinCompiler,
        pluginDir,
        createAppAndroidUniModulesSyncFilePreprocessorOnce(isX)
      )
    }

    if (uniXSwiftCompiler) {
      const platform = 'app-ios'
      await syncUniModuleFilesByCompiler(
        platform,
        uniXSwiftCompiler,
        pluginDir,
        createAppIosUniModulesSyncFilePreprocessorOnce(isX)
      )
    }

    if (uniXArkTSCompiler) {
      const platform = 'app-harmony'
      await syncUniModuleFilesByCompiler(
        platform,
        uniXArkTSCompiler,
        pluginDir,
        createAppHarmonyUniModulesSyncFilePreprocessorOnce(isX)
      )
    }

    if (!utsPlugins.has(pluginId)) {
      utsPlugins.add(pluginId)
      if (uniXKotlinCompiler) {
        const platform = 'app-android'
        const vueFiles = resolveTscUniModuleUTSSDKVueFileNames(
          platform,
          pluginDir
        )
        for (const vueFile of vueFiles) {
          await enqueueUTSRootFile(uniXKotlinCompiler, vueFile)
        }
        const indexFileName = resolveTscUniModuleIndexFileName(
          platform,
          pluginDir
        )
        if (indexFileName) {
          await enqueueUTSRootFile(uniXKotlinCompiler, indexFileName)
        }
      }
      if (uniXSwiftCompiler) {
        const platform = 'app-ios'
        const vueFiles = resolveTscUniModuleUTSSDKVueFileNames(
          platform,
          pluginDir
        )
        for (const vueFile of vueFiles) {
          await enqueueUTSRootFile(uniXSwiftCompiler, vueFile)
        }
        const indexFileName = resolveTscUniModuleIndexFileName(
          platform,
          pluginDir
        )
        if (indexFileName) {
          await enqueueUTSRootFile(uniXSwiftCompiler, indexFileName)
        }
      }
      if (uniXArkTSCompiler) {
        const platform = 'app-harmony'
        const indexFileName = resolveTscUniModuleIndexFileName(
          platform,
          pluginDir
        )
        if (indexFileName) {
          await enqueueUTSRootFile(uniXArkTSCompiler, indexFileName)
        }
      }
    }

    // 处理uni_modules中的文件变更
    const files = changedFiles.get(pluginId)
    if (files) {
      // 仅限watch模式是会生效
      changedFiles.delete(pluginId)
      if (uniXKotlinCompiler) {
        await enqueueUTSCompile(() => uniXKotlinCompiler.invalidate(files))
      }
      if (uniXSwiftCompiler) {
        await enqueueUTSCompile(() => uniXSwiftCompiler.invalidate(files))
      }
      if (uniXArkTSCompiler) {
        await enqueueUTSCompile(() => uniXArkTSCompiler.invalidate(files))
      }
    }

    const pkgJson = require(path.join(pluginDir, 'package.json'))
    const isExtApi = !!pkgJson.uni_modules?.['uni-ext-api']
    const extApiProvider = resolveExtApiProvider(pkgJson)
    // 如果是 provider 扩展，需要判断 provider 的宿主插件是否在本地，在的话，自动导入该宿主插件包名
    let uniExtApiProviderServicePlugin = ''
    if (extApiProvider?.servicePlugin) {
      if (
        fs.existsSync(
          path.resolve(inputDir, 'uni_modules', extApiProvider.servicePlugin)
        )
      ) {
        uniExtApiProviderServicePlugin = extApiProvider.servicePlugin
      }
    }
    const compiler = resolveUTSCompiler()
    // 处理依赖的 uts 插件
    // TODO 当本地有ext-api时，也应该自动加入deps，不然uts内部使用了该api，也会导致编译失败
    const deps = parseUTSModuleDeps(
      pkgJson.uni_modules?.dependencies || [],
      inputDir
    )
    let hasFailedDependency = false
    // 仅处理非ext-api框架编译的依赖
    if (deps.length && process.env.UNI_COMPILE_TARGET !== 'ext-api') {
      for (const dep of deps) {
        if (dep) {
          const depPluginDir = normalizePath(path.resolve(uniModulesDir, dep))
          // 本次编译流程中已编译过该插件，直接使用缓存
          let compile = utsModuleCaches.get(depPluginDir)
          if (!compile) {
            compile = once(() => compilePlugin(depPluginDir, pluginContext))
            utsModuleCaches.set(depPluginDir, compile)
          }
          const result = await compile()
          if (result) {
            handleCompileResult(result, pluginContext)
            hasFailedDependency ||= !!result.meta?.utsPluginCompileFailed
          }
        }
      }
    }

    if (process.env.UNI_PLATFORM === 'app-harmony') {
      return enqueueUTSCompile(compiler.compileArkTS, pluginDir, {
        isX: !!options.x,
        isExtApi,
        sourceMap: enableSourceMap(),
        rewriteConsoleExpr: appendUniModulesConsoleExpr,
        uni_modules: deps,
        transform: {
          uniExtApiProviderName: extApiProvider?.name,
          uniExtApiProviderService: extApiProvider?.service,
          uniExtApiProviderServicePlugin,
        },
      })
    }

    function filterAutoImports(
      autoImports: Record<string, [string, (string | undefined)?][]>,
      source: string
    ) {
      if (autoImports[source]) {
        // 移除 source
        return Object.keys(autoImports).reduce((imports, key) => {
          if (key !== source) {
            imports[key] = autoImports[key]
          }
          return imports
        }, {})
      }
      return autoImports
    }

    const nativeEntry =
      process.env.UNI_COMPILE_TARGET === 'uni_modules'
        ? resolveUniModuleNativeEntry(pluginDir, process.env.UNI_UTS_PLATFORM)
        : undefined
    const result = await enqueueUTSCompile(compiler.compile, pluginDir, {
      isX: !!options.x,
      isSingleThread: !!options.isSingleThread,
      isPlugin: true,
      module: nativeEntry ? { nativeEntry } : undefined,
      proxyCodeFormat: nativeEntry ? 'cjs' : undefined,
      isExtApi,
      extApis: options.extApis,
      sourceMap: enableSourceMap(),
      uni_modules: deps,
      rewriteConsoleExpr: appendUniModulesConsoleExpr,
      transform: {
        uniExtApiProviderName: extApiProvider?.name,
        uniExtApiProviderService: extApiProvider?.service,
        uniExtApiProviderServicePlugin,
      },
      async kotlinAutoImports() {
        return initUTSKotlinAutoImportsOnce().then((autoImports) => {
          return filterAutoImports(
            autoImports,
            parseKotlinPackageWithPluginId(pluginId, true)
          )
        })
      },
      async swiftAutoImports() {
        return initUTSSwiftAutoImportsOnce().then((autoImports) => {
          return filterAutoImports(
            autoImports,
            parseSwiftModuleWithPluginId(pluginId, true)
          )
        })
      },
      iosPreprocessor: createAppIosUniModulesSyncFilePreprocessorOnce(
        !!options.x
      ),
      androidPreprocessor: createAppAndroidUniModulesSyncFilePreprocessorOnce(
        !!options.x
      ),
      // harmonyPreprocessor: createAppHarmonyUniModulesSyncFilePreprocessorOnce(!!options.x),
    })
    if (result && hasFailedDependency) {
      result.meta = { ...result.meta, utsPluginCompileFailed: true }
    }
    if (nativeEntry && result) {
      compiledUniModules.set(pluginId, result)
    }
    return result
  }

  utsPluginsCompiler = async (plugins, pluginContext) => {
    for (const plugin of plugins) {
      const pluginDir = normalizePath(path.resolve(uniModulesDir, plugin))
      let compile = utsModuleCaches.get(pluginDir)
      if (!compile) {
        compile = once(() => compilePlugin(pluginDir, pluginContext))
        utsModuleCaches.set(pluginDir, compile)
      }
      const result = await compile()
      if (result) {
        handleCompileResult(result, pluginContext)
      }
    }
  }

  uniExtApiCompiler = async (providerOnly: boolean = false) => {
    // 此方法为兜底方法，确保uni_modules中的所有插件都会编译，目前仅用于编译provider
    // 获取 provider 扩展(编译所有uni)
    const plugins = getUniExtApiPlugins().filter(
      (provider) => !utsPlugins.has(provider.plugin)
    )
    const providers = getUniExtApiProviders()
    for (const plugin of plugins) {
      const pluginDir = path.resolve(inputDir, 'uni_modules', plugin.plugin)
      // 如果是 app-js 环境
      if (isUniAppXJsEngine()) {
        if (resolveUTSAppJsEntry(path.resolve(pluginDir, 'utssdk', 'app-js'))) {
          continue
        }
      }
      if (process.env.UNI_UTS_PLATFORM === 'app-harmony') {
        // uniExtApiCompiler本身是为X项目准备的，但是在app-harmony项目中也会调用
        // uni-app-x app-harmony暂不支持其他类型插件
        if (
          !fs.existsSync(
            path.resolve(pluginDir, 'utssdk', 'app-harmony', 'index.uts')
          ) ||
          resolveUTSAppJsEntry(path.resolve(pluginDir, 'utssdk', 'app-js'))
        ) {
          continue
        }
      }
      const isProvider = providers.some((p) => p.plugin === plugin.plugin)
      utsProviders.add(plugin.plugin)
      if ((providerOnly && isProvider) || !providerOnly) {
        await compilePlugin(pluginDir)
      }
      // const result = await compilePlugin(pluginDir)
      // if (result) {
      //   // 时机不对，不能addWatch
      //   // result.deps.forEach((dep) => {
      //   //   this.addWatchFile(dep)
      //   // })
      // }
    }
  }

  nonTreeShakingUniModulesCompiler = async () => {
    const nonTreeShakingUniModules = getNonTreeShakingPlugins().filter(
      (plugin) => !utsPlugins.has(plugin)
    )
    for (const plugin of nonTreeShakingUniModules) {
      const pluginDir = path.resolve(inputDir, 'uni_modules', plugin)
      await compilePlugin(pluginDir)
    }
  }

  const deferBuildCleanup =
    isX &&
    process.env.UNI_UTS_PLATFORM === 'app-harmony' &&
    isNormalCompileTarget()

  const clearCompileTasks = async () => {
    // Rollup 报错后可能仍有编译任务；先等完（含期间新增的依赖），再清理和关闭编译器。
    while (pendingUTSCompiles.size) {
      await Promise.allSettled(pendingUTSCompiles)
    }
    utsModuleCaches.clear()
  }

  const cleanupBuild = async () => {
    await clearCompileTasks()
    changedFiles.clear()
    if (process.env.NODE_ENV !== 'development' || !isNormalCompileTarget()) {
      if (uniXKotlinCompiler) {
        await uniXKotlinCompiler.close()
      }
      if (uniXSwiftCompiler) {
        await uniXSwiftCompiler.close()
      }
      if (uniXArkTSCompiler) {
        await uniXArkTSCompiler.close()
      }
    }
  }

  return {
    name: 'uni:uts-uni_modules',
    apply: 'build',
    enforce: 'pre',
    buildStart() {
      // Vue 和 nvue 共享队列，另一个实例仍在构建时保留已输出的提示。
      activeUTSBuilds.add(compilerId)
      if (activeUTSBuilds.size === 1) resetMissingCompilerPluginTips()
      failedUTSPluginCompilers.delete(compilerId)
      compiledUniModules.clear()
    },
    moduleParsed({ meta }) {
      if (meta.utsPluginCompileFailed) failedUTSPluginCompilers.add(compilerId)
    },
    async configResolved() {
      if (uniXKotlinCompiler) {
        await uniXKotlinCompiler.init()
      }
      if (uniXSwiftCompiler) {
        await uniXSwiftCompiler.init()
      }
      if (uniXArkTSCompiler) {
        await uniXArkTSCompiler.init()
      }
    },
    resolveId(id, importer) {
      if (isUTSProxy(id) || isUniHelpers(id)) {
        return id
      }
      // 加密插件缓存目录的css文件
      if (id.endsWith('.css')) {
        return
      }
      const module = resolveUTSAppModule(
        process.env.UNI_UTS_PLATFORM,
        id,
        importer ? path.dirname(importer) : inputDir,
        options.x !== true
      )
      if (module) {
        // app-js 的脚本入口直接交给对应的 Vite 编译器；仅组件目录等虚拟入口需要 uts-proxy。
        if (
          module.endsWith('.uts') ||
          module.endsWith('.ts') ||
          module.endsWith('.js')
        ) {
          return module
        }
        // prefix the polyfill id with \0 to tell other plugins not to try to load or transform it
        return module + '?uts-proxy'
      }
    },
    load(id) {
      if (isUTSProxy(id)) {
        return ''
      }
    },
    async buildEnd() {
      if (!deferBuildCleanup) {
        await cleanupBuild()
      }
    },
    async closeBundle() {
      if (deferBuildCleanup) {
        await cleanupBuild()
      } else {
        // 收尾时清理 writeBundle 中新增的兜底编译任务。
        await clearCompileTasks()
      }
      activeUTSBuilds.delete(compilerId)
    },
    watchChange(fileName, change) {
      if (uniXKotlinCompiler || uniXSwiftCompiler || uniXArkTSCompiler) {
        fileName = normalizePath(fileName)
        if (fileName.startsWith(uniModulesDir)) {
          // 仅处理uni_modules中的文件
          const plugin = fileName.slice(uniModulesDir.length + 1).split('/')[0]
          if (utsPlugins.has(plugin)) {
            const changeFile = { fileName, event: change.event }
            if (!changedFiles.has(plugin)) {
              changedFiles.set(plugin, [changeFile])
            } else {
              changedFiles.get(plugin)!.push(changeFile)
            }
          }
        }
      }
    },
    async transform(_, id, opts) {
      if (opts && opts.ssr) {
        return
      }
      if (!isUTSProxy(id)) {
        return
      }
      const { filename } = parseVueRequest(id.replace('\0', ''))
      // 当 vue 和 nvue 均引用了相同 uts 插件，解决两套编译器会编译两次 uts 插件的问题
      // 通过缓存，保证同一个 uts 插件只编译一次
      const pluginDir = normalizePath(filename)
      if (utsModuleCaches.get(pluginDir)) {
        return utsModuleCaches.get(pluginDir)!().then((result) => {
          if (result) {
            handleCompileResult(result, this)
            return {
              code: result.code,
              map: null,
              syntheticNamedExports: result.encrypt,
              meta: result.meta,
            }
          }
        })
      }
      const compile = once(() => {
        return compilePlugin(pluginDir, this)
      })
      utsModuleCaches.set(pluginDir, compile)
      const result = await compile()
      if (result) {
        handleCompileResult(result, this)
        return {
          code: result.code,
          map: null,
          syntheticNamedExports: result.encrypt,
          meta: result.meta,
        }
      }
    },
  }
}

export async function buildUTSPlugins(
  plugins: string[],
  pluginContext?: PluginContext
) {
  await utsPluginsCompiler(plugins, pluginContext)
}

export async function buildUniExtApis(providerOnly: boolean = false) {
  await uniExtApiCompiler(providerOnly)
}

export async function buildNonTreeShakingUniModules() {
  await nonTreeShakingUniModulesCompiler()
}

export function resolveExtApiProvider(pkg: Record<string, any>) {
  const provider = pkg.uni_modules?.['uni-ext-api']?.provider as
    | {
        name?: string
        plugin?: string
        service: string
        servicePlugin: string
      }
    | undefined
  if (provider?.service) {
    if (provider.name && !provider.servicePlugin) {
      provider.servicePlugin = 'uni-' + provider.service
    }
    return provider
  }
}

export function uniDecryptUniModulesPlugin(): Plugin {
  const inputDir = process.env.UNI_INPUT_DIR
  const isX = process.env.UNI_APP_X === 'true'
  const isMp = process.env.UNI_UTS_PLATFORM.startsWith('mp-')
  return {
    name: 'uni:uni_modules-d',
    enforce: 'pre',
    async configResolved() {
      if (isX && isNormalCompileTarget()) {
        const manifest = parseManifestJsonOnce(inputDir)
        const env: Record<string, string> = {}
        const options: CloudCompileParams = {
          mode:
            process.env.NODE_ENV !== 'development'
              ? 'production'
              : 'development',
          packType:
            process.env.UNI_APP_PACK_TYPE ||
            (process.env.NODE_ENV !== 'development' ? 'release' : 'debug'),
          compilerVersion: process.env.UNI_COMPILER_VERSION,
          appid: manifest.appid,
          appname: manifest.name,
          platform: process.env.UNI_UTS_PLATFORM,
          'uni-app-x': isX,
          vapor: process.env.UNI_APP_X_DOM2 === 'true',
          env,
        }
        if (options.vapor) {
          options.vaporRenderTarget =
            process.env.UNI_APP_X_VAPOR_RENDER_TARGET || 'bytecode'
        }
        // 鸿蒙平台需要拆分两次云编译
        if (process.env.UNI_UTS_PLATFORM === 'app-harmony') {
          const harmonyEnv = {
            ...env,
            UNI_HARMONY_COMPATIBLE_SDK_VERSION:
              process.env.UNI_HARMONY_COMPATIBLE_SDK_VERSION || '',
          }
          await checkEncryptUniModules(
            inputDir,
            {
              ...options,
              env: {
                ...harmonyEnv,
                UNI_HARMONY_SDK_TYPE: 'utssdk',
              },
            },
            'utssdk'
          )
          await checkEncryptUniModules(
            inputDir,
            {
              ...options,
              env: {
                ...harmonyEnv,
                UNI_HARMONY_SDK_TYPE: 'easycom',
              },
            },
            'easycom'
          )
        } else {
          await checkEncryptUniModules(inputDir, options, 'all')
        }
      }
    },
    resolveId(id) {
      if (isUTSProxy(id) || isUniHelpers(id)) {
        return id
      }
      if (isX && isNormalCompileTarget() && !id.endsWith('.css')) {
        const resolvedId = resolveEncryptUniModule(
          id,
          process.env.UNI_UTS_PLATFORM,
          process.env.UNI_APP_X === 'true'
        )
        if (resolvedId) {
          return resolvedId
        }
      }
    },
    load(id) {
      if (isMp && isUniHelpers(id)) {
        const { path: urlPath, query } = parseUrl(id)
        if (query.component) {
          const componentId = capitalize(camelize(query.component))
          return `import { define${componentId} } from '@/uni_modules/${path.basename(
            urlPath
          )}?uni_helpers'
define${componentId}()
`
        }
      }
    },
  }
}
