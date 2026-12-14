// 重要：此文件编译后的js，需同步至 vue2 编译器中 uni-cli-shared/lib/uts/uni_modules.js
import path from 'path'
import fs from 'fs-extra'
import type { UTSTargetLanguage } from './uts'
import { isUniAppXJsEngine } from './x'

const utsAppJsEntryNames = ['index.uts', 'index.ts', 'index.js'] as const

/**
 * 解析 app-js 插件入口，保持旧版 UTS 入口优先。
 */
export function resolveUTSAppJsEntry(appJsDir: string) {
  for (const entryName of utsAppJsEntryNames) {
    const entry = path.resolve(appJsDir, entryName)
    if (fs.existsSync(entry)) {
      return entry
    }
  }
}

export type DefineOptions = {
  name?: string
  app?:
    | boolean
    | {
        js?: boolean
        kotlin?: boolean
        swift?: boolean
        arkts?: boolean
        ['x-arkts']?: boolean
      }
  [key: string]: any
}

export type Define =
  | string
  | string[]
  | Record<string, string | DefineOptions>
  | false
export type Defines = {
  [name: string]: Define
}

export interface Exports {
  [name: string]: Define | Defines | false
}

const extApiProviders: {
  plugin: string
  service: string
  name?: string
  servicePlugin?: string
}[] = []

const extApiPlugins = new Set<string>()

export function getNonTreeShakingPlugins() {
  const result: string[] = []
  if (!process.env.UNI_INPUT_DIR || !process.env.UNI_UTS_PLATFORM) {
    return result
  }
  const uniModulesDir = path.resolve(process.env.UNI_INPUT_DIR, 'uni_modules')
  if (!fs.existsSync(uniModulesDir)) {
    return result
  }
  const platform = process.env.UNI_UTS_PLATFORM
  fs.readdirSync(uniModulesDir).forEach((uniModuleDir) => {
    const uniModuleRootDir = path.resolve(uniModulesDir, uniModuleDir)
    const pkgPath = path.resolve(uniModuleRootDir, 'package.json')
    if (!fs.existsSync(pkgPath)) {
      return
    }
    try {
      /**
        "uni_modules": {
        "treeShaking": {
            "app": {
                "android": false,
                "ios": true,
                "harmony": false
            },
            "web": false
        }
      }
       */
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
      if (isPlainObject(pkg.uni_modules)) {
        if (isNonTreeShakingPlugin(platform, pkg.uni_modules)) {
          result.push(uniModuleDir)
        }
      }
    } catch (e) {}
  })
  return result
}

export function isNonTreeShakingPlugin(
  platform: typeof process.env.UNI_UTS_PLATFORM,
  uni_modules: Record<string, any>
) {
  const treeShaking = uni_modules.treeShaking
  // uni_modules.treeShaking 为 false，表示不进行treeShaking
  if (treeShaking === false) {
    return true
  } else if (isPlainObject(treeShaking)) {
    // 如果 treeShaking 为对象，则需要根据平台判断是否进行treeShaking
    // uni_modules.treeShaking.web 为 false，表示不进行treeShaking
    if (treeShaking[platform] === false) {
      return true
    } else {
      const parts = platform.split('-')
      if (parts.length === 2) {
        const [basePlatform, subPlatform] = parts
        // uni_modules.treeShaking.app 为 false，表示不进行treeShaking
        if (treeShaking[basePlatform] === false) {
          return true
          // uni_modules.treeShaking.app.android 为 false，表示不进行treeShaking
        } else if (treeShaking[basePlatform]?.[subPlatform] === false) {
          return true
        }
      }
    }
  }
  return false
}

export function getUniExtApiProviders() {
  return extApiProviders
}

export function getUniExtApiPlugins() {
  return [...extApiPlugins].map((plugin) => {
    return { plugin }
  })
}

/**
 * Android 和 iOS 发行摇树时，判断是否应排除同名内置模块，避免与本地原生插件重复打包。
 * JS 构建在 buildEnd 生成 manifest，早于 writeBundle 的兜底编译，因此按当前平台或公共入口判断。
 */
