import path from 'path'
import fs from 'fs-extra'
import type { UTSBundleOptions } from '@dcloudio/uts'
import { hasOwn, isArray, isObject, isPlainObject } from '@vue/shared'
import {
  addPluginInjectApis,
  getUTSCompiler,
  normalizeUTSResult,
  requireUTSPluginCode,
  resolveBundleInputFileName,
  resolveBundleInputRoot,
  resolveCustomElements,
  resolveUTSSourceMapPath,
} from '../utils'
import type { CompileResult } from '../index'
import { sync } from 'fast-glob'
import { logUTSPluginCompile, parseJson } from '../shared'
import { parseUTSSyntaxError } from '../stacktrace'
import { getArkTSAutoImports, getHarmonyRuntimePackageName } from './utils'
import { compileEncrypt } from './encrypt'
import { isEncrypt } from '../encrypt'

export { getArkTSAutoImports } from './utils'
export { bundleArkTS } from './compiler'
interface ArkTSCompilerOptions {
  isX?: boolean
  isExtApi?: boolean
  isOhpmPackage?: boolean
  sourceMap?: boolean
  uni_modules?: string[]
  rewriteConsoleExpr?: (fileName: string, content: string) => string
  transform?: {
    uniExtApiProviderName?: string
    uniExtApiProviderService?: string
    uniExtApiProviderServicePlugin?: string
  }
}

/**
 * 合并配置项
 * - 深度合并
 * - 数组内基础类型去重合并
 * - arrayKeys 按 [数组字段名, 对象唯一键] 配置，缺少唯一键的对象独立保留
 */
function mergeConfig<T>(
  baseConfig: T,
  overrideConfig?: Partial<T>,
  arrayKeys: [string, string][] = []
): T {
  const keys = new Map(arrayKeys)

  function merge(base: unknown, value: unknown, field?: string): unknown {
    if (isArray(value)) {
      const key = field && keys.get(field)
      const result: unknown[] = []
      const seen = new Set<unknown>()
      const indices = new Map<unknown, number>()
      for (const item of isArray(base) ? base.concat(value) : value) {
        if (!isObject(item)) {
          if (!seen.has(item)) {
            seen.add(item)
            result.push(item)
          }
          continue
        }
        const id =
          key && isPlainObject(item) && hasOwn(item, key)
            ? item[key]
            : undefined
        if (id != null) {
          const index = indices.get(id)
          if (index !== undefined) {
            result[index] = merge(result[index], item)
            continue
          }
          indices.set(id, result.length)
        }
        result.push(merge(undefined, item))
      }
      return result
    }
    if (isPlainObject(value)) {
      const defaults = isPlainObject(base) ? base : {}
      const result = { ...defaults, ...value }
      for (const key of Object.keys(value)) {
        result[key] = merge(defaults[key], value[key], key)
      }
      return result
    }
    return value === undefined ? base : value
  }

  return merge(baseConfig, overrideConfig) as T
}

/**
 * 将config.json内的依赖相对路径转为oh-package.json5的依赖相对路径
 */
function parsePackageDeps(
  deps?: Record<string, string>
): Record<string, string> | undefined {
  if (!deps) {
    return
  }
  const base = '/'
  const result: Record<string, string> = {}
  for (const key in deps) {
    const value = deps[key]
    if (value.startsWith('file:.') || value.startsWith('.')) {
      const configRelativePath = value.replace(/^file:/, '')
      const packageRelativePath = path
        .relative(
          base,
          path.resolve(base, 'utssdk/app-harmony', configRelativePath)
        )
        .replace(/\\/g, '/')
      result[key] = packageRelativePath.startsWith('.')
        ? packageRelativePath
        : './' + packageRelativePath
    } else {
      result[key] = value
    }
  }
  return result
}

