import path from 'path'
import { hasOwn, isArray, isPlainObject } from '@vue/shared'
import type { Plugin } from 'vite'
import type { ElementNode } from '@vue/compiler-core'
import type {
  AssetURLOptions,
  SFCDescriptor,
  SFCStyleCompileOptions,
} from '@vue/compiler-sfc'
import type { Options as VueOptions } from '@vitejs/plugin-vue'
import {
  isBuiltInComponent,
  isDom2AppUserVueComponentTag,
  isDom2VueComponentTag,
  isDom2WebVueComponentTag,
} from '@dcloudio/uni-shared'
import {
  EXTNAME_VUE_RE,
  type UniVitePlugin,
  createDefaultSFCStyleBlock,
  createResolveStaticAsset,
  createUniVueTransformAssetUrls,
  createVueCompilerFs,
  getBaseNodeTransforms,
  getUniAppXVaporScriptLang,
  initVueTemplateCompilerExtraOptions,
  isExternalUrl,
  isUniAppXAppPlatform,
  isUniAppXStandardScriptSupported,
  isUniAppXWebVapor,
  isUniPageFile,
  matchEasycom,
  normalizePath,
  requireUniHelpers,
  resolveAppVue,
  resolveUniTypeScript,
  uniPostcssExternalPlugin,
  uniPostcssScopedPlugin,
  windowsCacheSet,
} from '@dcloudio/uni-cli-shared'
import type { ViteLegacyOptions, VitePluginUniResolvedOptions } from '..'
import { createNVueCompiler } from '../utils'

const pluginVuePath = require.resolve('@vitejs/plugin-vue')
const normalizedPluginVuePath = normalizePath(pluginVuePath)

/**
 * 每次创建新的 plugin-vue 实例。因为该插件内部会 cache  descriptor，而相同的vue文件在编译到vue页面和nvue页面时，不能共享缓存（条件编译，css scoped等均不同）
 * @returns
 */
export function createPluginVueInstance(options: VueOptions) {
  delete require.cache[pluginVuePath]
  delete require.cache[normalizedPluginVuePath]
  const vuePluginModule = require(pluginVuePath)
  const vuePlugin = vuePluginModule.default || vuePluginModule
  const vuePluginInstance: Plugin = vuePlugin(options)
  if (process.env.NODE_ENV === 'development') {
    // 删除 buildEnd 逻辑，因为里边清理了缓存，导致 watch 模式失效 https://github.com/vitejs/vite-plugin-vue/commit/96dbb220ff210d2f7391f43a807bcd8cfb0da776
    delete vuePluginInstance.buildEnd
  }
  return vuePluginInstance
}

