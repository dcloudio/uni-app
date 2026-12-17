//#if !_X_VAPOR_
import { initCustomDatasetOnce } from '@dcloudio/uni-shared'
import { isBuiltInElement } from '../../helpers'
import { useRem } from './rem'
//#endif
import { initLongPress } from './longPress'

export function initView() {
  if (__NODE_JS__) {
    return
  }
  //#if !_X_VAPOR_
  // Web Vapor 将 rpx 编译为 vw，无需设置根节点字号。
  useRem()
  // Vapor 的业务绑定显式双写，不安装全局属性拦截；旧缓存机制仅用于非 Vapor。
  initCustomDatasetOnce(isBuiltInElement)
  //#endif
  if (__UNI_FEATURE_LONGPRESS__) {
    initLongPress()
  }
}
