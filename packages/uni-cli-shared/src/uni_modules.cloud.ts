import path from 'path'
import fs from 'fs-extra'
import { sync } from 'fast-glob'
import { camelize, capitalize, normalizePath, requireUniHelpers } from './utils'
import { genUTSComponentPublicInstanceIdent } from './easycom'
import { M } from './messages'
import { EXTNAME_VUE_RE } from './constants'
import { encodeBase64Url } from './url'
import { isUniAppXAndroidNative } from './x'
import { resolveHBuilderXPluginPath } from './hbx/pluginPaths'

function genEncryptEasyComModuleIndex(
  pluginId: string,
  platform: typeof process.env.UNI_UTS_PLATFORM,
  components: Record<string, '.vue' | '.uvue'>
) {
  const isMp = platform.startsWith('mp-')
  const imports: string[] = []
  const code: string[] = []
  const ids: string[] = []
  Object.keys(components).forEach((component) => {
    const id = capitalize(camelize(component))
    if (!isMp) {
      ids.push(id)
    }
    let instance = ''
    if (isUniAppXAndroidNative(platform)) {
      instance = genUTSComponentPublicInstanceIdent(component)
      // 类型
      ids.push(instance)
    }
    if (isMp) {
      const filename = `uni_modules/${pluginId}/components/${component}/${component}${components[component]}`
      // 为了触发json、wxss的生成
      imports.push(`import ${id} from '${virtualComponentPath(filename)}'`)
      code.push(`function defineComponent${id}(){
  ${process.env.UNI_MP_GLOBAL || 'uni'}.createComponent(${id})
}`)
      ids.push(`defineComponent${id}`)
    } else {
      imports.push(
        `import ${id}${
          instance ? `, { ${instance} }` : ''
        } from './components/${component}/${component}${components[component]}'`
      )
    }
  })

  return `
${imports.join('\n')}
${code.join('\n')}
export { 
  ${ids.join(',\n  ')} 
}
  `
}

// easyCom
export function genEncryptEasyComModuleCode(
  pluginId: string,
  platform: typeof process.env.UNI_UTS_PLATFORM,
  components: Record<string, '.vue' | '.uvue'>
) {
  // easyCom
  if (components && Object.keys(components).length) {
    return genEncryptEasyComModuleIndex(pluginId, platform, components)
  }
  return ''
}

export function genEncryptUTSModuleCode(
  module: string,
  inputDir: string,
  platform: typeof process.env.UNI_UTS_PLATFORM
) {
  const utssdkDir = path.resolve(inputDir, 'uni_modules', module, 'utssdk')
  let indexUTSFile = ''
  const platformIndexUTSFile = path.resolve(utssdkDir, platform, 'index.uts')
  if (fs.existsSync(platformIndexUTSFile)) {
    indexUTSFile = `./utssdk/${platform}/index.uts`
  } else {
    const rootIndexUTSFile = path.resolve(utssdkDir, 'index.uts')
    if (fs.existsSync(rootIndexUTSFile)) {
      indexUTSFile = `./utssdk/index.uts`
    }
  }
  if (indexUTSFile) {
    return `export * from '${indexUTSFile}'`
  }
  return ''
}

export function isUtsSdkModule(
  module: string,
  inputDir: string,
  platform: typeof process.env.UNI_UTS_PLATFORM
) {
  return !!resolveUniModuleNativeEntry(
    path.resolve(inputDir, 'uni_modules', module),
    platform
  )
}

export function resolveUniModuleNativeEntry(
  pluginDir: string,
  platform: typeof process.env.UNI_UTS_PLATFORM
) {
  const utssdkDir = path.resolve(pluginDir, 'utssdk')
  return [
    path.resolve(utssdkDir, platform, 'index.uts'),
    path.resolve(utssdkDir, 'index.uts'),
  ].find((filename) => fs.existsSync(filename))
}

export interface UniModuleEntry {
  kind: 'utssdk' | 'easycom'
  nativeEntry: string
  jsEntry: string
}

