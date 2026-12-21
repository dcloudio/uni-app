import path from 'path'

import { defineConfig } from 'vite'

import jscc from 'rollup-plugin-jscc'
import strip from '@rollup/plugin-strip'
import replace from '@rollup/plugin-replace'

import type { default as VuePlugin } from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import AutoImport from 'unplugin-auto-import/vite'
import type { OutputChunk } from 'rollup'

import {
  UNI_EASYCOM_EXCLUDE,
  initAutoImportOptions,
  initPreContext,
  initWebVaporAliases,
  normalizePath,
  stripOptions,
  uniPrePlugin,
  uniUVueTypeScriptPlugin,
  uniWebVaporElementPlugin,
} from '@dcloudio/uni-cli-shared'
import { uniEasycomPlugin } from '@dcloudio/uni-h5-vite/dist/plugins/easycom'
import { getPreUVueContext } from '@dcloudio/uni-cli-shared/dist/preprocess/context'
import {
  TAGS,
  isDom2WebVueComponentTag,
  isH5CustomElement,
  isH5NativeTag,
} from '@dcloudio/uni-shared'
import { genApiJson } from './api'
import {
  replacePagePaths,
  syncCustomElementsFile,
  syncPagesFile,
  uts2ts,
} from '../../scripts/ext-api'
import { webVaporComponentStylesPlugin } from '../../scripts/webVaporComponents'
import { resolveWebVaporComponents } from '../../scripts/webVaporComponentConfig'
import { checkWebVaporVNodes } from '../../scripts/checkWebVaporVNodes'
import { transformWebVaporJsx } from '../../scripts/webVaporJsx'
import { createFrameworkTemplateCompiler } from '../../scripts/frameworkBuild'

function resolve(file: string) {
  return path.resolve(__dirname, file)
}

const FORMAT = process.env.FORMAT as 'es' | 'cjs'

const isX = process.env.UNI_APP_X === 'true'
const isX_VAPOR = process.env.UNI_APP_X_VAPOR === 'true'
// 仅用于构建 Web Vapor 服务端框架产物，不是用户项目的运行时开关。
const isX_VAPOR_SSR_BUILD = process.env.UNI_APP_X_VAPOR_SSR_BUILD === 'true'
if (isX_VAPOR) {
  initWebVaporAliases()
}
const pluginVueId = ['@vitejs', 'plugin-vue'].join('/')
const vuePluginModule = require(require.resolve(pluginVueId))
const vue: typeof VuePlugin = vuePluginModule.default || vuePluginModule

let systemPagePaths: Record<string, string> = {}
if (isX) {
  initPreContext('web', {}, 'web', true)
  if (isX_VAPOR) {
    // 样式提取与模板、脚本编译共用完整上下文，框架构建开关直接确定 Vapor 宏。
    Object.assign(getPreUVueContext(), { H5: true, VUE3_VAPOR: true })
  }

  const apiDirs: string[] = []
  if (process.env.UNI_APP_EXT_API_DIR) {
    apiDirs.push(process.env.UNI_APP_EXT_API_DIR)
    syncCustomElementsFile([process.env.UNI_APP_EXT_API_DIR])
  }
  if (process.env.UNI_APP_EXT_API_DCLOUD_DIR) {
    apiDirs.push(process.env.UNI_APP_EXT_API_DCLOUD_DIR)
  }
  systemPagePaths = syncPagesFile(apiDirs, 'web')
  // if (process.env.UNI_APP_EXT_COMPONENT_DIR) {
  //   syncCustomElementsFile([process.env.UNI_APP_EXT_COMPONENT_DIR])
  // }
}