export async function compileArkTSExtApi(
  rootDir: string,
  pluginDir: string,
  outputDir: string,
  {
    isExtApi,
    isX,
    isOhpmPackage = false,
    sourceMap,
    uni_modules,
    rewriteConsoleExpr,
  }: ArkTSCompilerOptions
): Promise<CompileResult | void> {
  const isDom2 = process.env.UNI_APP_X_DOM2 === 'true'
  let filename = resolveAppHarmonyIndexFile(pluginDir)
  if (!filename) {
    // 如果有自定义组件，则使用自定义组件生成的index.uts
    const customElements = resolveCustomElements(pluginDir)
    if (Object.keys(customElements).length === 0) {
      return
    }
    filename = path.resolve(pluginDir, 'utssdk/app-harmony/index.uts')
  }
  const runtimePackageName = getHarmonyRuntimePackageName(!!isX, isDom2)

  const { bundle, UTSTarget } = getUTSCompiler()
  const pluginId = path.basename(pluginDir)
  const outputUniModuleDir = outputDir

  let autoImportExternals = getArkTSAutoImports(!!isX, isDom2)

  if (isOhpmPackage) {
    // 只保留uni-app-runtime
    autoImportExternals = {
      [runtimePackageName]: autoImportExternals[runtimePackageName],
    }
  }

  const buildOptions: UTSBundleOptions = {
    hbxVersion: process.env.HX_Version || process.env.UNI_COMPILER_VERSION,
    vapor: process.env.UNI_APP_X_DOM2 === 'true',
    input: {
      root: rootDir,
      filename: resolveBundleInputFileName('app-harmony', filename),
      pluginId,
      paths: {
        '@dcloudio/uni-runtime': runtimePackageName,
      },
      uniModules: uni_modules,
      uniModulesPrefix: process.env.UNI_UTS_MODULE_PREFIX || '',
      parseOptions: {
        tsx: true,
        noEarlyErrors: true,
        allowComplexUnionType: true,
        allowTsLitType: true,
      },
    },
    output: {
      errorFormat: 'json',
      outDir: outputUniModuleDir,
      outFilename: 'utssdk/app-harmony/index.ets',
      package: '',
      imports: [],
      sourceMap: sourceMap
        ? path.resolve(resolveUTSSourceMapPath(), 'uni_modules', pluginId)
        : false,
      isDom2,
      extname: '.ets',
      logFilename: false,
      isPlugin: true,
      transform: {
        autoImportExternals,
        uniExtApiDefaultNamespace: getHarmonyRuntimePackageName(!!isX, isDom2),
      },
      treeshake: {
        noSideEffects: true,
      },
    },
  }
  const configFilePath = path.resolve(
    pluginDir,
    'utssdk/app-harmony/config.json'
  )

  const harmonyPackageName = '@uni_modules/' + pluginId.toLowerCase()
  const harmonyModuleName = harmonyPackageName
    .replace(/@/g, '')
    .replace(/\//g, '__')
    .replace(/-/g, '_')

  // 拷贝所有ets、har文件
  const harmonyRawFiles = sync(
    [
      'utssdk/**/*.ets',
      'utssdk/app-harmony/**/*.{js,har,tgz}',
      'customElements/**/*.{js,ets}',
    ],
    {
      cwd: pluginDir,
    }
  )
  const deps: string[] = [filename]
  for (const harmonyRawFile of harmonyRawFiles) {
    const srcFile = path.resolve(pluginDir, harmonyRawFile)
    const destFile = path.resolve(outputUniModuleDir, harmonyRawFile)
    if (/\.(ets|js)$/.test(harmonyRawFile)) {
      deps.push(srcFile)
      if (rewriteConsoleExpr) {
        const content = fs.readFileSync(srcFile, 'utf8')
        const newContent = rewriteConsoleExpr(srcFile, content)
        fs.outputFileSync(destFile, newContent)
      } else {
        fs.copySync(srcFile, destFile)
      }
    } else {
      fs.copySync(srcFile, destFile)
    }
  }

  // generate oh-package.json5
  let version = '1.0.0'
  const packageJsonPath = path.resolve(pluginDir, 'package.json')
  if (fs.existsSync(packageJsonPath)) {
    const packageJson = fs.readJSONSync(packageJsonPath)
    version = packageJson.version || '1.0.0'
  }
  const ohPackageJson: Record<string, any> = {
    name: harmonyPackageName,
    version,
    description: '',
    main: 'utssdk/app-harmony/index.ets',
    author: '',
    license: '',
    /**
     * 开发者项目下的模块使用项目oh-package.json5内定义的依赖进行相互依赖
     * 内置插件不需要生成uni_modules相对路径依赖，通过内部包进行互相依赖
     * 外置插件不需要生成uni_modules相对路径依赖，仅依赖runtime包内的基础模块
     */
    // dependencies: (uni_modules || []).reduce((acc, dep) => {
    //   acc['@uni_modules/' + dep.toLowerCase()] = '../' + dep
    //   return acc
    // }, {} as Record<string, string>),
  }

  if (isOhpmPackage) {
    ohPackageJson.description = 'uni-app runtime package'
    ohPackageJson.author = 'DCloud'
    ohPackageJson.license = 'Apache-2.0'
  }

  if (fs.existsSync(configFilePath)) {
    const config = fs.readJSONSync(configFilePath)
    ohPackageJson.dependencies = parsePackageDeps(config.dependencies)
    ohPackageJson.dynamicDependencies = parsePackageDeps(
      config.dynamicDependencies
    )
    ohPackageJson.devDependencies = parsePackageDeps(config.devDependencies)
    ohPackageJson.overrides = parsePackageDeps(config.overrides)
  }
  fs.outputJSONSync(
    path.resolve(outputUniModuleDir, 'oh-package.json5'),
    ohPackageJson,
    {
      spaces: 2,
    }
  )

  // copy resources
  const resourcesDir = path.resolve(pluginDir, 'utssdk/app-harmony/resources')
  if (fs.existsSync(resourcesDir)) {
    fs.copySync(
      resourcesDir,
      path.resolve(outputUniModuleDir, 'src/main/resources')
    )
  }

  // 插件的 .json5 配置统一按 JSONC 解析
  function readConfig(fileName: string) {
    const file = path.resolve(pluginDir, 'utssdk/app-harmony', fileName)
    if (fs.existsSync(file)) {
      deps.push(file)
      return parseJson(fs.readFileSync(file, 'utf8'))
    }
  }

  fs.outputJSONSync(
    path.resolve(outputUniModuleDir, 'src/main/module.json5'),
    mergeConfig(
      {
        module: {
          name: harmonyModuleName,
          type: 'har',
          deviceTypes: ['default', 'tablet', '2in1'],
        },
      },
      readConfig('module.json5')
    ),
    { spaces: 2 }
  )

  // build-profile.json5
  const defaultBuildProfile = {
    apiType: 'stageMode',
    buildOption: {},
    buildOptionSet: [],
    targets: [
      {
        name: 'default',
        config: {
          buildOption: {
            arkOptions: {
              runtimeOnly: {
                packages: [runtimePackageName],
              },
            },
          },
        },
      },
    ],
  }
  fs.outputJSONSync(
    path.resolve(outputUniModuleDir, 'build-profile.json5'),
    mergeConfig(defaultBuildProfile, readConfig('build-profile.json5'), [
      ['targets', 'name'],
      ['buildOptionSet', 'name'],
    ]),
    { spaces: 2 }
  )

  // hvigorfile.ts
  fs.outputFileSync(
    path.resolve(outputUniModuleDir, 'hvigorfile.ts'),
    `import { harTasks } from '@ohos/hvigor-ohos-plugin';

export default {
    system: harTasks,  /* Built-in plugin of Hvigor. It cannot be modified. */
    plugins:[]         /* Custom plugin to extend the functionality of Hvigor. */
}`
  )

  logUTSPluginCompile(pluginId, 'start')
  const result = await bundle(UTSTarget.ARKTS, buildOptions)

  if (!result) {
    return
  }
  if (result.error) {
    throw parseUTSSyntaxError(result.error, process.env.UNI_INPUT_DIR)
  }
  normalizeUTSResult('app-harmony', result)
  if (process.env.NODE_ENV === 'development') {
    if (result.deps) {
      deps.push(...result.deps)
    }
  }

  if (result.inject_apis && result.inject_apis.length) {
    addPluginInjectApis(result.inject_apis)
  }

  logUTSPluginCompile(pluginId, 'complete')

  return {
    code: requireUTSPluginCode(pluginId, !!isExtApi),
    errMsg: '',
    deps,
    encrypt: true,
    dir: outputUniModuleDir,
    inject_apis: [],
    scoped_slots: [],
    custom_elements: {},
  }
}

export async function compileArkTS(
  pluginDir: string,
  options: ArkTSCompilerOptions
): Promise<CompileResult | void> {
  // 加密插件
  if (isEncrypt(pluginDir)) {
    return compileEncrypt(pluginDir, options.isX)
  }
  const inputDir = process.env.UNI_INPUT_DIR
  const pluginId = path.basename(pluginDir)
  return compileArkTSExtApi(
    resolveBundleInputRoot('app-harmony', inputDir),
    pluginDir,
    resolveAppHarmonyUniModuleDir(pluginId),
    options
  )
}

function resolveAppHarmonyIndexFile(pluginDir: string) {
  let indexFile = path.resolve(pluginDir, 'utssdk/app-harmony/index.uts')
  if (fs.existsSync(indexFile)) {
    return indexFile
  }
  indexFile = path.resolve(pluginDir, 'utssdk/index.uts')
  if (fs.existsSync(indexFile)) {
    return indexFile
  }
}

export function resolveAppHarmonyUniModulesRootDir() {
  if (process.env.UNI_APP_HARMONY_PROJECT_PATH) {
    return path.resolve(process.env.UNI_APP_HARMONY_PROJECT_PATH, 'uni_modules')
  }
  return path.resolve(process.env.UNI_OUTPUT_DIR, 'uni_modules')
}

export function resolveAppHarmonyUniModuleDir(pluginId: string) {
  return path.resolve(resolveAppHarmonyUniModulesRootDir(), pluginId)
}

export function resolveAppHarmonyUniModulesEntryDir() {
  if (process.env.UNI_APP_HARMONY_PROJECT_PATH) {
    return path.resolve(
      process.env.UNI_APP_HARMONY_PROJECT_PATH,
      'entry/src/main/ets/uni_modules'
    )
  }
  return path.resolve(process.env.UNI_OUTPUT_DIR, 'uni_modules')
}