// 目前该函数仅在云端使用，云端编译时，提交上来的uni_modules是过滤好的
export function parseUniModules(
  inputDir: string,
  platform: typeof process.env.UNI_UTS_PLATFORM
) {
  const modulesDir = path.resolve(inputDir, 'uni_modules')
  const uniModules: Record<string, UniModuleEntry> = {}
  if (fs.existsSync(modulesDir)) {
    fs.readdirSync(modulesDir).forEach((pluginId) => {
      if (!fs.existsSync(path.resolve(modulesDir, pluginId, 'package.json'))) {
        return
      }
      const pluginDir = path.resolve(modulesDir, pluginId)
      const nativeEntry = resolveUniModuleNativeEntry(pluginDir, platform)
      if (nativeEntry) {
        // uts插件
        uniModules[pluginId] = {
          kind: 'utssdk',
          nativeEntry,
          jsEntry:
            (platform === 'app-android' || platform === 'app-ios') &&
            !isUniAppXAndroidNative(platform)
              ? `import '@/uni_modules/${pluginId}?uts-proxy'`
              : genEncryptUTSModuleCode(pluginId, inputDir, platform),
        }
      } else {
        const codes: string[] = []
        // 前端组件插件
        if (hasIndexFile(path.resolve(inputDir, 'uni_modules', pluginId))) {
          codes.push(`export * from './index'`)
        }
        // 解析加密的 easyCom 插件列表
        const components = parseEasyComComponents(pluginId, inputDir, false)
        if (Object.keys(components).length) {
          codes.push(
            genEncryptEasyComModuleCode(pluginId, platform, components)
          )
        }
        if (codes.length) {
          uniModules[pluginId] = {
            kind: 'easycom',
            nativeEntry: path.resolve(pluginDir, 'index.module.uts'),
            jsEntry: codes.join(`\n`),
          }
        }
      }
    })
  }
  return uniModules
}

const indexFiles = ['index.uts', 'index.ts', 'index.js']
function hasIndexFile(uniModuleDir: string) {
  return fs.readdirSync(uniModuleDir).some((file) => indexFiles.includes(file))
}

/**
 * 解析 easyCom 组件列表
 * @param pluginId
 * @param inputDir
 * @returns
 */
export function parseEasyComComponents(
  pluginId: string,
  inputDir: string,
  detectBinary = true
) {
  const componentsDir = path.resolve(
    inputDir,
    'uni_modules',
    pluginId,
    'components'
  )
  const components: Record<string, '.vue' | '.uvue'> = {}
  if (fs.existsSync(componentsDir)) {
    fs.readdirSync(componentsDir).forEach((componentDir) => {
      const componentFile = path.resolve(
        componentsDir,
        componentDir,
        componentDir
      )
      const extname = ['.vue', '.uvue'].find((extname) => {
        const filename = componentFile + extname
        // 探测 filename 是否是二进制文件
        if (fs.existsSync(filename)) {
          if (detectBinary) {
            // 延迟require，这个是新增的依赖，无法及时同步到内部测试版本HBuilderX中，导致报错，所以延迟require吧
            if (require('isbinaryfile').isBinaryFileSync(filename)) {
              return true
            }
          } else {
            return true
          }
        }
      })
      if (extname) {
        components[componentDir] = extname as '.vue' | '.uvue'
      }
    })
  }
  return components
}

const uniModulesEncryptTypes: Map<string, 'utssdk' | 'easycom' | ''> = new Map()

/**
 * 查找所有需要云编译的加密插件 uni_modules
 * 支持云编译的插件类型
 * 1. 前端加密组件components
 * 2. 非 app-android/app-ios 平台的 utssdk 插件(app-android/app-ios 平台需要自定义基座，不支持云编译)
 * 目前 utssdk 插件 和 前端加密组件是互斥的
 * @param platform
 * @param inputDir
 * @param cacheDir
 * @returns
 */
