import debug from 'debug'
import fs from 'fs'
import path from 'path'
import type { Plugin, ResolvedConfig } from 'vite'

import {
  PUBLIC_DIR,
  cleanUrl,
  createIsStaticFile,
  isNormalCompileTarget,
  normalizePath,
  parseSubpackagesRootOnce,
  rawQueryRE,
  removeUrlQuery,
  urlQueryRE,
} from '@dcloudio/uni-cli-shared'
import type { UniPluginFilterOptions } from '.'
import { createIgnorePlatformDirs } from '../../plugins/copy'
import { createPublicFileFilter } from '../../utils'

const debugStatic = debug('uni:static')

// 只返回由 uni:copy 负责复制的资源路径，避免影响其他目录下同名的 static。
export function createStaticAssetResolver(
  inputDir: string,
  subpackages: string[],
  ignored: string[]
) {
  const windows = /^(?:[a-z]:[\\/]|[\\/]{2})/i.test(inputDir)
  const paths = windows ? path.win32 : path
  const slash = windows ? (s: string) => s.replace(/\\/g, '/') : normalizePath
  const isStaticFile = createIsStaticFile(subpackages)
  return (file: string) => {
    if (!paths.isAbsolute(file) || !slash(file).includes('/static/')) return
    // uni:copy 按原文件名复制，引用路径的大小写须与实际路径一致，否则部署到区分大小写的服务器后可能返回 404。
    const relative = slash(paths.relative(inputDir, file))
    if (!isStaticFile(relative)) return
    const url = '/' + relative
    if (!ignored.some((dir) => url.includes(dir))) return relative
  }
}

export function uniStaticPlugin(
  { platform, inputDir }: UniPluginFilterOptions,
  config: ResolvedConfig & {
    __uniResolveCssPublicUrl?: (id: string, url: string) => string | undefined
  }
): Plugin {
  const filter = createPublicFileFilter()
  let resolveAsset: ReturnType<typeof createStaticAssetResolver> | undefined
  if (
    (platform === 'h5' || platform === 'web') &&
    config.command === 'build' &&
    isNormalCompileTarget() &&
    !config.build.lib &&
    !config.experimental?.renderBuiltUrl
  ) {
    // 与 App、MP 一致，uni:copy 只将静态资源复制到 UNI_OUTPUT_DIR，不跟随 Rollup 的 output.dir。
    resolveAsset = createStaticAssetResolver(
      inputDir,
      parseSubpackagesRootOnce(inputDir, platform),
      createIgnorePlatformDirs(
        PUBLIC_DIR,
        platform,
        process.env.UNI_UTS_PLATFORM
      )
    )
    const verified = config.build.watch ? undefined : new Set<string>()
    config.__uniResolveCssPublicUrl = (id, url) => {
      const file = cleanUrl(id)
      const asset = resolveAsset?.(file)
      if (!asset) return

      // 别名未命中时 Vite 也可能返回绝对路径，缺失文件交回 Vite 报错。
      if (!verified?.has(file)) {
        if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return
        verified?.add(file)
      }

      // 仅在解析结果保留原始后缀时恢复其 URL 编码。
      let suffix = id.slice(file.length)
      if (suffix && url.includes('%')) {
        const raw = url.slice(cleanUrl(url).length)
        if (decodeURI(raw) === suffix) suffix = raw
      }
      return '/' + asset + suffix
    }
  }
  return {
    name: 'uni:static',
    resolveId(id) {
      if (!config.assetsInclude(cleanUrl(id))) {
        return
      }
      const publicFile = filter(id)
      if (publicFile) {
        debugStatic(id)
        return id
      }
    },
    load(id) {
      const file = cleanUrl(id)
      const isAsset = config.assetsInclude(file)
      if (!isAsset && !(resolveAsset && file !== id && urlQueryRE.test(id)))
        return
      const asset = resolveAsset?.(file)
      if (asset) {
        // 与 App、MP 的 asset 插件一致，raw 交给 Vite 读取。
        const suffix = id.slice(file.length)
        if (suffix && rawQueryRE.test(suffix)) return
        id = '/' + encodeURI(asset) + (suffix && removeUrlQuery(suffix))
      } else if (!isAsset || !filter(id)) {
        return
      }
      return `export default ${JSON.stringify(fileToUrl(id, config))}`
    },
  }
}

function fileToUrl(id: string, config: ResolvedConfig) {
  return config.base + id.slice(1)
}