const rollupPlugins = [
  replace({
    values: {
      defineOnApi: `/*#__PURE__*/ defineOnApi`,
      defineOffApi: `/*#__PURE__*/ defineOffApi`,
      defineTaskApi: `/*#__PURE__*/ defineTaskApi`,
      defineSyncApi: `/*#__PURE__*/ defineSyncApi`,
      defineAsyncApi: `/*#__PURE__*/ defineAsyncApi`,
      __IMPORT_META_ENV_BASE_URL__: '__IMPORT_META_ENV_BASE_URL__', //直接使用import.meta.env.BASE_URL会被vite替换成'/'
      __DEV__: `(process.env.NODE_ENV !== 'production')`,
    },
    preventAssignment: true,
  }),

  jscc({
    values: {
      // 该插件限制了不能以__开头
      _NODE_JS_: FORMAT === 'cjs' || isX_VAPOR_SSR_BUILD ? 1 : 0,
      _X_: isX ? 1 : 0,
      _X_VAPOR_: isX_VAPOR ? 1 : 0,
      _X_VAPOR_SSR_: isX_VAPOR_SSR_BUILD ? 1 : 0,
    },
    exclude: [normalizePath(path.resolve(__dirname, '../../uni-ext-api/**/*'))],
  }),
]
if (FORMAT === 'cjs') {
  rollupPlugins.push(strip(stripOptions))
}
if (FORMAT === 'es') {
  // 解决import.meta被转换为import_meta的问题
  rollupPlugins.push({
    name: 'import-meta',
    generateBundle(_options, bundle) {
      const esBundle = bundle['uni-h5.es.js'] as unknown as OutputChunk
      if (esBundle) {
        esBundle.code = esBundle.code.replace(
          '__IMPORT_META_ENV_BASE_URL__',
          'import.meta.env.BASE_URL'
        )
        if (!isX_VAPOR_SSR_BUILD) {
          genApiJson(esBundle.code)
        }
      }
    },
  })
}

// TAGS 是未注册 Custom Element 的框架结构标签，Vapor 可直接编入模板。
// 仅调整框架构建，真正的组件宿主和非 Vapor 模式保持原路径。
function realIsH5NativeTag(tag: string) {
  return (isX_VAPOR && TAGS.includes(tag)) || isH5NativeTag(tag)
}

function realIsH5CustomElement(tag: string) {
  return !(isX_VAPOR && TAGS.includes(tag)) && isH5CustomElement(tag, isX)
}

let prePlugin: any
if (isX) {
  // 仅给 vue、uni-ext-api 下的 ts 以及 uts.ts 增加条件编译
  prePlugin = uniPrePlugin({} as any, {
    include: ['**/*.vue', '**/uni-ext-api/uni_modules/**/*.ts', '**/*.uts.ts'],
  })
  prePlugin.enforce = 'pre'
}
const autoImportOptions = initAutoImportOptions('web', {})
autoImportOptions.imports = autoImportOptions.imports!.filter(
  (item: any) => item.from !== '@dcloudio/uni-cloud'
)
autoImportOptions.include = ['**/uni-ext-api/uni_modules/**']
// 内置 UTS 代码静态引用全局 UniError 的同一实现，避免裁剪后残留全局读取。
// 复用后置自动导入：TypeScript 去掉 implements 后才能正确识别这类继承声明。
autoImportOptions.imports!.push({ '@dcloudio/uni-shared': ['UniError'] })
const extApiPlugin = isX ? uniExtApi() : undefined
if (isX_VAPOR && extApiPlugin) {
  // Web Vapor 内置组件的元素基类必须优先从 uni-components 导入，避免 CJS 框架构建自引用 uni-h5。
  extApiPlugin.enforce = 'pre'
}
// 编译只读取已同步副本，CI 没有外部组件仓库时也使用同一份配置。
const vaporComponentsDir = resolve('../../uni-ext-api/uni_modules')
// 同步的系统页面固定为 <模块>/pages/<页面>/<页面>.vue。
function isVaporSystemPage(filename: string) {
  return /^[^/]+\/pages\/([^/]+)\/\1\.vue$/.test(
    normalizePath(path.relative(vaporComponentsDir, filename))
  )
}
const vaporComponents = isX_VAPOR
  ? resolveWebVaporComponents(vaporComponentsDir)
  : undefined
const excludedVaporComponents = vaporComponents
  ? [
    ...[...resolveWebVaporComponents(vaporComponentsDir, true).keys()].filter(
      // 这三个组件暂由旧 TSX 编译为 Vapor，新 UVue 版本仍保持排除。
      (name) =>
        !vaporComponents.has(name) &&
        !['button', 'input', 'textarea'].includes(name)
    ),
    // TODO 仅框架构建排除尚未适配的 list-view 系列，项目内 easycom 开发不受影响。
    'list-view',
    'list-item',
    'sticky-section',
    'sticky-header',
  ]
  : undefined

