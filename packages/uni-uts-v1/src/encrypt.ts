import path, { join, relative } from 'path'
import fs from 'fs-extra'
import os from 'os'
import type { APP_PLATFORM } from './manifest/utils'
import {
  createMissingCompilerPluginError,
  normalizePath,
  resolveHBuilderXPluginPath,
  resolveSourceMapPath,
} from './shared'
import {
  compileAndroidDex,
  createStderrListener,
  getUniModulesCacheJars,
  resolveDexFile,
  resolveJarPath,
} from './kotlin'
import {
  addPluginInjectApis,
  addPluginInjectComponents,
  addPluginInjectCustomElements,
  getKotlinCompilerServer,
  requireUniHelpers,
} from './utils'
import { restoreDex } from './manifest'
import { sync } from 'fast-glob'
import { resolveDexCacheFile } from './manifest/dex'
import type { CompileResult } from './index'
import { hbuilderKotlinCompileErrorFormatter } from './stacktrace/kotlin'

// 手动维护，不依赖uni-cli-shared
export type EncryptArtifacts = {
  env: {
    compilerVersion: string
  } & Record<string, any>
  apis: string[]
  components: string[]
  scopedSlots: string[]
  customElements: {
    name: string
    class: string
  }[]
  declaration: string
}

export function isEncrypt(pluginDir: string) {
  return fs.existsSync(path.resolve(pluginDir, 'encrypt'))
}

export function isUTSModules(pluginDir: string) {
  return fs.existsSync(path.resolve(pluginDir, 'utssdk'))
}

function createRollupCommonjsCode(
  _pluginDir: string,
  pluginRelativeDir: string
) {
  // const name = makeLegalIdentifier(pluginRelativeDir)
  return `
export default uni.requireUTSPlugin('${normalizePath(pluginRelativeDir)}')
`
}
function createWebpackCommonjsCode(pluginRelativeDir: string) {
  return `
module.exports = uni.requireUTSPlugin('${normalizePath(pluginRelativeDir)}')
`
}
/**
 * 分为如下场景
 * - 运行
 *  + 使用自定义基座下发的 js 文件，此处拼接上注册代码
 * - 云打包
 *  + 云端直接编译加密插件 + 应用本身
 * - 生成wgt
 *  + 先编译加密插件下发 js 注册代码，此处带上注册代码（注意和运行读取js的方式不同）
 * - 生成本地打包资源
 *  + 不支持使用加密插件
 */