export function findCloudEncryptUniModules(
  platform: typeof process.env.UNI_UTS_PLATFORM,
  inputDir: string,
  cacheDir: string = '',
  sdkType: CloudCompileSdkType = 'all'
) {
  uniModulesEncryptTypes.clear()
  const uniModules: Record<string, EncryptPackageJson | undefined> = {}
  const modulesDir = path.resolve(inputDir, 'uni_modules')
  if (fs.existsSync(modulesDir)) {
    fs.readdirSync(modulesDir).forEach((pluginId) => {
      const uniModuleRootDir = path.resolve(modulesDir, pluginId)
      if (!fs.existsSync(path.resolve(uniModuleRootDir, 'encrypt'))) {
        return
      }
      const utssdkDir = path.resolve(uniModuleRootDir, 'utssdk')
      let type: 'utssdk' | 'easycom' | '' = ''
      if (fs.existsSync(utssdkDir)) {
        // 产出wgt时，utssdk类型也需要云端编译，需要生成对应的registerUTSPlugin代码
        // 运行时 app-android 和 app-ios 不能云编译 utssdk 插件，而是需要自定义基座编译下发内容
        if (
          process.env.UNI_APP_PRODUCTION_TYPE !== 'WGT' &&
          (platform === 'app-android' || platform === 'app-ios')
        ) {
          return
        }
        // 其他平台必须有平台index.uts或根目录index.uts
        const hasIndexUTSFile =
          fs.existsSync(path.resolve(utssdkDir, platform, 'index.uts')) ||
          fs.existsSync(path.resolve(utssdkDir, 'index.uts'))
        if (!hasIndexUTSFile) {
          return
        }
        type = 'utssdk'
      } else {
        // 前端加密组件components
        const componentsDir = path.resolve(uniModuleRootDir, 'components')
        if (!fs.existsSync(componentsDir)) {
          return
        }
        type = 'easycom'
      }
      if (sdkType === 'utssdk' && type === 'easycom') {
        return
      }
      if (sdkType === 'easycom' && type === 'utssdk') {
        return
      }
      const pkg = require(path.resolve(uniModuleRootDir, 'package.json'))
      uniModules[pluginId] = findEncryptUniModuleCache(pluginId, cacheDir, {
        version: pkg.version,
        env: initCheckEnv(type === 'easycom' && platform.startsWith('mp-')),
      })
      uniModulesEncryptTypes.set(pluginId, type)
    })
  }
  return uniModules
}

export function findUploadEncryptUniModulesFiles(
  uniModules: Record<string, EncryptPackageJson | undefined>,
  platform: typeof process.env.UNI_UTS_PLATFORM,
  inputDir: string
): Record<string, string[]> {
  const modules: Record<string, string[]> = {}
  Object.keys(uniModules).forEach((uniModuleId) => {
    if (!uniModules[uniModuleId]) {
      modules[uniModuleId] = findUniModuleFiles(platform, uniModuleId, inputDir)
    }
  })
  return modules
}

export function packUploadEncryptUniModules(
  uniModules: Record<string, EncryptPackageJson | undefined>,
  platform: typeof process.env.UNI_UTS_PLATFORM,
  inputDir: string,
  cacheDir: string
) {
  const modules = findUploadEncryptUniModulesFiles(
    uniModules,
    platform,
    inputDir
  )
  const uploadModuleIds = Object.keys(modules)
  if (uploadModuleIds.length) {
    // 延迟 require，避免 vue2 编译器需要安装此依赖，目前该方法仅在 vite 编译器中使用
    const AdmZip = require('adm-zip')
    const zip = new AdmZip()
    uploadModuleIds.forEach((moduleId) => {
      modules[moduleId].forEach((file) => {
        zip.addLocalFile(file, path.dirname(path.relative(inputDir, file)))
      })
    })
    const zipFile = path.resolve(cacheDir, 'cloud-compile-plugins.zip')
    zip.writeZip(zipFile)
    return {
      zipFile,
      modules: uploadModuleIds,
    }
  }
  return {
    zipFile: '',
    modules: [],
  }
}

