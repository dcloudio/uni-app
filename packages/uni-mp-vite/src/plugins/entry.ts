import path from 'path'
import fs from 'fs'
import {
  type ComponentJson,
  addMiniProgramComponentJson,
  addMiniProgramComponentPackageRoot,
  camelize,
  capitalize,
  clearMiniProgramComponentPackageResolution,
  decodeBase64Url,
  encodeBase64Url,
  finalizeMiniProgramComponentPackageRoots,
  getUniModulesEncryptType,
  isAlipayXStyleIsolation,
  isUniAppX,
  isUniModulesCloudCompile,
  normalizeMiniProgramFilename,
  normalizePath,
  parseManifestJsonOnce,
  parseMiniProgramPagesJson,
  parseUniModuleId,
  removeExt,
  resolveMiniProgramComponentPackageRoot,
} from '@dcloudio/uni-cli-shared'
import type { PluginContext } from 'rollup'
import type { Plugin } from 'vite'

import type { UniMiniProgramPluginOptions } from '../plugin'
import { UNI_MP_RUNTIME_ID, withIndependentRoot } from './independentUtils'

const uniPagePrefix = 'uniPage://'
const uniComponentPrefix = 'uniComponent://'

interface VirtualMiniProgramFileInfo {
  filepath: string
  root?: string
  packageRoot?: string
}

export function virtualPagePath(filepath: string, root?: string) {
  return uniPagePrefix + encodeVirtualFileInfo(filepath, root)
}
export function virtualComponentPath(
  filepath: string,
  root?: string,
  packageRoot?: string
) {
  return uniComponentPrefix + encodeVirtualFileInfo(filepath, root, packageRoot)
}

export function parseVirtualPagePath(uniPageUrl: string) {
  return parseVirtualPagePathInfo(uniPageUrl).filepath
}

export function parseVirtualComponentPath(uniComponentUrl: string) {
  return parseVirtualComponentPathInfo(uniComponentUrl).filepath
}

export function parseVirtualPagePathInfo(uniPageUrl: string) {
  return decodeVirtualFileInfo(uniPageUrl, uniPagePrefix)
}

export function parseVirtualComponentPathInfo(uniComponentUrl: string) {
  return decodeVirtualFileInfo(uniComponentUrl, uniComponentPrefix)
}

export function isUniPageUrl(id: string) {
  return id.startsWith(uniPagePrefix)
}

export function isUniComponentUrl(id: string) {
  return id.startsWith(uniComponentPrefix)
}

