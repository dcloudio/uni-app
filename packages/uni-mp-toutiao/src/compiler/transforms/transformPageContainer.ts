import { type NodeTransform, NodeTypes } from '@vue/compiler-core'
import { checkElementNodeTag, normalizePath } from '@dcloudio/uni-cli-shared'

export const pageContainerTemplates = new Set<string>()

export const transformPageContainer: NodeTransform = (node, context) => {
  if (node.type === NodeTypes.ROOT) {
    pageContainerTemplates.delete(normalizePath(context.filename))
  } else if (checkElementNodeTag(node, 'page-container')) {
    pageContainerTemplates.add(normalizePath(context.filename))
  }
}