export function isLocalExtApiModule(id: string) {
  if (!extApiPlugins.has(id)) {
    return false
  }
  const platform = process.env.UNI_UTS_PLATFORM
  const dir = path.resolve(
    process.env.UNI_INPUT_DIR,
    'uni_modules',
    id,
    'utssdk'
  )
  // JS 引擎优先使用 app-js，buildUniExtApis 会跳过原生入口，故保留同名内置模块。
  // 若双入口插件配置了 treeShaking: false 或被其他 UTS 插件显式依赖，
  // 原生入口仍可能参与编译，此处未覆盖这两种重复打包场景。
  if (isUniAppXJsEngine() && resolveUTSAppJsEntry(path.join(dir, 'app-js'))) {
    return false
  }
  return (
    fs.existsSync(path.join(dir, platform, 'index.uts')) ||
    fs.existsSync(path.join(dir, 'index.uts'))
  )
}

export function formatExtApiProviderName(service: string, name: string) {
  if (service === 'oauth') {
    service = 'OAuth'
  }
  return `Uni${capitalize(camelize(service))}${capitalize(
    camelize(name)
  )}ProviderImpl`
}

export function getUniExtApiProviderRegisters() {
  const result: {
    name: string
    plugin: string
    service: string
    class: string
  }[] = []
  extApiProviders.forEach((provider) => {
    if (provider.name && provider.service) {
      result.push({
        name: provider.name,
        plugin: provider.plugin,
        service: provider.service,
        class: `uts.sdk.modules.${camelize(
          provider.plugin
        )}.${formatExtApiProviderName(provider.service, provider.name)}`,
      })
    }
  })
  return result
}

export function parseUniExtApis(
  vite = true,
  platform: typeof process.env.UNI_UTS_PLATFORM,
  language: UTSTargetLanguage = 'javascript'
) {
  if (!process.env.UNI_INPUT_DIR) {
    return {}
  }
  const uniModulesDir = path.resolve(process.env.UNI_INPUT_DIR, 'uni_modules')
  if (!fs.existsSync(uniModulesDir)) {
    return {}
  }

  const injects: Injects = {}
  extApiProviders.length = 0
  extApiPlugins.clear()
  fs.readdirSync(uniModulesDir).forEach((uniModuleDir) => {
    // 必须以 uni- 开头
    if (!uniModuleDir.startsWith('uni-')) {
      return
    }
    const uniModuleRootDir = path.resolve(uniModulesDir, uniModuleDir)
    const pkgPath = path.resolve(uniModuleRootDir, 'package.json')
    if (!fs.existsSync(pkgPath)) {
      return
    }
    try {
      let exports: Exports | undefined
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
      if (pkg && pkg.uni_modules && pkg.uni_modules['uni-ext-api']) {
        exports = pkg.uni_modules['uni-ext-api']
      }
      if (exports) {
        const provider = exports.provider as any
        if (provider && provider.service) {
          provider.plugin = uniModuleDir
          extApiProviders.push(provider)
        }
        extApiPlugins.add(uniModuleDir)
        const curInjects = parseInjects(
          vite,
          platform,
          language,
          `@/uni_modules/${uniModuleDir}`,
          uniModuleRootDir,
          exports
        )
        Object.assign(injects, curInjects)
      }
    } catch (e) {}
  })
  return injects
}

export function parseUniExtApi(
  pluginDir: string,
  pluginId: string,
  vite = true,
  platform: typeof process.env.UNI_UTS_PLATFORM,
  language: UTSTargetLanguage = 'javascript'
) {
  const pkgPath = path.resolve(pluginDir, 'package.json')
  if (!fs.existsSync(pkgPath)) {
    return
  }
  let exports: Exports | undefined
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
  if (pkg && pkg.uni_modules && pkg.uni_modules['uni-ext-api']) {
    exports = pkg.uni_modules['uni-ext-api']
  }
  if (exports) {
    return parseInjects(
      vite,
      platform,
      language,
      `@/uni_modules/${pluginId}`,
      pluginDir,
      exports
    )
  }
}