export default defineConfig(async () => {
  // Vue JSX Vapor 插件为 ESM，仅在 Web Vapor 构建中动态加载；普通 H5 继续使用 VDOM JSX 插件。
  const jsxPlugin = isX_VAPOR
    ? (await import('vue-jsx/vite')).default({
      vapor: true,
      ...(isX_VAPOR_SSR_BUILD
        ? { root: path.resolve(__dirname, '../..') }
        : {}),
    })
    : vueJsx({ optimize: true, isCustomElement: realIsH5CustomElement })

  return {
    root: __dirname,
    define: {
      global: FORMAT === 'cjs' || isX_VAPOR_SSR_BUILD ? 'global' : 'window',
      __TEST__: false,
      __PLATFORM__: JSON.stringify('h5'),
      __APP_VIEW__: false,
      __NODE_JS__: FORMAT === 'cjs' || isX_VAPOR_SSR_BUILD,
      __X__: isX,
      __VAPOR__: isX_VAPOR,
      HTMLElement:
        FORMAT === 'cjs' || isX_VAPOR_SSR_BUILD ? 'Object' : 'HTMLElement',
    },
    resolve: {
      alias: [
        {
          find: /^@dcloudio\/uni-api$/,
          replacement: resolve('../uni-api/src/index.ts'),
        },
        {
          find: '@dcloudio/uni-vue',
          replacement: resolve('../uni-vue/src/index.ts'),
        },
        {
          find: '@dcloudio/uni-core',
          replacement: resolve('../uni-core/src'),
        },
        {
          find: '@dcloudio/uni-components',
          replacement: resolve(
            isX_VAPOR
              ? './src/x/view/components/uni-components-vapor.ts'
              : '../uni-components/src/index.ts'
          ),
        },
        {
          find: '@dcloudio/uni-platform',
          replacement: resolve('./src/platform/index.ts'),
        },
        {
          find: '@dcloudio/uni-uts-v1',
          replacement: resolve('../uni-uts-v1'),
        },
      ],
    },
    plugins: [
      ...(isX
        ? [
          uniUVueTypeScriptPlugin(),
          prePlugin,
          ...(isX_VAPOR
            ? [
              webVaporComponentStylesPlugin(vaporComponentsDir),
              ...(!isX_VAPOR_SSR_BUILD ? [uniWebVaporElementPlugin()] : []),
            ]
            : []),
          AutoImport(autoImportOptions),
          extApiPlugin!,
          uts2ts({ target: 'uni-h5', platform: 'web' }),
        ]
        : []),
      vue({
        customElement: isX,
        ...(isX_VAPOR
          ? {
            compiler: require('vue/compiler-sfc'),
            features: { vapor: true },
            script: {
              extraOptions: ({ filename }: { filename: string }) => ({
                componentType: isVaporSystemPage(filename)
                  ? 'page'
                  : 'component',
              }),
            } as any,
          }
          : {}),
        template: {
          ...(isX_VAPOR && !isX_VAPOR_SSR_BUILD
            ? {
              compiler: createFrameworkTemplateCompiler(
                require('@dcloudio/compiler-vapor-web'),
                path.resolve(__dirname, '../..')
              ),
            }
            : {}),
          compilerOptions: {
            isNativeTag: realIsH5NativeTag,
            isCustomElement: realIsH5CustomElement,
            ...(isX_VAPOR
              ? {
                // 系统页面默认接收 App 样式。
                // 直接识别已同步副本，不依赖构建机是否配置了外部源码目录。
                isUniPage: isVaporSystemPage,
                // 框架构建不经过项目配置，需要自行识别内置组件。
                isEasyComponent: (tag: string) => {
                  const name = tag.startsWith('v-uni-') ? tag.slice(6) : tag
                  return (
                    !excludedVaporComponents?.includes(name) &&
                    isDom2WebVueComponentTag(name)
                  )
                },
              }
              : {}),
          },
        },
      }),
      jsxPlugin,
      isX_VAPOR &&
        !isX_VAPOR_SSR_BUILD && {
          name: 'uni:web-vapor-jsx',
          enforce: 'pre',
          transform(code, id) {
            if (/\.[jt]sx(?:[?#]|$)/.test(id)) return transformWebVaporJsx(code)
          },
        },
      // 需要支持uni-chooseLocation等内置页面编译
      ...(isX
        ? [
          uniEasycomPlugin({
            exclude: UNI_EASYCOM_EXCLUDE,
            // 框架中的 lang="uts" 已在前面转为 ts，再由 plugin-vue 编译模板。
            // 此处显式传入框架模式，不依赖用户项目初始化的 Vapor 环境变量。
            vapor: isX_VAPOR,
            ...(isX_VAPOR
              ? {
                excludeBuiltInComponents: excludedVaporComponents,
              }
              : {}),
          }),
        ]
        : []),
      ...(isX ? [replacePagePaths(systemPagePaths)] : []),
      ...(isX_VAPOR && !isX_VAPOR_SSR_BUILD ? [checkWebVaporVNodes()] : []),
    ],
    esbuild: {
      // 模块阶段只剥离 TypeScript，不做语法降级；最终产物由 build.target 统一处理。
      target: 'esnext',
    },
    build: {
      ssr: isX_VAPOR_SSR_BUILD
        ? path.resolve(__dirname, 'src/index-vapor.ts')
        : false,
      cssCodeSplit: true,
      target: 'modules', // keep import.meta...
      emptyOutDir: isX_VAPOR_SSR_BUILD || FORMAT === 'es',
      minify: false,
      lib: isX_VAPOR_SSR_BUILD
        ? undefined
        : {
          entry: path.resolve(
            __dirname,
            isX_VAPOR ? 'src/index-vapor.ts' : 'src/index.ts'
          ),
          formats: [FORMAT],
        },
      assetsDir: '.',
      rollupOptions: {
        output: {
          ...(isX_VAPOR_SSR_BUILD ? { format: FORMAT } : {}),
          dir: isX_VAPOR_SSR_BUILD
            ? 'dist-x-vapor-ssr'
            : isX_VAPOR
              ? 'dist-x-vapor'
              : isX
                ? 'dist-x'
                : 'dist',
          freeze: false, // uni 对象需要可被修改
          entryFileNames: 'uni-h5.' + FORMAT + '.js',
        },
        external(source) {
          if (source === 'vue/server-renderer') {
            return isX_VAPOR_SSR_BUILD
          }
          if (
            [
              'vue',
              'vue-router',
              'vue-router/experimental/vapor',
              '@vue/shared',
              '@dcloudio/uni-i18n',
              '@dcloudio/uni-shared',
            ].includes(source)
          ) {
            return true
          }
          if (source.startsWith('@dcloudio/uni-h5/style')) {
            return true
          }
        },
        preserveEntrySignatures: 'strict',
        plugins: rollupPlugins as any,
        onwarn: (msg, warn) => {
          if (
            String(msg).includes(
              'contains an annotation that Rollup cannot interpret'
            )
          ) {
            // ignore TODO 稍后排查为什么会有警告
            return
          }
          if (!String(msg).includes('external module "vue" but never used')) {
            warn(msg)
          }
        },
      },
      sourcemap: (process.env as any).ENABLE_SOURCEMAP === 'true',
    },
  }
})

// if (!process.env.UNI_APP_EXT_API_DIR) {
//   console.error(`UNI_APP_EXT_API_DIR is not defined`)
//   process.exit(0)
// }

function uniExtApi() {
  const uniApi = normalizePath(path.resolve(__dirname, '../uni-api'))
  return AutoImport({
    include: ['**/*.uts.ts'],
    imports: [
      {
        [uniApi]: [
          'defineOnApi',
          'defineOffApi',
          'defineTaskApi',
          'defineSyncApi',
          'defineAsyncApi',
        ],
        // TODO 整理 autoImport 规则或改为全局变量，Web Vapor 外部组件的元素基类必须从 uni-components 导入，避免框架构建自引用 uni-h5。
        '@dcloudio/uni-components': [
          'UniTextElement',
          'UniTextElementImpl',
          'UniViewElementImpl',
          'UniViewElement',
          'UniCustomEvent',
        ],
        '@dcloudio/uni-app': ['onResize'],
      },
    ],
  })
}
