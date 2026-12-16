import path from 'node:path'
import { sync } from 'fast-glob'
import {
  isAppHarmonyUVueNativeTag,
  isAppIOSUVueNativeTag,
  isAppUVueBuiltInEasyComponent,
  isDom2AppNativeTag,
  isDom2AppVueComponentTag,
} from '@dcloudio/uni-shared'
import {
  MANIFEST_JSON_UTS,
  PAGES_JSON_UTS,
  type UniViteCopyPluginOptions,
  type UniVitePlugin,
  createTransformTag,
  initI18n,
  initI18nOptions,
  injectAssetPlugin,
  isNormalCompileTarget,
  isUTSCustomElement,
  matchUTSComponent,
  normalizeNodeModules,
  normalizePath,
  parseUTSComponent,
  removePlugins,
  resolveUasmCopyAssets,
  transformAppVHtml,
  transformLineBreak,
  transformTapToClick,
  transformUTSComponent,
} from '@dcloudio/uni-cli-shared'
import { compileI18nJsonStr } from '@dcloudio/uni-i18n'
import type { ResolvedConfig } from 'vite'
import { parseExpression } from '@babel/parser'
import {
  type ElementNode,
  ElementTypes,
  type ExpressionNode,
  NodeTypes,
  isStaticExp,
  unwrapTSNode,
} from '@vue/compiler-core'
import { checkAndroidUasmCopy } from './android/uasm'
import { MIN_RUNTIME_VERSION } from './minRuntimeVersion'
import { getUniCompilerRuleVersion } from './compilerRuleVersion'

export const SHARED_DATA_LIB_IMPORT_SOURCE = 'libentry.so'
export const SHARED_DATA_LIB_GLOBAL_NAME = '__uniSharedDataLib'

type AppPlatform = 'app-android' | 'app-ios' | 'app-harmony'

function isProduction() {
  const nodeEnv = process.env.UNI_NODE_ENV || process.env.NODE_ENV
  return nodeEnv !== 'development'
}

export function createUniOptions(platform: AppPlatform): UniVitePlugin['uni'] {
  const isDom2 = process.env.UNI_APP_X_DOM2 === 'true'
  const collectComponent = createComponentCollector(platform)
  return {
    compiler: isDom2 ? require('@dcloudio/compiler-vapor-dom2') : undefined,
    copyOptions() {
      const inputDir = process.env.UNI_INPUT_DIR
      const outputDir = process.env.UNI_OUTPUT_DIR
      const targets: UniViteCopyPluginOptions['targets'] = []
      const production = isProduction()
      // 自动化测试时，不启用隐私政策
      if (!process.env.UNI_AUTOMATOR_WS_ENDPOINT) {
        if (process.env.UNI_UTS_PLATFORM === 'app-android') {
          targets.push({
            src: 'androidPrivacy.json',
            dest: outputDir,
            transform(source) {
              const options = initI18nOptions(
                process.env.UNI_PLATFORM,
                inputDir,
                false,
                true
              )
              if (!options) {
                return
              }
              return compileI18nJsonStr(source.toString(), options)
            },
          })
        }
      }
      const uasmAssets = resolveUasmCopyAssets(platform, production)
      if (
        platform === 'app-android' &&
        uasmAssets.length &&
        isNormalCompileTarget()
      ) {
        const patterns = uasmAssets.map((asset) => asset + '.so')
        // 与复制插件使用的 chokidar 一致，包含隐藏文件和目录。
        for (const file of sync(patterns, { cwd: inputDir, dot: true })) {
          // uni_modules/<插件ID>/uasm/app-android/libs/...
          const pluginId = file.split('/', 2)[1]
          checkAndroidUasmCopy(
            pluginId,
            path.resolve(inputDir, file),
            production
          )
        }
      }
      return {
        assets: [
          'hybrid/html/**/*',
          'uni_modules/*/hybrid/html/**/*',
          ...uasmAssets,
        ],
        targets,
      }
    },
    compilerOptions:
      platform === 'app-ios' ||
      platform === 'app-harmony' ||
      (platform === 'app-android' && isDom2)
        ? {
            isNativeTag(tag) {
              if (isDom2) {
                return isDom2AppNativeTag(tag)
              }
              return (
                isUTSCustomElement(tag) ||
                matchUTSComponent(tag) ||
                (platform === 'app-ios'
                  ? isAppIOSUVueNativeTag
                  : isAppHarmonyUVueNativeTag)(tag)
              )
            },
            nodeTransforms: [
              ...(isDom2 ? [transformAppVHtml] : []),
              transformTapToClick,
              transformUTSComponent,
              // TODO 合并复用安卓插件逻辑
              transformLineBreak,
              (node) => {
                // 收集可能的 extApiComponents
                if (
                  node.type === NodeTypes.ELEMENT &&
                  (node.tagType === ElementTypes.ELEMENT ||
                    (node.tagType === ElementTypes.COMPONENT &&
                      (isDom2
                        ? isDom2AppVueComponentTag(node.tag)
                        : isAppUVueBuiltInEasyComponent(node.tag))))
                ) {
                  if (
                    !parseUTSComponent(
                      node.tag,
                      platform === 'app-android' ? 'kotlin' : 'swift'
                    )
                  ) {
                    collectComponent(node)
                  }
                }
              },
              createTransformTag({
                'cover-image': 'image',
                'cover-view': 'view',
              }),
            ],
          }
        : {},
  }
}