const styleIsolationRE = [
  /defineOptions\s*[\s\S]*?styleIsolation\s*:\s*['"](isolated|apply-shared|shared)['"]/,
  /export\s+default\s+[\s\S]*?styleIsolation\s*:\s*['|"](isolated|apply-shared|shared)['|"]/,
]
export function parseComponentStyleIsolation(content: string) {
  for (const regex of styleIsolationRE) {
    const matches = content.match(regex)
    if (matches) {
      return matches[1]
    }
  }
}

let hasOptimizationSubPackages = false // 是否开启分包优化配置
let subPackages: string[] = []
let subPackageRoots: string[] = []
function initSubPackages() {
  const inputDir = normalizePath(process.env.UNI_INPUT_DIR)
  const pagesJsonFile = path.resolve(inputDir, 'pages.json')
  if (!fs.existsSync(pagesJsonFile)) {
    hasOptimizationSubPackages = false
    subPackages = []
    subPackageRoots = []
    return
  }
  const platform = process.env.UNI_PLATFORM
  const manifestJson = parseManifestJsonOnce(inputDir)
  hasOptimizationSubPackages =
    platform && manifestJson[platform]?.optimization?.subPackages
  const { appJson } = parseMiniProgramPagesJson(
    fs.readFileSync(pagesJsonFile, 'utf8'),
    platform,
    { subpackages: true, independentSubpackages: true }
  )
  subPackageRoots = hasOptimizationSubPackages
    ? Object.values(appJson.subPackages || appJson.subpackages || {})
        .filter(Boolean)
        .map(({ root, independent }) => {
          if (independent === true) {
            return ''
          }
          return normalizePath(root).replace(/^\/+|\/+$/g, '')
        })
        .filter(Boolean)
        .sort((a, b) => b.length - a.length)
    : []
  subPackages = subPackageRoots.map((root) => `${root}/`)
}
export function getSubPackages() {
  return {
    hasOptimizationSubPackages,
    subPackages,
  }
}

export function getSubPackageRootByFilename(
  filename: string,
  inputDir: string
) {
  if (!isUniAppX() || !hasOptimizationSubPackages) {
    return
  }
  const normalizedFilename = normalizePath(filename).split('?')[0]
  const relativeFilename = path.isAbsolute(normalizedFilename)
    ? normalizePath(path.relative(inputDir, normalizedFilename))
    : normalizedFilename
  return subPackageRoots.find((root) => {
    return relativeFilename === root || relativeFilename.startsWith(root + '/')
  })
}

export function normalizeMiniProgramComponentFilename(
  filename: string,
  inputDir: string,
  packageRoot?: string
) {
  const miniProgramFilename = normalizeMiniProgramFilename(filename, inputDir)
  if (
    isUniAppX() &&
    packageRoot &&
    miniProgramFilename.startsWith('uni_modules/')
  ) {
    return `${packageRoot}/${miniProgramFilename}`
  }
  return miniProgramFilename
}

// 云端只为 components/组件名/组件名 生成注册函数，usingComponents 中省略扩展名。
const easycomComponentRE =
  /^uni_modules\/([^/]+)\/components\/([^/\\]+)\/\2(?:\.u?vue)?$/

export function getEasycomPluginId(relativePath: string) {
  return easycomComponentRE.exec(relativePath)?.[1]
}

export function getEncryptedEasycomPluginId(relativePath: string) {
  const pluginId = parseUniModuleId(relativePath)
  if (pluginId && getUniModulesEncryptType(pluginId) === 'easycom') {
    return pluginId
  }
}

export function uniEntryPlugin({
  global,
  template,
  style,
}: UniMiniProgramPluginOptions): Plugin {
  const inputDir = process.env.UNI_INPUT_DIR
  const manifestJson = parseManifestJsonOnce(inputDir)
  const platformOptions = manifestJson[process.env.UNI_PLATFORM] || {}
  const isCloudCompile = isUniModulesCloudCompile()
  const easycomEncryptComponentPaths = new Set<string>()

  function emitEncryptedComponent(
    context: PluginContext,
    pluginId: string,
    componentPath: string,
    root?: string
  ) {
    const cacheDir = process.env.UNI_MODULES_ENCRYPT_CACHE_DIR
    if (!cacheDir) return

    // 缓存里的模板、样式和组件相对引用均以主包的 uni_modules 为根。
    if (!root) {
      addMiniProgramComponentPackageRoot(componentPath, undefined, false)
    }
    easycomEncryptComponentPaths.add(componentPath)
    const cachePath = path.join(cacheDir, componentPath)
    let json: ComponentJson | undefined
    for (const ext of ['.json', template.extname, style.extname]) {
      const file = cachePath + ext
      if (!fs.existsSync(file)) continue
      context.addWatchFile(file)
      const source = fs.readFileSync(file, 'utf8')
      context.emitFile({ type: 'asset', fileName: componentPath + ext, source })
      if (ext === '.json') json = JSON.parse(source)
    }

    // 加密入口没有子组件的动态导入，按小程序 JSON 补齐同插件内的 easycom 入口。
    const dir = path.posix.dirname(componentPath)
    for (const ref of Object.values(json?.usingComponents || {})) {
      const child = path.posix.resolve('/', dir, ref).slice(1)
      if (
        easycomEncryptComponentPaths.has(child) ||
        getEasycomPluginId(child) !== pluginId
      ) {
        continue
      }
      const filename = path.resolve(inputDir, child)
      const ext = ['.vue', '.uvue'].find((ext) => fs.existsSync(filename + ext))
      if (!ext) continue
      // 先去重再加载，避免共享或循环引用重复生成入口。
      easycomEncryptComponentPaths.add(child)
      context.emitFile({
        type: 'chunk',
        id: virtualComponentPath(normalizePath(filename + ext), root),
        fileName: child + '.js',
        preserveSignature: 'strict',
      })
    }
  }

  return {
    name: 'uni:virtual',
    enforce: 'pre',
    resolveId(id) {
      if (isUniPageUrl(id) || isUniComponentUrl(id)) {
        return id
      }
    },
    buildStart() {
      clearMiniProgramComponentPackageResolution()
      easycomEncryptComponentPaths.clear()
      initSubPackages()
    },
    buildEnd() {
      finalizeMiniProgramComponentPackageRoots()
    },
    load(id) {
      if (isUniPageUrl(id)) {
        const { filepath: pageFilepath, root } = parseVirtualPagePathInfo(id)
        const filepath = normalizePath(path.resolve(inputDir, pageFilepath))
        this.addWatchFile(filepath)
        return {
          code: `${genIndependentCreateImport(
            'createPage',
            '__uniCreatePage',
            root
          )}import MiniProgramPage from '${
            root ? withIndependentRoot(filepath, root) : filepath
          }'
${root ? '__uniCreatePage' : `${global}.createPage`}(MiniProgramPage)`,
        }
      } else if (isUniComponentUrl(id)) {
        const {
          filepath: componentFilepath,
          root,
          packageRoot,
        } = parseVirtualComponentPathInfo(id)
        const filepath = normalizePath(
          path.resolve(inputDir, componentFilepath)
        )
        const relativePath = normalizePath(path.relative(inputDir, filepath))
        if (!root && packageRoot && relativePath.startsWith('uni_modules/')) {
          addMiniProgramComponentPackageRoot(relativePath, packageRoot)
        }
        this.addWatchFile(filepath)

        const pluginId = getEncryptedEasycomPluginId(relativePath)
        if (pluginId) {
          const componentPath = removeExt(relativePath)
          const componentName = capitalize(
            camelize(path.posix.basename(componentPath))
          )
          emitEncryptedComponent(this, pluginId, componentPath, root)
          // 复用业务入口解析，避免带查询参数的别名被当作另一个模块。
          return {
            code: `import { defineComponent${componentName} } from '@/uni_modules/${pluginId}'
  defineComponent${componentName}()`,
          }
        }

        const json: ComponentJson = {
          component: true,
          styleIsolation: undefined,
        }

        if (isAlipayXStyleIsolation()) {
          // 隔离命中由前缀 class 控制，原生层统一开放全局样式可见性且不向外泄漏组件样式。
          json.styleIsolation = 'apply-shared'
        } else if (process.env.UNI_PLATFORM === 'mp-alipay') {
          json.styleIsolation =
            parseComponentStyleIsolation(fs.readFileSync(filepath, 'utf-8')) ||
            platformOptions.styleIsolation ||
            'apply-shared'
        }
        // 微信小程序json文件中的styleIsolation优先级比options中的高，为了兼容旧版本，不能设置默认值，并且只有在manifest.json中配置styleIsolation才会静态分析组件的styleIsolation
        if (process.env.UNI_PLATFORM === 'mp-weixin') {
          if (platformOptions.styleIsolation) {
            json.styleIsolation =
              parseComponentStyleIsolation(
                fs.readFileSync(filepath, 'utf-8')
              ) || platformOptions.styleIsolation
          }
        }

        addMiniProgramComponentJson(
          removeExt(
            normalizeMiniProgramComponentFilename(
              filepath,
              inputDir,
              root
                ? undefined
                : resolveMiniProgramComponentPackageRoot(
                    relativePath,
                    packageRoot
                  )
            )
          ),
          json
        )
        if (isCloudCompile) {
          // 只有云端注册入口需要延迟读取组件，其他动态入口保留默认导出。
          const componentExports = getEasycomPluginId(relativePath)
            ? `export { Component as default }
export function getComponent() { return Component }`
            : 'export default Component'
          return {
            code: `import Component from '${filepath}'\n${componentExports}`,
          }
        }
        return {
          code: `${genIndependentCreateImport(
            'createComponent',
            '__uniCreateComponent',
            root
          )}import Component from '${
            root ? withIndependentRoot(filepath, root) : filepath
          }'
${root ? '__uniCreateComponent' : `${global}.createComponent`}(Component)`,
        }
      }
    },
  }
}

function genIndependentCreateImport(
  name: 'createPage' | 'createComponent',
  alias: string,
  root?: string
) {
  return root
    ? `import { ${name} as ${alias} } from ${JSON.stringify(
        withIndependentRoot(UNI_MP_RUNTIME_ID, root)
      )}
`
    : ''
}

function encodeVirtualFileInfo(
  filepath: string,
  root?: string,
  packageRoot?: string
) {
  return encodeBase64Url(
    root || packageRoot
      ? JSON.stringify({ filepath, root, packageRoot })
      : filepath
  )
}

function decodeVirtualFileInfo(
  url: string,
  prefix: string
): VirtualMiniProgramFileInfo {
  const decoded = decodeBase64Url(url.replace(prefix, ''))
  if (decoded[0] === '{') {
    try {
      const info = JSON.parse(decoded)
      if (info && typeof info.filepath === 'string') {
        return {
          filepath: info.filepath,
          root: typeof info.root === 'string' ? info.root : undefined,
          packageRoot:
            typeof info.packageRoot === 'string' ? info.packageRoot : undefined,
        }
      }
    } catch (e) {
      // 非 JSON 编码时按旧格式处理
    }
  }
  return { filepath: decoded }
}