type Inject = string | string[]
export type Injects = {
  [name: string]:
    | string
    | [string, string]
    | [string, string, DefineOptions['app']]
    | false
}
/**
 *  uni:'getBatteryInfo'
 * import getBatteryInfo from '..'
 *
 * uni:['getBatteryInfo']
 * import { getBatteryInfo } from '..'
 *
 * uni:['openLocation','chooseLocation']
 * import { openLocation, chooseLocation } from '..'
 *
 * uni:{
 *  onUserCaptureScreen: "onCaptureScreen"
 *  offUserCaptureScreen: "offCaptureScreen"
 * }
 *
 * uni.getBatteryInfo = getBatteryInfo
 * @param source
 * @param globalObject
 * @param define
 * @returns
 */
export function parseInjects(
  vite = true,
  platform: typeof process.env.UNI_UTS_PLATFORM,
  language: UTSTargetLanguage,
  source: string,
  uniModuleRootDir: string,
  exports: Exports = {}
) {
  if (platform === 'app-plus') {
    platform = 'app'
  }
  let rootDefines: Defines = {}
  Object.keys(exports).forEach((name) => {
    if (name.startsWith('uni')) {
      rootDefines[name] = exports[name] as Inject
    }
  })
  const injects: Injects = {}
  if (Object.keys(rootDefines).length) {
    const platformIndexFileName = path.resolve(
      uniModuleRootDir,
      'utssdk',
      platform
    )
    const rootIndexFileName = path.resolve(
      uniModuleRootDir,
      'utssdk',
      'index.uts'
    )
    let hasPlatformFile = uniModuleRootDir
      ? fs.existsSync(rootIndexFileName) || fs.existsSync(platformIndexFileName)
      : true
    if (!hasPlatformFile) {
      if (platform === 'app') {
        hasPlatformFile =
          fs.existsSync(
            path.resolve(uniModuleRootDir, 'utssdk', 'app-android')
          ) ||
          fs.existsSync(path.resolve(uniModuleRootDir, 'utssdk', 'app-ios')) ||
          fs.existsSync(path.resolve(uniModuleRootDir, 'utssdk', 'app-harmony'))
      }
    }
    // 其他平台修改source，直接指向目标文件，否则 uts2js 找不到类型信息
    if (
      platform !== 'app' &&
      platform !== 'app-android' &&
      platform !== 'app-ios' &&
      platform !== 'app-harmony'
    ) {
      // uts2js 已经处理了类型信息，无需再处理，否则还要考虑各种文件后缀，比如.ts,.js
      // if (fs.existsSync(platformIndexFileName)) {
      //   source = `${source}/utssdk/${platform}/index.uts`
      // } else if (fs.existsSync(rootIndexFileName)) {
      //   source = `${source}/utssdk/index.uts`
      // }
    } else if (isUniAppXJsEngine()) {
      const appJsEntry = resolveUTSAppJsEntry(
        path.resolve(uniModuleRootDir, 'utssdk', 'app-js')
      )
      if (appJsEntry) {
        source = `${source}/utssdk/app-js/${path.basename(appJsEntry)}`
      }
    } else if (process.env.UNI_UTS_PLATFORM === 'app-harmony') {
      // 出于兼容历史项目考虑，鸿蒙优先使用app-harmony，无app-harmony的情况下再使用app-js
      const appJsEntry = resolveUTSAppJsEntry(
        path.resolve(uniModuleRootDir, 'utssdk', 'app-js')
      )
      if (!fs.existsSync(platformIndexFileName) && appJsEntry) {
        source = `${source}/utssdk/app-js/${path.basename(appJsEntry)}`
      }
    }

    for (const key in rootDefines) {
      Object.assign(
        injects,
        parseInject(
          vite,
          platform,
          language,
          source,
          'uni',
          rootDefines[key],
          hasPlatformFile
        )
      )
    }
  }
  return injects
}