function isEnvExpired(
  value: Record<string, unknown>,
  other: Record<string, unknown>
) {
  const valueKeys = Object.keys(value)
  const otherKeys = Object.keys(other)
  if (valueKeys.length !== otherKeys.length) {
    return true
  }
  if (valueKeys.find((name) => value[name] !== other[name])) {
    return true
  }
  return false
}

export interface EncryptPackageJson {
  id: string
  version: string
  uni_modules: {
    dependencies: string[]
    artifacts: {
      env: {
        vapor: boolean
        compilerVersion: string
      } & Record<string, any>
      apis: string[]
      components: string[]
      scopedSlots: string[]
      customElements: { name: string; class: string }[]
      declaration: string
    }
  }
}

function findEncryptUniModuleCache(
  uniModuleId: string,
  cacheDir: string,
  options: {
    version: string
    env: Record<string, unknown>
  }
): EncryptPackageJson | undefined {
  if (!cacheDir) {
    return
  }
  const uniModuleCacheDir = path.resolve(cacheDir, 'uni_modules', uniModuleId)
  if (fs.existsSync(uniModuleCacheDir)) {
    // 云编译会在同一进程内替换缓存，重新校验时必须读取最新的清单。
    const pkg: EncryptPackageJson = fs.readJsonSync(
      path.resolve(uniModuleCacheDir, 'package.json')
    )
    // 插件版本以及各种环境一致
    if (
      pkg.version === options.version &&
      (options.env.compilerVersion === '4.17-test' ||
        !isEnvExpired(pkg.uni_modules?.artifacts?.env || {}, options.env))
    ) {
      const declaration = path.resolve(
        uniModuleCacheDir,
        'utssdk/app-android/index.d.uts'
      )
      pkg.uni_modules.artifacts.declaration = fs.existsSync(declaration)
        ? declaration
        : ''
      return pkg
    }
    console.log(`插件${uniModuleId} 缓存已过期，需要重新云编译。`)
    // 已过期的插件，删除缓存
    fs.rmSync(uniModuleCacheDir, { recursive: true })
  }
}

const KNOWN_ASSET_TYPES = [
  // images
  'png',
  'jpe?g',
  'gif',
  'svg',
  'ico',
  'webp',
  'avif',

  // media
  'mp4',
  'webm',
  'ogg',
  'mp3',
  'wav',
  'flac',
  'aac',

  // fonts
  'woff2?',
  'eot',
  'ttf',
  'otf',

  // other
  'pdf',
  'txt',
]

function findUniModuleFiles(
  platform: typeof process.env.UNI_UTS_PLATFORM,
  id: string,
  inputDir: string
) {
  const useUniAppXAndroidNative = isUniAppXAndroidNative(platform)
  return sync(`uni_modules/${id}/**/*`, {
    cwd: inputDir,
    absolute: true,
    ignore: [
      '**/*.md',
      ...(useUniAppXAndroidNative // 仅旧版 Android x 需要扫描 assets
        ? []
        : [`**/*.{${KNOWN_ASSET_TYPES.join(',')}}`]),
    ],
  })
}

export function initCheckEnv(isMpEasycom = false): Record<string, unknown> {
  return {
    // 云端编译的版本号不带日期及小版本
    vapor: process.env.UNI_APP_X_DOM2 === 'true',
    compilerVersion: process.env.UNI_COMPILER_VERSION,
    // 同一编译器版本下，旧的小程序组件缓存可能仍引用插件外的共享分块。
    ...(isMpEasycom ? { mpEasycom: 1 } : {}),
  }
}

function findLastIndex<T>(
  array: Array<T>,
  predicate: (value: T, index: number, array: T[]) => unknown
) {
  for (let i = array.length - 1; i >= 0; i--) {
    if (predicate(array[i], i, array)) {
      return i
    }
  }
  return -1
}

let encryptUniModules: ReturnType<typeof findCloudEncryptUniModules> = {}