export async function compileEncrypt(
  pluginDir: string,
  isX = false
): Promise<CompileResult> {
  if (isX && !fs.existsSync(path.resolve(pluginDir, 'utssdk'))) {
    return compileEncryptByUniHelpers(pluginDir)
  }

  const inputDir = process.env.UNI_INPUT_DIR
  const outputDir = process.env.UNI_OUTPUT_DIR
  const utsPlatform = process.env.UNI_UTS_PLATFORM as APP_PLATFORM
  const isRollup = !!process.env.UNI_UTS_USING_ROLLUP
  const pluginRelativeDir = relative(inputDir, pluginDir)
  const outputPluginDir = normalizePath(join(outputDir, pluginRelativeDir))
  const isNative =
    isX &&
    utsPlatform === 'app-android' &&
    process.env.UNI_APP_X_DOM2 !== 'true'
  let code = isNative
    ? 'export default {}'
    : isRollup
    ? createRollupCommonjsCode(pluginDir, pluginRelativeDir)
    : createWebpackCommonjsCode(pluginRelativeDir)
  if (
    process.env.NODE_ENV !== 'development' &&
    process.env.UNI_APP_PRODUCTION_TYPE !== 'WGT'
  ) {
    // 复制插件目录
    fs.copySync(pluginDir, join(outputDir, pluginRelativeDir))
    return {
      dir: outputPluginDir,
      errMsg: '',
      code,
      deps: [] as string[],
      encrypt: true,
      inject_apis: [],
      scoped_slots: [],
      custom_elements: {},
      meta: { commonjs: { isCommonJS: true } },
    }
  }
  const cacheDir = process.env.HX_DEPENDENCIES_DIR!
  const pluginId = path.basename(pluginDir)
  let errMsg = ''
  if (!isNative) {
    if (process.env.UNI_APP_PRODUCTION_TYPE === 'WGT') {
      // 读取缓存目录的 js code
      const indexJsPath = resolveProdEncryptedJsCodeCacheFileName(
        process.env.UNI_MODULES_ENCRYPT_CACHE_DIR!,
        pluginId
      )
      if (
        resolveHBuilderXPluginPath('uni_helpers') &&
        fs.existsSync(indexJsPath)
      ) {
        const { DUMB } = requireUniHelpers()
        const tempIndexJsPath = join(
          os.tmpdir(),
          `${pluginId}.${Date.now()}.index.module.js`
        )
        DUMB(pluginId, indexJsPath, tempIndexJsPath)
        code = fs.readFileSync(tempIndexJsPath, 'utf-8') + code
        fs.unlinkSync(tempIndexJsPath)
      } else {
        errMsg = `uts插件[${pluginId}]编译失败`
        console.error(errMsg)
      }
    } else {
      // 读取缓存目录的 js code
      const indexJsPath = resolveJsCodeCacheFilename(
        utsPlatform,
        cacheDir,
        pluginRelativeDir
      )
      if (fs.existsSync(indexJsPath)) {
        code = fs.readFileSync(indexJsPath, 'utf-8') + code
      } else {
        errMsg = `uts插件[${pluginId}]不存在，请重新打包自定义基座`
        console.error(errMsg)
      }
    }
  } else {
    const jarPath = resolveJarCacheFilename(cacheDir, pluginRelativeDir)
    if (!fs.existsSync(jarPath)) {
      errMsg = `uts插件[${pluginId}]不存在，请重新打包自定义基座`
      console.error(errMsg)
    }
  }
  return {
    dir: outputPluginDir,
    errMsg,
    code,
    deps: [] as string[],
    encrypt: true,
    inject_apis: [],
    scoped_slots: [],
    custom_elements: {},
    meta: { commonjs: { isCommonJS: true } },
  }
}

export function resolveJsCodeCacheFilename(
  platform: APP_PLATFORM,
  cacheDir: string,
  pluginRelativeDir: string
) {
  return join(cacheDir, platform, 'uts', pluginRelativeDir, 'index.js')
}

export function resolveProdEncryptedJsCodeCacheFileName(
  encryptCacheDir: string,
  pluginId: string
) {
  return join(encryptCacheDir, 'uni_modules', pluginId, 'index.module.js')
}

function resolveJarCacheFilename(cacheDir: string, pluginRelativeDir: string) {
  return join(cacheDir, 'app-android', 'uts', pluginRelativeDir, 'index.jar')
}