export function initPluginVueOptions(
  options: VitePluginUniResolvedOptions,
  uniPluginOptions: Required<
    Omit<
      Required<UniVitePlugin>['uni'],
      'compiler' | 'uniAppXVaporScriptTransform'
    >
  > &
    Pick<
      NonNullable<UniVitePlugin['uni']>,
      'compiler' | 'uniAppXVaporScriptTransform'
    >
) {
  const vueOptions = options.vueOptions || (options.vueOptions = {})
  // if (!hasOwn(vueOptions, 'reactivityTransform')) {
  //   vueOptions.reactivityTransform = true
  // }
  if (!vueOptions.include) {
    vueOptions.include = []
  }
  if (!isArray(vueOptions.include)) {
    vueOptions.include = [vueOptions.include]
  }
  vueOptions.include.push(EXTNAME_VUE_RE)

  const styleOptions: Partial<SFCStyleCompileOptions> =
    vueOptions.style || (vueOptions.style = {})
  if (!styleOptions.postcssPlugins) {
    styleOptions.postcssPlugins = []
  }
  // 解析 scoped 中 deep 等特殊语法
  styleOptions.postcssPlugins.push(uniPostcssScopedPlugin())
  // 小程序平台下处理 externalClasses 的样式隔离与优先级
  if (
    process.env.UNI_APP_STYLE_ISOLATION_VERSION === '2' &&
    process.env.UNI_APP_X === 'true'
  ) {
    styleOptions.postcssPlugins.push(uniPostcssExternalPlugin())
  }

  const templateOptions = vueOptions.template || (vueOptions.template = {})

  const compilerOptions =
    templateOptions.compilerOptions || (templateOptions.compilerOptions = {})

  const isDom2 = process.env.UNI_APP_X_DOM2 === 'true'
  const isWebVapor = isUniAppXWebVapor()

  ;(compilerOptions as any).isX = process.env.UNI_APP_X === 'true'
  ;(compilerOptions as any).dom2 = isDom2

  // 默认就移除comments节点
  compilerOptions.comments = false

  const {
    compiler,
    styleOptions: { postcssPlugins },
    compilerOptions: {
      miniProgram,
      isNativeTag,
      isVoidTag,
      isCustomElement,
      nodeTransforms,
      directiveTransforms,
      ssrPreTagTransforms,
      whitespace,
    },
  } = uniPluginOptions

  if (postcssPlugins) {
    styleOptions.postcssPlugins.push(...postcssPlugins)
  }

  if (compiler) {
    templateOptions.compiler = compiler
  }
  if (isWebVapor) {
    const features = vueOptions.features || (vueOptions.features = {})
    ;(features as typeof features & { vapor?: boolean }).vapor = true
    features.componentIdGenerator = createAppComponentIdGenerator(
      options.inputDir,
      features.componentIdGenerator
    )
    Object.assign(compilerOptions, {
      isUniPage(filename: string) {
        // 自定义窗口同样接收 App 样式，名单随配置更新，不能读取首次解析的旧配置。
        return (
          isUniPageFile(filename, options.inputDir) ||
          windowsCacheSet.has(
            normalizePath(path.relative(options.inputDir, filename))
          )
        )
      },
    })
    // plugin-vue 的 compiler 是完整 SFC compiler；显式传入 Web Vapor 定制版，
    // 避免从项目根目录解析到标准 Vue compiler-sfc。
    vueOptions.compiler = require('vue/compiler-sfc')
    ;(vueOptions as any).defaultScriptLang = getUniAppXVaporScriptLang(
      options.inputDir
    )
    if (ssrPreTagTransforms) {
      Object.assign(compilerOptions, { ssrPreTagTransforms })
    }
  }
  if (miniProgram) {
    ;(compilerOptions as any).miniProgram = miniProgram
  }

  const isDevX =
    process.env.UNI_HX_VERSION_DEV === 'true' &&
    process.env.UNI_APP_X === 'true'
  if (isNativeTag) {
    const userIsNativeTag = compilerOptions.isNativeTag
    compilerOptions.isNativeTag = (tag) => {
      if (isDevX) {
        const source = matchEasycom(tag)
        // 不能是uts插件的easycom组件
        if (source && !source.includes('?uts-proxy')) {
          return false
        }
      }
      if (isNativeTag(tag)) {
        return true
      }
      if (userIsNativeTag && userIsNativeTag(tag)) {
        return true
      }
      return false
    }
  }

  if (isVoidTag) {
    const userIsVoidTag = compilerOptions.isVoidTag
    compilerOptions.isVoidTag = (tag) => {
      if (isVoidTag(tag)) {
        return true
      }
      if (userIsVoidTag && userIsVoidTag(tag)) {
        return true
      }
      return false
    }
  }

  if (whitespace) {
    compilerOptions.whitespace = whitespace
  }

  if (isCustomElement) {
    const userIsCustomElement = compilerOptions.isCustomElement
    compilerOptions.isCustomElement = (tag) => {
      if (isCustomElement(tag)) {
        return true
      }
      if (userIsCustomElement && userIsCustomElement(tag)) {
        return true
      }
      return false
    }
  }

  compilerOptions.directiveTransforms = {
    ...compilerOptions.directiveTransforms,
    ...directiveTransforms,
  }

  if (!compilerOptions.nodeTransforms) {
    compilerOptions.nodeTransforms = []
  }
  // 合并 transformAssetUrls

  // 内置配置
  const builtInTransformAssetUrls: AssetURLOptions =
    createUniVueTransformAssetUrls(
      isExternalUrl(options.base) ? options.base : ''
    )

  // 用户传递配置 eg: transformAssetUrls.tags = {'my-image': ['src']}
  // docs: https://github.com/vitejs/vite-plugin-vue/tree/main/packages/plugin-vue
  const userOptionsTransformAssetUrls = templateOptions.transformAssetUrls

  templateOptions.transformAssetUrls = builtInTransformAssetUrls
  if (
    typeof userOptionsTransformAssetUrls !== 'boolean' &&
    !!userOptionsTransformAssetUrls?.tags &&
    !isArray(userOptionsTransformAssetUrls.tags)
  ) {
    templateOptions.transformAssetUrls = {
      ...builtInTransformAssetUrls,
      ...userOptionsTransformAssetUrls,
      tags: {
        ...builtInTransformAssetUrls.tags,
        ...userOptionsTransformAssetUrls.tags,
      },
    }
  }

  if (options.platform !== 'h5' && options.platform !== 'web') {
    compilerOptions.nodeTransforms.push(
      ...getBaseNodeTransforms(
        options.base,
        isDom2 ? createResolveStaticAsset(options.inputDir) : undefined
      )
    )
  }

  if (nodeTransforms) {
    compilerOptions.nodeTransforms.push(...nodeTransforms)
  }

  // const compatConfig = parseCompatConfigOnce(options.inputDir)

  // compilerOptions.compatConfig = extend(
  //   compilerOptions.compatConfig || {},
  //   compatConfig
  // )

  // App,MP 平台不支持使用静态节点
  compilerOptions.hoistStatic = false
  // 小程序使用了
  ;(compilerOptions as any).root = process.env.UNI_INPUT_DIR
  const isX = process.env.UNI_APP_X === 'true'
  // app-nvue | app-uvue 需要启用 customElement 机制来内联 styles
  if (
    process.env.UNI_COMPILER === 'nvue' ||
    (isX && (options.platform === 'app' || options.platform === 'app-harmony'))
  ) {
    vueOptions.customElement = true
    if (process.env.UNI_RENDERER_NATIVE !== 'appService' || isX) {
      // nvue 需要使用自己的 compiler，来移除 scoped
      vueOptions.compiler = createNVueCompiler()
    }
  }
  if (!vueOptions.script) {
    vueOptions.script = {}
  }

  // TODO 目前暂不支持通过@/开头引入文件，因为需要tsconfig.json配置，建议使用相对路径
  // https://github.com/vuejs/core/blob/main/packages/compiler-sfc/src/script/resolveType.ts#L911
  require('@vue/compiler-sfc').registerTS(() => {
    if (isX) {
      return resolveUniTypeScript()
    }
    return require('typescript')
  })

  if (!vueOptions.script.fs) {
    vueOptions.script.fs = createVueCompilerFs()
  }

  if (isX) {
    // DOM2 的定制 compiler-sfc 会根据 script lang 选择 parser，避免 JS 被按 TS 解析。
    if (!isDom2) {
      if (!vueOptions.script) {
        vueOptions.script = {
          babelParserPlugins: [],
        }
      }
      if (!vueOptions.script.babelParserPlugins) {
        vueOptions.script.babelParserPlugins = []
      }

      // Android VDOM 保持原有 UTS 兼容；标准脚本平台由 compiler-sfc 按 lang 启用 TypeScript。
      if (
        !isUniAppXStandardScriptSupported() &&
        !vueOptions.script.babelParserPlugins.includes('typescript')
      ) {
        vueOptions.script.babelParserPlugins.push('typescript')
      }
      // 旧 compiler-sfc 仅用 includes('decorators') 识别现代装饰器，tuple 配置仍需字符串哨兵。
      const hasDecoratorParser = vueOptions.script.babelParserPlugins.some(
        (plugin) => plugin === 'decorators' || plugin === 'decorators-legacy'
      )
      if (!hasDecoratorParser) {
        vueOptions.script.babelParserPlugins.push('decorators')
      }
    }
    if (isDom2) {
      // 定制 plugin-vue 在 compileScript 后执行平台脚本转换，保留各平台的内联策略。
      ;(vueOptions as any).uniAppXVaporScriptTransform =
        uniPluginOptions.uniAppXVaporScriptTransform
      const utsPlatform =
        process.env.UNI_UTS_PLATFORM || process.env.UNI_PLATFORM
      if (isUniAppXAppPlatform(utsPlatform)) {
        const defaultLang = getUniAppXVaporScriptLang(process.env.UNI_INPUT_DIR)
        ;(vueOptions as any).uniAppXVaporSfcTransform = (
          descriptor: SFCDescriptor
        ) => {
          const appStyle = isAppVue(descriptor.filename)
          // plugin-vue 会把样式块的 attrs 带入请求，外链样式也能保留所属组件。
          for (const style of descriptor.styles) {
            if (appStyle) style.attrs.componentType = 'app'
            else delete style.attrs.componentType
          }
          const scripts = [descriptor.script, descriptor.scriptSetup].filter(
            (script): script is NonNullable<typeof script> => !!script
          )
          // compiler-sfc 可能复用缓存中的 descriptor，保留首次处理时记录的隐式 lang 状态。
          let hasImplicitLang =
            (
              descriptor as SFCDescriptor & {
                __uniAppXVaporSfcMeta?: { hasImplicitLang?: boolean }
              }
            ).__uniAppXVaporSfcMeta?.hasImplicitLang === true
          scripts.forEach((script) => {
            if (script.lang == null) {
              script.lang = defaultLang
              script.attrs.lang = defaultLang
              hasImplicitLang = true
            }
          })
          if (descriptor.scriptSetup) {
            ;(descriptor as SFCDescriptor & { vapor?: boolean }).vapor = true
          }
          const scriptLang =
            descriptor.scriptSetup?.lang ||
            descriptor.script?.lang ||
            defaultLang
          // 语言提示元信息仅用于开发模式，发行时不生成。
          ;(
            descriptor as SFCDescriptor & {
              __uniAppXVaporSfcMeta?: {
                scriptLang: string
                hasImplicitLang?: boolean
                defaultLang?: string
              }
            }
          ).__uniAppXVaporSfcMeta = {
            scriptLang,
            ...(process.env.NODE_ENV === 'development'
              ? { hasImplicitLang, defaultLang }
              : {}),
          }
        }
      }
      const appVue = resolveAppVue(process.env.UNI_INPUT_DIR)
      function isAppVue(id: string) {
        return normalizePath(id) === appVue
      }
      ;(compilerOptions as any).isEasyComponent = (tag: string) => {
        return isDom2VueComponentTag(tag) || !!matchEasycom(tag)
      }
      ;(compilerOptions as any).isUserComponent = (element: ElementNode) => {
        return isDom2AppUserVueComponentTag(element.tag)
      }
      ;(vueOptions.script as any).extraOptions = (
        descriptor: SFCDescriptor
      ) => {
        return {
          // Web 只需要组件类型，不使用 App 的 SharedData，也不依赖 HBuilderX 插件。
          ...(isWebVapor
            ? {}
            : {
                isWatch: process.env.NODE_ENV === 'development',
                // TODO 目前使用全局开关，后续可能是页面级别的开关？
                dynamicSharedData:
                  process.env.UNI_APP_X_DOM2_DYNAMIC === 'true',
                helper: requireUniHelpers(),
              }),
          componentType: isUniPageFile(descriptor.filename)
            ? 'page'
            : isAppVue(descriptor.filename)
            ? 'app'
            : 'component',
        }
      }
      if (!isWebVapor) {
        ;(vueOptions.template.compilerOptions as any).extraOptions = (
          descriptor: SFCDescriptor
        ) => {
          return initVueTemplateCompilerExtraOptions(descriptor)
        }
      }
    } else {
      // 如果是 easyComponent 组件，则不需要从setup中导入组件且不支持 self 引用
      ;(compilerOptions as any).isEasyComponent = (tag: string) => {
        return isBuiltInComponent(tag) || !!matchEasycom(tag)
      }
    }
  }

  if (isWebVapor) {
    // Web Vapor 内置组件与项目 Easycom 均应优先于同名 setup 绑定。
    ;(compilerOptions as any).isEasyComponent = (tag: string) => {
      const name = tag.startsWith('v-uni-') ? tag.slice(6) : tag
      return isDom2WebVueComponentTag(name) || !!matchEasycom(name)
    }
  }

  if (
    isX &&
    (process.env.UNI_PLATFORM === 'h5' ||
      process.env.UNI_PLATFORM === 'web' ||
      process.env.UNI_PLATFORM?.startsWith('mp-'))
  ) {
    const ignoreScoped =
      process.env.UNI_PLATFORM?.startsWith('mp-') &&
      process.env.UNI_APP_STYLE_ISOLATION_VERSION === '2'
    const compiler = vueOptions.compiler || require('@vue/compiler-sfc')
    const appVue = resolveAppVue(options.inputDir)
    vueOptions.compiler = {
      ...compiler,
      parse(source, parseOptions) {
        const appStyle = normalizePath(parseOptions?.filename || '') === appVue
        const result = compiler.parse(
          source,
          isWebVapor && appStyle
            ? { ...parseOptions, componentType: 'app' }
            : parseOptions
        )
        // 即使 App 没有样式，也需要通过样式编译输出内置变量。
        if (
          appStyle &&
          (isWebVapor || process.env.UNI_PLATFORM?.startsWith('mp-')) &&
          result.descriptor.styles.length === 0
        ) {
          result.descriptor.styles = [createDefaultSFCStyleBlock(source)]
        }
        // 小程序策略 2 使用平台样式隔离，不再生成 Vue scoped 标记。
        if (ignoreScoped) result.descriptor.slotted = false
        // 复用 App 的请求标记，外链样式也按所属 SFC 校验。
        for (const style of result.descriptor.styles) {
          if (ignoreScoped) {
            style.scoped = false
            delete style.attrs.scoped
          }
          if (appStyle) style.attrs.componentType = 'app'
          else delete style.attrs.componentType
        }
        return result
      },
    }
  }

  return vueOptions
}