function refreshEncryptUniModules(
  platform: typeof process.env.UNI_UTS_PLATFORM,
  inputDir: string
) {
  encryptUniModules = findCloudEncryptUniModules(
    platform,
    inputDir,
    process.env.UNI_MODULES_ENCRYPT_CACHE_DIR,
    'all'
  )
}

export function resolveEncryptUniModule(
  id: string,
  platform: typeof process.env.UNI_UTS_PLATFORM,
  isX: boolean = true
) {
  id = id.split('?', 2)[0]
  const parts = id.split('/')
  const index = findLastIndex(parts, (part) => part === 'uni_modules')
  if (index !== -1) {
    const uniModuleId = parts[index + 1]
    if (uniModuleId in encryptUniModules) {
      if (
        parts[index + 2] &&
        (platform === 'app-android' || platform === 'app-ios')
      ) {
        console.warn(
          M['uni_modules.import']
            .replace('{0}', uniModuleId)
            .replace('{1}', uniModuleId)
            .replace('{2}', parts.slice(index + 2).join('/'))
        )
      }
      // 为了避免兼容性问题，
      // 目前排除 app-android 和 app-ios 平台，其他平台需要判断是否uvue文件，比如web端。加密utssdk插件，但同时easycom使用了非加密组件
      if (platform !== 'app-android' && platform !== 'app-ios') {
        const encryptType = getUniModulesEncryptType(uniModuleId)
        if (encryptType === 'utssdk') {
          // 如果是utssdk加密插件，且是vue文件，则不走uts-proxy
          if (EXTNAME_VUE_RE.test(id)) {
            return
          }
        }
        // 小程序平台不使用uni_helpers来处理easycom组件，而是用uniEntryPlugin处理
        if (platform.startsWith('mp-')) {
          if (encryptType === 'easycom') {
            if (EXTNAME_VUE_RE.test(id)) {
              return
            }
          }
        }
      }
      // 仅旧版 Android x 原生引擎走 uts-proxy，JS 引擎与其他平台统一走 uni_helpers
      return normalizePath(
        path.join(
          process.env.UNI_INPUT_DIR,
          `uni_modules/${uniModuleId}?${
            isX && isUniAppXAndroidNative(platform)
              ? 'uts-proxy'
              : 'uni_helpers'
          }`
        )
      )
    }
  }
}

type CloudCompileSdkType = 'utssdk' | 'easycom' | 'all'
type VaporRenderTarget = 'bytecode' | 'nativecode'

export interface CloudCompileParams {
  mode: 'development' | 'production'
  packType: 'debug' | 'release'
  compilerVersion: string // hxVersion
  appid: string
  appname: string
  platform: typeof process.env.UNI_UTS_PLATFORM // app-android | app-ios | web
  'uni-app-x': boolean
  vapor: boolean
  vaporRenderTarget?: VaporRenderTarget
  env: Record<string, string>
}

export function validateCloudCompileAppInfo(
  params: Pick<CloudCompileParams, 'appid' | 'appname'>
) {
  const missingFields: string[] = []
  if (!String(params.appid || '').trim()) {
    missingFields.push('appid')
  }
  if (!String(params.appname || '').trim()) {
    missingFields.push('name')
  }
  if (missingFields.length) {
    return `云编译插件失败：manifest.json 缺少 ${missingFields.join(
      '、'
    )}，请先配置后重新编译。`
  }
  return ''
}

