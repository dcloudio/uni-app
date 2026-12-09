import path from 'path'
import fs from 'fs-extra'
import type { Plugin, ResolvedConfig, UserConfig } from 'vite'
import MagicString from 'magic-string'
import {
  normalizePath,
  preCss,
  shouldUseHighResolutionSourceMap,
} from '@dcloudio/uni-cli-shared'

export function createCssHooks(inputDir: string) {
  const uniScssFile = path.resolve(inputDir, 'uni.scss')
  const normalizedUniScssFile = normalizePath(uniScssFile)
  let cachedContent: string | undefined

  function readUniScss() {
    if (cachedContent === undefined) {
      let content = ''
      if (fs.existsSync(uniScssFile)) {
        content = fs.readFileSync(uniScssFile, 'utf8')
        if (content.includes('#endif')) {
          content = preCss(content, uniScssFile)
        }
        content += '\n'
      }
      cachedContent = content
    }
    return cachedContent
  }

  return {
    configResolved(config: ResolvedConfig) {
      cachedContent = undefined
      config.css.preprocessorOptions!.scss.additionalData =
        resolveAdditionalData(config, readUniScss)
    },
    transform: {
      order: 'pre',
      handler(_source, id) {
        if (
          /\.scss(?:$|\?)/.test(id) &&
          !/[?&](?:raw|url|commonjs-proxy)\b/.test(id)
        ) {
          // 在预处理前登记依赖，交给 Vite/Rollup 触发相关样式的重新编译。
          this.addWatchFile(uniScssFile)
        }
      },
    },
    watchChange(id) {
      if (normalizePath(id) === normalizedUniScssFile) {
        // 变化后首次编译时读取，其他样式复用缓存，避免逐次 stat 和读取。
        cachedContent = undefined
      }
    },
  } satisfies Pick<Plugin, 'configResolved' | 'transform' | 'watchChange'>
}

function resolveAdditionalData(
  config: ResolvedConfig,
  readUniScss: () => string
) {
  const userAdditionalData =
    config.css.preprocessorOptions?.scss?.additionalData || ''
  return (source: string, filename: string) => {
    const cachedContent = readUniScss()
    if (typeof userAdditionalData === 'function') {
      return userAdditionalData(cachedContent + source, filename)
    }
    const prefix = cachedContent + userAdditionalData
    if (!config.css.devSourcemap) {
      return prefix + source
    }
    const code = new MagicString(source)
    code.prepend(prefix)
    return {
      content: code.toString(),
      map: code.generateMap({
        hires: shouldUseHighResolutionSourceMap(),
        source: filename,
        file: filename,
      }),
    }
  }
}

export function createCss(): UserConfig['css'] {
  return {
    preprocessorOptions: {
      scss: {
        charset: false,
      },
    },
  }
}
