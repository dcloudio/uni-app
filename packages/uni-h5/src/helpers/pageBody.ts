import {
  type ComponentInternalInstance,
  getCurrentInstance,
  onActivated,
  onBeforeDeactivate,
} from 'vue'
import { getPageInstanceByChild, useCurrentPageId } from '@dcloudio/uni-core'

// 使用页面实例上的引用，避免相同路由、缓存页和弹页之间误选节点。
export function getPageBody(instance: ComponentInternalInstance) {
  return (
    getPageInstanceByChild(instance) as
      | (ComponentInternalInstance & { __pageBodyEl?: HTMLElement | null })
      | null
  )?.__pageBodyEl
}

export function usePageTeleportTarget() {
  // 缓存页脱离 document 后仍使用正文引用，首次挂载时按页面 ID 定位。
  const pageBody = getPageBody(getCurrentInstance()!)
  if (pageBody) return pageBody
  const id = useCurrentPageId()
  return id == null ? null : `uni-page-body[data-page-id="${id}"]`
}

export function usePageBodyScrollPosition(instance: ComponentInternalInstance) {
  let position: { left: number; top: number } | undefined
  onBeforeDeactivate(() => {
    const body = getPageBody(instance)
    if (body) {
      position = { left: body.scrollLeft, top: body.scrollTop }
    }
  })
  onActivated(() => {
    const body = getPageBody(instance)
    if (body && position) {
      body.scrollLeft = position.left
      body.scrollTop = position.top
    }
  })
}