export async function checkEncryptUniModules(
  inputDir: string,
  params: CloudCompileParams,
  sdkType: CloudCompileSdkType = 'all'
) {
  const isHarmonySplitCompile =
    params.platform === 'app-harmony' && sdkType !== 'all'
  // 初始化指定 sdk 类型的加密插件
  const curEncryptUniModules = findCloudEncryptUniModules(
    params.platform,
    inputDir,
    process.env.UNI_MODULES_ENCRYPT_CACHE_DIR,
    sdkType
  )
  if (!Object.keys(curEncryptUniModules).length) {
    // 鸿蒙会按 utssdk/easycom 分两次扫描，这里回填一次全量状态，避免子集扫描把插件类型覆盖掉
    if (isHarmonySplitCompile) {
      refreshEncryptUniModules(params.platform, inputDir)
    }
    return {}
  }
  if (!resolveHBuilderXPluginPath('uni_helpers')) {
    if (isHarmonySplitCompile) {
      refreshEncryptUniModules(params.platform, inputDir)
    }
    return {}
  }

  const cacheDir = process.env.UNI_MODULES_ENCRYPT_CACHE_DIR!
  const needsCloudCompile = Object.keys(curEncryptUniModules).some(
    (uniModuleId) => !curEncryptUniModules[uniModuleId]
  )
  if (params.vapor && needsCloudCompile) {
    const validateAppInfoError = validateCloudCompileAppInfo(params)
    if (validateAppInfoError) {
      console.error(validateAppInfoError)
      return process.exit(0)
    }
  }
  const { zipFile, modules } = packUploadEncryptUniModules(
    curEncryptUniModules,
    params.platform,
    inputDir,
    cacheDir
  )
  if (zipFile) {
    const downloadFile = path.resolve(cacheDir, 'uni_modules.download.zip')
    const { C, D, R, U } = requireUniHelpers()
    try {
      const isLogin = await C()
      const useUniAppXAndroidNative = isUniAppXAndroidNative(params.platform)
      const tips = !useUniAppXAndroidNative ? '（此过程耗时较长）' : ''
      console.log(
        `正在云编译插件${isLogin ? '' : '（请先登录）'}${tips}：${modules.join(
          ','
        )}...`
      )
      let downloadUrl = ''
      try {
        downloadUrl = await U({
          params,
          attachment: zipFile,
        })
      } catch (e: any) {
        if (e.message && e.message === '{"error":"UserNotLogin"}') {
          console.log(
            '当前项目包含需要云编译的付费插件，需要您先登录HBuilderX账号。'
          )
        } else {
          console.error(e)
        }
        process.exit(0)
      }
      await D(downloadUrl, downloadFile)
      // unzip
      const AdmZip = require('adm-zip')
      const zip = new AdmZip(downloadFile)
      zip.extractAllTo(cacheDir, true)
      await Promise.resolve(copyEncryptUniModulesDom2Bytes())
      fs.unlinkSync(zipFile)
      fs.unlinkSync(downloadFile)
      R({
        dir: process.env.UNI_INPUT_DIR,
        cacheDir: process.env.UNI_MODULES_ENCRYPT_CACHE_DIR,
      })
      console.log(`云编译已完成`)
      console.log(`正在编译中...`)
    } catch (e) {
      fs.existsSync(zipFile) && fs.unlinkSync(zipFile)
      fs.existsSync(downloadFile) && fs.unlinkSync(downloadFile)
      console.error(e)
      process.exit(0)
    }
  } else {
    await Promise.resolve(copyEncryptUniModulesDom2Bytes())
    const useUniAppXAndroidNative = isUniAppXAndroidNative(params.platform)
    // 仅旧版 Android x 需要在缓存命中时额外初始化
    if (useUniAppXAndroidNative) {
      const { R } = requireUniHelpers()
      R({
        dir: process.env.UNI_INPUT_DIR,
        cacheDir: process.env.UNI_MODULES_ENCRYPT_CACHE_DIR,
      })
    }
  }
  // 初始化所有
  refreshEncryptUniModules(params.platform, inputDir)
}

export function getUniModulesEncryptType(pluginId: string) {
  return uniModulesEncryptTypes.get(pluginId)
}

export function parseUniModulesArtifacts() {
  const res: {
    name: string
    package: string
    scopedSlots: string[]
    declaration: string
  }[] = []
  Object.keys(encryptUniModules).forEach((uniModuleId) => {
    const pkg = encryptUniModules[uniModuleId]
    if (pkg?.uni_modules?.artifacts) {
      res.push({
        name: uniModuleId,
        package: `uts.sdk.modules.${camelize(uniModuleId)}`,
        scopedSlots: pkg.uni_modules.artifacts.scopedSlots || [],
        declaration: pkg.uni_modules.artifacts.declaration,
      })
    }
  })
  return res
}

