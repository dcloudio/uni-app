import path from 'path'
// import debug from 'debug'
import fs from 'fs-extra'
import type { Plugin } from 'vite'
import {
  isUniAppXWebVapor,
  resolveBuiltIn,
  resolvePiniaAlias,
  resolveUTSModule,
  resolveVueI18nAlias,
  resolveWebVaporPackage,
} from '@dcloudio/uni-cli-shared'

import type { VitePluginUniResolvedOptions } from '../..'

// const debugResolve = debug('uni:resolve-id')

let isPiniaVersion3 = false
try {
  isPiniaVersion3 =
    Number(
      fs
        .readJSONSync(path.join(resolveBuiltIn('pinia/package.json')))
        .version.split('.')[0]
    ) >= 3
} catch (error) {}

const BUILT_IN_MODULES = {
  'vue-router': 'dist/vue-router.esm-bundler.js',
  vuex: 'dist/vuex.esm-bundler.js',
  'vue-i18n': 'dist/vue-i18n.esm-bundler.js',
  '@dcloudio/uni-app': 'dist/uni-app.es.js',
  '@dcloudio/uni-cloud': 'dist/uni-cloud.es.js',
  '@dcloudio/uni-i18n': 'dist/uni-i18n.es.js',
  '@dcloudio/uni-shared': 'dist/uni-shared.es.js',
  '@dcloudio/uni-stacktracey': 'dist/uni-stacktracey.es.js',
  '@vue/shared': 'dist/shared.esm-bundler.js',
  pinia: isPiniaVersion3 ? '' : 'dist/pinia.mjs',
}

export type BuiltInModulesKey = keyof typeof BUILT_IN_MODULES

export function uniResolveIdPlugin(
  options: VitePluginUniResolvedOptions
): Plugin {
  const resolveCache: Record<string, string> = {}
  const isX = process.env.UNI_APP_X === 'true'
  const isVapor = process.env.UNI_APP_X_VAPOR === 'true'
  const builtInAliases: Record<string, string> = isX
    ? {
        ...resolveVueI18nAlias(),
        ...resolvePiniaAlias(),
      }
    : {}
  if (isUniAppXWebVapor()) {
    builtInAliases['vue-router'] = resolveWebVaporPackage(
      'vue-router/dist/vue-router.js'
    )
    builtInAliases['vue-router/experimental/vapor'] = resolveWebVaporPackage(
      'vue-router/dist/experimental/vapor.js'
    )
  }
  if (isX) {
    BUILT_IN_MODULES['@dcloudio/uni-app'] = 'dist-x/uni-app.es.js'
    BUILT_IN_MODULES['@dcloudio/uni-cloud'] = isVapor
      ? 'dist/uni-cloud-x-vapor.es.js'
      : 'dist/uni-cloud-x.es.js'
  }
  return {
    name: 'uni:resolve-id',
    resolveId(id, importer) {
      if (isX && process.env.UNI_UTS_PLATFORM.startsWith('mp-')) {
        // TODO 优化此逻辑，目前unicloud-db等内置组件依赖UTSJSONObject时会自动引用tslib，此处逻辑防止内置组件引用插件内置tslib
        if (id === 'tslib') {
          return '\0tslib.js'
        }
      }
      const cache = resolveCache[id]
      if (cache) {
        // debugResolve('cache', id, cache)
        return cache
      }
      if (builtInAliases[id]) {
        return (resolveCache[id] = builtInAliases[id])
      }
      if (isX && (id === 'vue-i18n' || id === 'pinia')) {
        // 未返回内置别名表示项目已安装依赖，应交给 Vite 继续解析，不能回退到 CLI 内置旧版本。
        return
      }
      if (BUILT_IN_MODULES[id as BuiltInModulesKey]) {
        // 模块 ID 必须使用正斜杠，否则 Windows 会绕过 module-alias 的包名前缀匹配。
        return (resolveCache[id] = resolveBuiltIn(
          path.posix.join(id, BUILT_IN_MODULES[id as BuiltInModulesKey])
        ))
      }
      if (process.env.UNI_PLATFORM !== 'app') {
        return resolveUTSModule(
          id,
          importer ? path.dirname(importer) : process.env.UNI_INPUT_DIR
        )
      }
    },
  }
}