export function isManifest(id: string) {
  return id.endsWith(MANIFEST_JSON_UTS)
}

export function isPages(id: string) {
  return id.endsWith(PAGES_JSON_UTS)
}

// TODO vite 升级需要考虑调整以下列表
const REMOVED_PLUGINS = [
  'vite:build-metadata',
  'vite:modulepreload-polyfill',
  // 'vite:css', // iOS replace
  'vite:esbuild',
  'vite:wasm-helper',
  'vite:worker',
  // 'vite:json',
  // 'vite:asset', // replace
  'vite:wasm-fallback',
  // 'vite:define',
  // 'vite:css-post', // iOS replace
  'vite:build-html',
  'vite:html-inline-proxy',
  'vite:worker-import-meta-url',
  'vite:asset-import-meta-url',
  'vite:force-systemjs-wrap-complete',
  'vite:watch-package-data',
  'commonjs',
  'vite:data-uri',
  'vite:dynamic-import-vars',
  'vite:import-glob',
  'vite:build-import-analysis',
  'vite:terser',
  'vite:reporter',
]

if (
  process.env.UNI_UTS_PLATFORM === 'app-android' &&
  process.env.UNI_APP_X_DOM2 !== 'true'
) {
  REMOVED_PLUGINS.push('vite:esbuild-transpile')
}

export function configResolved(config: ResolvedConfig, isAndroidVdom = false) {
  // JS 引擎保留 Terser；除 Android VDOM 外还需要 vite:esbuild 处理标准 TypeScript。
  const removedPlugins = REMOVED_PLUGINS.filter(
    (plugin) =>
      (isAndroidVdom || plugin !== 'vite:terser') &&
      (isAndroidVdom || plugin !== 'vite:esbuild')
  )
  removePlugins(removedPlugins, config)
  // console.log(plugins.map((p) => p.name))
  // 强制不inline
  config.build.assetsInlineLimit = 0
  injectAssetPlugin(config, { isAndroidX: isAndroidVdom })
}

export function relativeInputDir(filename: string) {
  const inputDir = process.env.UNI_INPUT_DIR
  filename = normalizeNodeModules(filename)
  if (filename.startsWith(inputDir)) {
    return normalizePath(path.relative(inputDir, filename))
  }
  return filename
}

export function normalizeManifestJson(
  platform: 'app-android' | 'app-ios' | 'app-harmony',
  userManifestJson: Record<string, any>
) {
  const isXHarmony =
    process.env.UNI_APP_X === 'true' &&
    process.env.UNI_UTS_PLATFORM === 'app-harmony'

  const app = userManifestJson[platform] || userManifestJson.app || {}
  const x = userManifestJson['uni-app-x'] || {}
  x.compilerVersion = process.env.UNI_COMPILER_VERSION || ''
  if (process.env.UNI_APP_X_DOM2 === 'true') {
    x.minRuntimeVersion = MIN_RUNTIME_VERSION
    x.compilerRuleVersion = getUniCompilerRuleVersion()
  } else {
    delete x.minRuntimeVersion
    delete x.compilerRuleVersion
  }
  delete x.bytecodeVersion
  const pageOrientation = getGlobalPageOrientation()

  if (pageOrientation) {
    if (!app.distribute) {
      app.distribute = {}
    }
    app.distribute['_uni-app-x_'] = {
      pageOrientation,
    }
    app.distribute.globalStyle = {
      pageOrientation,
    }
  }

  const manifest = {
    id: userManifestJson.appid || '',
    name: userManifestJson.name || '',
    description: userManifestJson.description || '',
    version: {
      name: userManifestJson.versionName || '',
      code: userManifestJson.versionCode || '',
    },
    'uni-app-x': x,
    'app-harmony': undefined as any,
  }
  if (isXHarmony) {
    manifest['app-harmony'] = userManifestJson['app-harmony'] || {}
  } else {
    if (userManifestJson[platform]) {
      manifest[platform] = userManifestJson[platform]
    } else if (userManifestJson.app) {
      // @ts-expect-error 旧版本
      manifest.app = userManifestJson.app
    }
  }

  return initI18n(manifest)
}