export function copyEncryptUniModulesDom2Bytes() {
  if (process.env.UNI_APP_X_DOM2 !== 'true') {
    return false
  }
  if (
    !['app-android', 'app-ios', 'app-harmony'].includes(
      process.env.UNI_UTS_PLATFORM
    )
  ) {
    return false
  }
  const cacheDir = process.env.UNI_MODULES_ENCRYPT_CACHE_DIR
  const outputDir = process.env.UNI_OUTPUT_DIR
  if (!cacheDir || !outputDir) {
    return false
  }
  if (process.env.UNI_APP_X_VAPOR_RENDER_TARGET === 'bytecode') {
    return copyEncryptUniModulesDom2BytesTarget(cacheDir, outputDir)
  }
  if (process.env.UNI_APP_X_VAPOR_RENDER_TARGET === 'nativecode') {
    return copyEncryptUniModulesDom2CppTarget(cacheDir, outputDir)
  }
  return false
}

function copyEncryptUniModulesDom2BytesTarget(
  cacheDir: string,
  outputDir: string
) {
  // 只依赖编译环境变量定位缓存目录和输出目录，避免拼接具体 unpackage/dist 路径。
  const sourceBytesDir = path.resolve(cacheDir, 'bytes')
  if (
    !fs.existsSync(sourceBytesDir) ||
    !fs.statSync(sourceBytesDir).isDirectory()
  ) {
    return false
  }
  const outputBytesDir = path.resolve(outputDir, 'bytes')
  // 云编译产出的 bytecode 在缓存目录中，这里只合并复制到当前编译输出目录。
  fs.copySync(sourceBytesDir, outputBytesDir, { overwrite: true })
  return true
}

async function copyEncryptUniModulesDom2CppTarget(
  cacheDir: string,
  outputDir: string
) {
  const sourceCppDir = path.resolve(cacheDir, 'cpp')
  if (
    !fs.existsSync(sourceCppDir) ||
    !fs.statSync(sourceCppDir).isDirectory()
  ) {
    return false
  }
  const outputCppDir =
    process.env.UNI_APP_X_DOM2_CPP_DIR || path.resolve(outputDir, 'cpp')

  // nativecode 的 cpp/h 暂时不走 DUM 解密，直接复制云端产物。
  // const cppFiles = sync('**/*.{cpp,h}', {
  //   absolute: false,
  //   cwd: sourceCppDir,
  //   onlyFiles: true,
  // }).filter((file) => !isIgnoreDom2CppFile(file))
  // if (cppFiles.length) {
  //   const files = cppFiles.reduce((files, file) => {
  //     files[path.resolve(sourceCppDir, file)] = path.resolve(outputCppDir, file)
  //     return files
  //   }, {} as Record<string, string>)
  //   const { DUM } = requireUniHelpers()
  //   const errMsg = await DUM(path.basename(sourceCppDir), files)
  //   if (errMsg) {
  //     console.error(errMsg)
  //     process.exit(0)
  //   }
  // }

  // cpp 目录保持原目录结构直接复制，shared_data_init.h 由当前编译流程生成，不复制云端缓存版本。
  fs.copySync(sourceCppDir, outputCppDir, {
    filter(src) {
      if (fs.statSync(src).isDirectory()) {
        return true
      }
      // shared_data_init.h 由当前编译生成，不能复制云端缓存里的旧文件覆盖本地结果。
      if (isIgnoreDom2CppFile(src)) {
        return false
      }
      return true
    },
    overwrite: true,
  })
  return true
}

function isIgnoreDom2CppFile(filename: string) {
  return path.basename(filename) === 'shared_data_init.h'
}

const uniComponentPrefix = 'uniComponent://'

export function virtualComponentPath(filepath: string) {
  return uniComponentPrefix + encodeBase64Url(filepath)
}