export function initPluginVueJsxOptions(
  options: VitePluginUniResolvedOptions,
  {
    isCustomElement,
  }: Required<Required<UniVitePlugin>['uni']>['compilerOptions'],
  jsxOptions: Required<Required<UniVitePlugin>['uni']>['jsxOptions']
) {
  const vueJsxOptions = isPlainObject(options.vueJsxOptions)
    ? options.vueJsxOptions
    : (options.vueJsxOptions = {})
  if (!hasOwn(vueJsxOptions, 'optimize')) {
    vueJsxOptions.optimize = true
  }
  vueJsxOptions.isCustomElement = isCustomElement as (tag: string) => boolean
  if (!vueJsxOptions.babelPlugins) {
    vueJsxOptions.babelPlugins = []
  }
  if (isArray(jsxOptions.babelPlugins)) {
    vueJsxOptions.babelPlugins.push(...jsxOptions.babelPlugins)
  }

  return vueJsxOptions
}

export function initPluginViteLegacyOptions(
  options: VitePluginUniResolvedOptions
): ViteLegacyOptions {
  const viteLegacyOptions =
    options.viteLegacyOptions || (options.viteLegacyOptions = {})
  return viteLegacyOptions
}

type ComponentIdGenerator = NonNullable<
  VueOptions['features']
>['componentIdGenerator']

// 仅固定根 App 的 ID；其他组件保留 plugin-vue 的默认策略及开发者配置。
function createAppComponentIdGenerator(
  inputDir: string,
  generator: ComponentIdGenerator
): Exclude<ComponentIdGenerator, string | undefined> {
  const appFilename = normalizePath(
    path.relative(
      process.env.VITE_ROOT_DIR || process.cwd(),
      resolveAppVue(inputDir)
    )
  )
  const { UNI_APP_SCOPE_ID } = require('@dcloudio/compiler-vapor-web')
  const appId = UNI_APP_SCOPE_ID.slice(7)
  return (filename, source, isProduction, getHash) => {
    if (filename === appFilename) return appId
    if (typeof generator === 'function') {
      return generator(filename, source, isProduction, getHash)
    }
    return getHash(
      filename +
        (generator === 'filepath-source' || (!generator && isProduction)
          ? source
          : '')
    )
  }
}
