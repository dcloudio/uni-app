import type { Plugin } from 'vite'
import { checkElementNodeTag, parseVue } from '@dcloudio/uni-cli-shared'
import { pageContainerTemplates } from '../transforms/transformPageContainer'

interface AppConfig {
  enableComponents?: string[]
}

let appJson: AppConfig | undefined
let configuredComponents: string[] | undefined

export function setPageContainerAppConfig(config: AppConfig) {
  // pages.json 先于模板编译，保留用户配置供每轮 buildEnd 合并。
  appJson = config
  configuredComponents = config.enableComponents
}

export const uniPageContainerPlugin: Plugin = {
  name: 'uni:mp-toutiao-page-container',
  enforce: 'pre',
  configResolved() {
    pageContainerTemplates.clear()
    appJson = undefined
    configuredComponents = undefined
  },
  transform(source, id) {
    // 整块 template 被移除时，Vue 可能跳过模板编译。
    if (!pageContainerTemplates.has(id)) return
    const hasTemplate = parseVue(source, []).children.some(
      (node) =>
        checkElementNodeTag(node, 'template') &&
        (node.children.length > 0 ||
          node.props.some((prop) => prop.name === 'src'))
    )
    if (!hasTemplate) pageContainerTemplates.delete(id)
  },
  buildEnd(error) {
    if (error || !appJson) return
    for (const id of pageContainerTemplates) {
      if (!this.getModuleInfo(id)) pageContainerTemplates.delete(id)
    }
    appJson.enableComponents =
      pageContainerTemplates.size &&
      !configuredComponents?.includes('page-container')
        ? [...(configuredComponents || []), 'page-container']
        : configuredComponents
  },
}