export function updateHarmonyManifestModules(
  manifest: Record<string, any>,
  modules: string[]
) {
  let appHarmony = manifest['app-harmony']
  if (!appHarmony) {
    appHarmony = manifest['app-harmony'] = {}
  }
  if (!appHarmony.distribute) {
    appHarmony.distribute = {}
  }
  if (!appHarmony.distribute.modules) {
    appHarmony.distribute.modules = {}
  }
  if (modules) {
    modules.forEach((name) => {
      const value = appHarmony.distribute.modules[name]
      appHarmony.distribute.modules[name] =
        typeof value === 'object' && value !== null ? value : {}
    })
  }
  return manifest
}

export function updateManifestModules(
  platform: 'app-android' | 'app-ios' | 'app-harmony',
  manifest: Record<string, any>,
  modules: string[]
) {
  // 执行了摇树逻辑，就需要设置 modules 节点
  if (!manifest[platform]) {
    manifest[platform] = {}
    if (manifest.app?.distribute?.modules) {
      manifest[platform].distribute = {
        modules: JSON.parse(JSON.stringify(manifest.app.distribute.modules)),
      }
    }
  }
  const app = manifest[platform] || manifest.app
  if (!app.distribute) {
    app.distribute = {}
  }
  if (!app.distribute.modules) {
    app.distribute.modules = {}
  }
  if (modules) {
    modules.forEach((name) => {
      const value = app.distribute.modules[name]
      app.distribute.modules[name] =
        typeof value === 'object' && value !== null ? value : {}
    })
  }
  return manifest
}

let pageOrientation = ''

export function setGlobalPageOrientation(value: string) {
  pageOrientation = value
}

export function getGlobalPageOrientation() {
  return pageOrientation
}

const extApiComponents: Set<string> = new Set()
// 和组件名一起收集，一次发行中任一实例需要额外依赖即可。
export const componentModes = { richTextNative: false, cameraScanCode: false }

export function createComponentCollector(platform: AppPlatform) {
  const collectModes =
    platform !== 'app-harmony' &&
    process.env.UNI_APP_X_DOM2 === 'true' &&
    process.env.NODE_ENV === 'production'
  return (node: ElementNode) => {
    extApiComponents.add(node.tag)
    if (!collectModes) return
    if (node.tag === 'rich-text') {
      componentModes.richTextNative ||= mayUseNonDefaultMode(node, 'web')
    } else if (node.tag === 'camera') {
      componentModes.cameraScanCode ||= mayUseNonDefaultMode(node, 'normal')
    }
  }
}

function getStringLiteral(exp?: ExpressionNode) {
  if (exp?.type !== NodeTypes.SIMPLE_EXPRESSION) return
  if (exp.isStatic) return exp.content
  // 复用 Vue 的 AST，未解析的普通字符串和变量无需进入 Babel。
  if (!exp.ast) {
    if (!/^\s*['"`(/<]/.test(exp.content)) return
    const literal = /^\s*(['"`])(\w+)\1\s*$/.exec(exp.content)
    if (literal) return literal[2]
  }
  try {
    const ast = unwrapTSNode(
      exp.ast || parseExpression(exp.content, { plugins: ['typescript'] })
    )
    if (ast.type === 'StringLiteral') return ast.value
    if (ast.type === 'TemplateLiteral' && !ast.expressions.length) {
      return ast.quasis[0].value.cooked
    }
  } catch {
    // 无法静态解析时保留依赖，表达式错误由模板编译器处理。
  }
}

function mayUseNonDefaultMode(node: ElementNode, defaultMode: string) {
  return node.props.some((prop) => {
    if (prop.type === NodeTypes.ATTRIBUTE) {
      return prop.name === 'mode' && prop.value?.content !== defaultMode
    }
    const { name, arg, exp } = prop
    // v-model:mode 也会传入 mode，无参数的 v-model 仅绑定 modelValue。
    if (name !== 'bind' && !(name === 'model' && arg)) return false
    // 对象绑定和动态参数都可能在运行时传入 mode。
    if (!arg || !isStaticExp(arg)) return true
    return arg.content === 'mode' && getStringLiteral(exp) !== defaultMode
  })
}

export function addExtApiComponents(components: string[]) {
  components.forEach((component) => {
    extApiComponents.add(component)
  })
}

export function getExtApiComponents() {
  return extApiComponents
}

export function isVue(filename: string) {
  return filename.endsWith('.vue') || filename.endsWith('.uvue')
}

export const DOM2_CSS_CACHE_MAP = new Map<string, string>()
