import { createUniDOMStringMap, getCustomDataset } from '@dcloudio/uni-shared'
import { initIntersectionObserverPolyfill } from './intersection-observer'

export interface RequestComponentObserverOptions {
  selector?: string
  rootMargin?: string
  relativeToSelector?: string
}

// 组件查询作用域由调用端提供，可覆盖多根节点及根元素自身。
interface ComponentObserverQueryScope {
  querySelector(selector: string): Element | null
  querySelectorAll(selector: string): ArrayLike<Element>
}

function normalizeRect(rect: DOMRect) {
  const { bottom, height, left, right, top, width } = rect || {}
  return {
    bottom,
    height,
    left,
    right,
    top,
    width,
  }
}

function createDatasetSnapshot(el: HTMLElement) {
  const dataset = getCustomDataset(el)
  return __X__ ? createUniDOMStringMap(dataset) : dataset
}

// Chrome 可能将极小的相交比例舍入为 0，此时用交集面积除以目标面积补偿。
// 交集宽度为 0 时，高度仍可能大于 0，仅按高度补偿会把零面积交集误报为正的相交比例。
function rectifyIntersectionRatio(entry: IntersectionObserverEntry) {
  const {
    intersectionRatio,
    boundingClientRect: { height: targetHeight, width: targetWidth },
    intersectionRect: { height: intersectionHeight, width: intersectionWidth },
  } = entry

  if (intersectionRatio !== 0) return intersectionRatio

  const targetArea = targetWidth * targetHeight
  const intersectionArea = intersectionWidth * intersectionHeight
  return targetArea > 0 ? intersectionArea / targetArea : 0
}

export function requestComponentObserver(
  $el: HTMLElement | ComponentObserverQueryScope,
  options: UniApp.CreateIntersectionObserverOptions &
    RequestComponentObserverOptions,
  callback: WechatMiniprogram.IntersectionObserverObserveCallback
) {
  // 为了摇树优化，不直接引入该polyfill
  initIntersectionObserverPolyfill()
  const root = options.relativeToSelector
    ? $el.querySelector(options.relativeToSelector)
    : null
  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entrie) => {
        callback({
          intersectionRatio: rectifyIntersectionRatio(entrie),
          intersectionRect: normalizeRect(entrie.intersectionRect),
          boundingClientRect: normalizeRect(entrie.boundingClientRect),
          relativeRect: normalizeRect(entrie.rootBounds!),
          time: Date.now(),
          dataset: createDatasetSnapshot(entrie.target as HTMLElement),
          id: entrie.target.id,
        })
      })
    },
    {
      root,
      rootMargin: options.rootMargin,
      threshold: options.thresholds,
    }
  )
  if (options.observeAll) {
    ;(intersectionObserver as any).USE_MUTATION_OBSERVER = true
    const nodeList = $el.querySelectorAll(options.selector!)
    for (let i = 0; i < nodeList.length; i++) {
      intersectionObserver.observe(nodeList[i])
    }
  } else {
    ;(intersectionObserver as any).USE_MUTATION_OBSERVER = false
    // 先查找当前元素是否匹配selector，如果不匹配，则查找子元素中是否匹配
    const el =
      'matches' in $el && $el.matches(options.selector!)
        ? $el
        : $el.querySelector(options.selector!)
    if (!el) {
      console.warn(
        `Node ${options.selector} is not found. Intersection observer will not trigger.`
      )
    } else {
      intersectionObserver.observe(el)
    }
  }
  return intersectionObserver
}