function parseInject(
  vite = true,
  platform: typeof process.env.UNI_UTS_PLATFORM,
  language: UTSTargetLanguage,
  source: string,
  globalObject: string,
  define: Define,
  hasPlatformFile: boolean
) {
  const injects: Injects = {}
  if (define === false) {
  } else if (typeof define === 'string') {
    // {'uni.getBatteryInfo' : '@dcloudio/uni-getbatteryinfo'}
    if (hasPlatformFile) {
      injects[globalObject + '.' + define] = vite ? source : [source, 'default']
    }
  } else if (Array.isArray(define)) {
    // {'uni.getBatteryInfo' : ['@dcloudio/uni-getbatteryinfo','getBatteryInfo]}
    if (hasPlatformFile) {
      define.forEach((d) => {
        injects[globalObject + '.' + d] = [source, d]
      })
    }
  } else {
    const keys = Object.keys(define)
    keys.forEach((d) => {
      if (typeof define[d] === 'string') {
        if (hasPlatformFile) {
          injects[globalObject + '.' + d] = [source, define[d] as string]
        }
      } else {
        const defineOptions = define[d] as DefineOptions
        const p =
          platform === 'app-android' ||
          platform === 'app-ios' ||
          platform === 'app-harmony'
            ? 'app'
            : platform
        if (!(p in defineOptions)) {
          if (hasPlatformFile) {
            injects[globalObject + '.' + d] = [source, defineOptions.name || d]
          }
        } else {
          if (defineOptions[p] !== false) {
            if (p === 'app') {
              const appOptions = defineOptions.app
              if (isPlainObject(appOptions)) {
                // js engine 下且存在 app-js，不检查
                const skipCheck =
                  (isUniAppXJsEngine() ||
                    process.env.UNI_UTS_PLATFORM === 'app-harmony') &&
                  source.includes('app-js')
                if (!skipCheck) {
                  const targetLanguage =
                    language === 'javascript' ? 'js' : language
                  if (targetLanguage && appOptions[targetLanguage] === false) {
                    return
                  }
                }
              }
              injects[globalObject + '.' + d] = [
                source,
                defineOptions.name || d,
                defineOptions.app,
              ]
            } else {
              injects[globalObject + '.' + d] = [
                source,
                defineOptions.name || d,
              ]
            }
          }
        }
      }
    })
  }
  return injects
}

const objectToString = Object.prototype.toString
const toTypeString = (value: unknown): string => objectToString.call(value)

function isPlainObject(val: unknown): val is object {
  return toTypeString(val) === '[object Object]'
}

const cacheStringFunction = <T extends (str: string) => string>(fn: T): T => {
  const cache: Record<string, string> = Object.create(null)
  return ((str: string) => {
    const hit = cache[str]
    return hit || (cache[str] = fn(str))
  }) as T
}

const camelizeRE = /-(\w)/g
/**
 * @private
 */
export const camelize = cacheStringFunction((str: string): string => {
  return str.replace(camelizeRE, (_, c) => (c ? c.toUpperCase() : ''))
})

/**
 * @private
 */
export const capitalize = cacheStringFunction(
  (str: string) => str.charAt(0).toUpperCase() + str.slice(1)
)

/**
 * 解析 UTS 类型的模块依赖列表
 * @param deps
 * @param inputDir
 * @returns
 */
export function parseUTSModuleDeps(deps: string[], inputDir: string): string[] {
  const modulesDir = path.resolve(inputDir, 'uni_modules')
  return deps
    .map((dep) => {
      let depName = ''
      if (dep.includes(':')) {
        const parts = dep.split(':')
        if (
          process.env.UNI_UTS_PLATFORM &&
          process.env.UNI_UTS_PLATFORM === parts[0]
        ) {
          depName = parts[1]
        }
      } else {
        depName = dep
      }
      if (
        depName &&
        fs.existsSync(path.resolve(modulesDir, depName, 'utssdk'))
      ) {
        return depName
      }
      return ''
    })
    .filter(Boolean)
}