async function compileEncryptByUniHelpers(pluginDir: string) {
  // 目前仅Android会进来
  const cacheDir = process.env.HX_DEPENDENCIES_DIR || ''
  const inputDir = process.env.UNI_INPUT_DIR
  const outputDir = process.env.UNI_OUTPUT_DIR
  const pluginRelativeDir = relative(inputDir, pluginDir)
  const outputPluginDir = normalizePath(join(outputDir, pluginRelativeDir))
  // 读取缓存文件
  const cachePluginDir = path.resolve(
    process.env.UNI_MODULES_ENCRYPT_CACHE_DIR!,
    pluginRelativeDir
  )

  const cacheFile = resolveDexCacheFile(pluginRelativeDir, cacheDir)
  if (process.env.NODE_ENV === 'development' && cacheFile) {
    // 已有缓存
    restoreDex(pluginRelativeDir, cacheDir, outputDir, true)
    const assets = path.resolve(cachePluginDir, 'assets')
    if (fs.existsSync(assets)) {
      fs.copySync(assets, path.resolve(outputDir, pluginRelativeDir, 'assets'))
    }
    return {
      dir: outputPluginDir,
      errMsg: '',
      code: 'export default {}',
      deps: [] as string[],
      encrypt: true,
      inject_apis: [],
      scoped_slots: [],
      custom_elements: {},
    }
  }

  const pkg = require(path.resolve(cachePluginDir, 'package.json'))
  if (process.env.NODE_ENV !== 'development') {
    // 生成wgt，无需复制加密插件目录
    const needCopy = !(process.env.UNI_APP_PRODUCTION_TYPE === 'WGT')
    if (needCopy) {
      // 复制非kt资源
      fs.copySync(cachePluginDir, join(outputDir, pluginRelativeDir), {
        filter(src) {
          return !src.endsWith('app-android')
        },
      })
      // copy kt to src
      fs.copySync(
        path.resolve(cachePluginDir, 'utssdk', 'app-android'),
        join(outputDir, pluginRelativeDir, 'utssdk', 'app-android', 'src'),
        {
          filter(src) {
            if (fs.statSync(src).isDirectory()) return true
            return src.endsWith('.kt')
          },
          overwrite: false,
        }
      )
      // 需要把 kt 文件放到 app-android/src 下
    }
    const artifacts = pkg.uni_modules?.artifacts as EncryptArtifacts | undefined
    const inject_apis = artifacts?.apis || []
    const scoped_slots = artifacts?.scopedSlots || []
    const custom_elements = artifacts?.customElements || {}
    addPluginInjectApis(inject_apis)
    addPluginInjectComponents(artifacts?.components || [])
    addPluginInjectCustomElements(custom_elements)
    return {
      dir: outputPluginDir,
      errMsg: '',
      code: 'export default {}',
      deps: [] as string[],
      encrypt: true,
      inject_apis,
      scoped_slots,
      custom_elements,
    }
  }
  // development
  let compileError = ''
  if (resolveHBuilderXPluginPath('uni_helpers')) {
    const { DUM } = requireUniHelpers()

    const ktFiles: Record<string, string> = sync('**/*.kt', {
      absolute: false,
      cwd: cachePluginDir,
    }).reduce((files, file) => {
      files[path.resolve(cachePluginDir, file)] = path.resolve(
        process.env.UNI_OUTPUT_DIR,
        pluginRelativeDir,
        file
      )
      return files
    }, {})
    const errMsg = await DUM(path.basename(pluginRelativeDir), ktFiles)
    if (errMsg) {
      console.error(errMsg)
      process.exit(0)
    }

    const jarFile = resolveJarPath(
      'app-android',
      cacheDir,
      pluginRelativeDir,
      'index.kt'
    )
    const waiting = { done: undefined }
    const kotlinFiles = Object.values(ktFiles)
    const uniModules =
      require(path.resolve(pluginDir, 'package.json')).uni_modules
        ?.dependencies || []

    const depJars = uniModules.length
      ? getUniModulesCacheJars(cacheDir, uniModules) // 依赖的jar
      : []

    const compilerServer = getKotlinCompilerServer()
    if (!compilerServer) {
      throw createMissingCompilerPluginError()
    }
    const { code, msg } = await compileAndroidDex(
      true,
      compilerServer,
      kotlinFiles,
      jarFile,
      '',
      depJars,
      createStderrListener(outputDir, resolveSourceMapPath(), waiting, (m) => {
        if (m.file) {
          const file = normalizePath(m.file)
          if (file.startsWith(outputPluginDir)) {
            // 过滤部分插件的非错误信息
            if (m.type !== 'error') {
              return ''
            } else {
              // 移除完整路径
              m.file = pluginDir
            }
          }
        }
        return hbuilderKotlinCompileErrorFormatter(m)
      })
    ).catch((error) => {
      if (process.env.UNI_APP_X_DOM2 !== 'true') throw error
      return {
        code: 1,
        msg: error instanceof Error ? error.message : String(error),
      }
    })
    // 等待 stderrListener 执行完毕
    if (waiting.done) {
      await waiting.done
    }
    try {
      kotlinFiles.forEach((file) => {
        fs.removeSync(file)
      })
    } catch (e) {}
    if (!code) {
      const dexFile = resolveDexFile(jarFile)
      if (fs.existsSync(dexFile)) {
        restoreDex(pluginRelativeDir, cacheDir, outputDir, true)
      }
    } else {
      compileError = msg || 'kotlin编译失败'
      console.error(compileError)
    }

    const assets = path.resolve(cachePluginDir, 'assets')
    if (fs.existsSync(assets)) {
      fs.copySync(assets, path.resolve(outputDir, pluginRelativeDir, 'assets'))
    }
  }

  return {
    dir: outputPluginDir,
    errMsg: compileError,
    code: 'export default {}',
    deps: [] as string[],
    encrypt: true,
    inject_apis: [],
    scoped_slots: [],
    custom_elements: {},
  }
}
