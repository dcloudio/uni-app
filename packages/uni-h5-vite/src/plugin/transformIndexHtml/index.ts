import type { HtmlTagDescriptor, Plugin, ResolvedConfig } from 'vite'
import { NodeTypes, parse } from '@vue/compiler-dom'

import {
  getPlatformManifestJson,
  isSsr,
  isUniAppXWebVapor,
  parseManifestJsonOnce,
} from '@dcloudio/uni-cli-shared'
import { isSsrManifest } from '../../utils'

export function createTransformIndexHtml(options: {
  resolvedConfig: ResolvedConfig | null
}): Plugin['transformIndexHtml'] {
  let warned = false
  return async function (html) {
    const manifestJson = parseManifestJsonOnce(process.env.UNI_INPUT_DIR)
    const webManifest = getPlatformManifestJson(manifestJson, 'h5')
    const title = webManifest?.title || manifestJson.name || ''
    const isX = process.env.UNI_APP_X === 'true'
    if (isX) {
      // 兼容旧版本模板
      const mainJs = ` src="/main.js"`
      const mainTs = ` src="/main.ts"`
      const main = ` src="/main"`
      let oldMain = ''
      if (html.includes(mainJs)) {
        oldMain = mainJs
      } else if (html.includes(mainTs)) {
        oldMain = mainTs
      }
      if (oldMain) {
        html = html.replace(oldMain, main)
        if (!warned) {
          warned = true
          console.warn(
            `当前项目根目录 index.html 未兼容 uni-app x 的 web 平台，请将里边的${oldMain} 调整为${main}。`
          )
        }
      }
    }

    const config = options.resolvedConfig
    if (isUniAppXWebVapor()) {
      const { UNI_APP_SCOPE_ID } = require('@dcloudio/compiler-vapor-web')
      // 只定位 HTML 根标签，不按 Vue 模板语法校验 HTML 文档。
      const root = parse(html, { onError() {} }).children.find(
        (node) =>
          node.type === NodeTypes.ELEMENT && node.tag.toLowerCase() === 'html'
      )
      if (
        root?.type === NodeTypes.ELEMENT &&
        !root.props.some(
          (prop) =>
            prop.type === NodeTypes.ATTRIBUTE && prop.name === UNI_APP_SCOPE_ID
        )
      ) {
        // 首屏 HTML 即携带 App 作用域，CSR 与 SSR 共用，保留正常 scoped 编译。
        const offset = root.loc.start.offset + '<html'.length
        html =
          html.slice(0, offset) + ` ${UNI_APP_SCOPE_ID}` + html.slice(offset)
      }
      if (
        config &&
        !isSsr(config.command, config) &&
        !isSsrManifest(config.command, config)
      ) {
        html = html.replace('<!--app-html-->', '')
      }
    }

    const tags: HtmlTagDescriptor[] = []

    if (process.env.NODE_ENV === 'development') {
      tags.push({
        tag: 'script',
        children: `if (typeof globalThis === 'undefined') {
  window.globalThis = window
}`,
        injectTo: 'head-prepend',
      })
    }

    return {
      html: html.replace(/<title>(.*?)<\/title>/, `<title>${title}</title>`),
      tags,
    }
  }
}
