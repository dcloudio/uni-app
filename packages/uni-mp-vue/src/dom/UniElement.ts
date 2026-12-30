import type { ComponentPublicInstance } from 'vue'
import { isFunction } from '@vue/shared'
import {
  type UniDOMStringMap,
  type UniDOMStringMapSource,
  createUniDOMStringMap,
} from '@dcloudio/uni-shared'
import { UniCSSStyleDeclaration } from './UniCSSStyleDeclaration'
import { UniAnimation } from './UniAnimation'

interface UniElementOptions {
  name: string
  uniTagName?: string
}

// 小程序元素缓存依赖本包实现，避免共享声明引入平台源码。
declare module '@vue/runtime-core' {
  interface ComponentInternalInstance {
    $uniElements: Map<
      string,
      { options?: UniElementOptions; element: UniElement }
    >
    $uniElementIds: Map<string, UniElementOptions>
  }
}

export interface UniElementConstructor {
  new (id: string, tagName: string): UniElement
  $vm: ComponentPublicInstance
}

function createElementQuery(vm: ComponentPublicInstance) {
  const { $mpPlatform, $mpType, $scope } = vm as unknown as {
    $mpPlatform: string
    $mpType: string
    $scope?: { createSelectorQuery?: typeof uni.createSelectorQuery }
  }
  if ($mpPlatform !== 'mp-alipay') {
    return uni.createSelectorQuery().in(vm)
  }
  // 支付宝全局查询会命中其他组件的同名节点，优先在所属原生实例内查询。
  if (isFunction($scope?.createSelectorQuery)) {
    return $scope.createSelectorQuery()
  }
  // 旧基础库的 in 只接受原生 Component，传 Page 会查不到节点。
  const query = uni.createSelectorQuery()
  return $mpType === 'component' && $scope ? query.in($scope) : query
}

let uniElementScrollCommandId = 0

/**
 * event.target、event.currentTarget也是UniElement实例，可能不含id
 */

export class UniElement {
  // 跳过vue的响应式
  __v_skip = true
  id: string
  nodeName: string
  tagName: string
  style: UniCSSStyleDeclaration = new UniCSSStyleDeclaration()
  private _dataset: UniDOMStringMap = createUniDOMStringMap()
  offsetTop = NaN
  offsetLeft = NaN
  scrollTop = NaN
  scrollLeft = NaN
  scrollHeight = NaN
  scrollWidth = NaN
  $vm!: ComponentPublicInstance
  $node?: {
    then: (fn: (node: any) => void) => void
  }

  constructor(id: string = '', name: string = '') {
    this.id = id
    this.tagName = name.toUpperCase()
    this.nodeName = this.tagName
  }

  get uniTagName(): string {
    return this.tagName
  }

  get dataset(): UniDOMStringMap {
    return this._dataset
  }

  set dataset(value: UniDOMStringMapSource | null | undefined) {
    this._dataset = createUniDOMStringMap(value || {})
  }

  scrollTo(options: unknown) {
    if (!this.id) {
      console.warn(`scrollTo is only supported on elements with id`)
      return
    }
    if (this.tagName !== 'SCROLL-VIEW') {
      console.warn(`scrollTo is only supported on scroll-view`)
      return
    }
    const { $mpPlatform, $scope } = this.$vm as ComponentPublicInstance & {
      $mpPlatform: string
      $scope: { setData: (data: Record<string, unknown>) => void }
    }
    if ($mpPlatform === 'mp-alipay') {
      const { top, left } = (options || {}) as {
        top?: number
        left?: number
      }
      const command = {
        commandId: ++uniElementScrollCommandId,
        top,
        left,
      }
      $scope?.setData({
        [`$eR.${this.id}`]: JSON.stringify(command),
      })
      return
    }
    if (this.$node) {
      this.$node.then((node) => {
        node.scrollTo(options)
      })
    } else {
      console.warn(`scrollTo is only supported on scroll-view`)
    }
  }

  getBoundingClientRectAsync(callback) {
    // TODO defineAsyncApi?
    if (callback) {
      if (!this.id) {
        console.warn(
          `getBoundingClientRectAsync is not supported on elements without id`
        )
        try {
          callback.fail?.()
        } catch (error) {
          console.error(error)
        }
        try {
          callback.complete?.()
        } catch (error) {
          console.error(error)
        }
        return
      }
      this._getBoundingClientRectAsync((domRect) => {
        try {
          callback.success?.(domRect)
        } catch (error) {
          console.error(error)
        }
        try {
          callback.complete?.(domRect)
        } catch (error) {
          console.error(error)
        }
      })
      return
    }
    if (!this.id) {
      console.warn(
        `getBoundingClientRectAsync is not supported on elements without id`
      )
      return Promise.reject()
    }
    return new Promise((resolve) => {
      this._getBoundingClientRectAsync(resolve)
    })
  }

  _getBoundingClientRectAsync(callback) {
    const query = createElementQuery(this.$vm)
    query.select('#' + this.id).boundingClientRect()
    query.exec((res) => {
      const node = res[0]
      if (!node) {
        return
      }
      this._fixDomRectXY(node)
      callback(node)
    })
  }

  _fixDomRectXY(node: any) {
    if (node.x == undefined) {
      if (node.width >= 0) {
        node.x = node.left
      } else {
        node.x = node.left - node.width
      }
    }
    if (node.y == undefined) {
      if (node.height >= 0) {
        node.y = node.top
      } else {
        node.y = node.top - node.height
      }
    }
  }

  $onStyleChange(callback: (styles: Record<string, string | null>) => void) {
    this.style.$onChange(callback)
  }

  getAttribute(name: string) {
    if (!this.id) {
      console.warn(
        `getAttribute(${name}) is not supported on UniElement without id`
      )
      return null
    }
    switch (name) {
      case 'id':
        return this.id
      case 'style':
        return this.style.cssText
      default:
        console.warn(
          `getAttribute(${name}) is not supported on UniElement in miniprogram`
        )
        return null
    }
  }

  setAttribute(name: string, value: string) {
    console.warn(
      `Miniprogram does not support UniElement.setAttribute(${name}, value)`
    )
  }

  animate(
    keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
    options?: number | KeyframeAnimationOptions
  ) {
    if (!this.id) {
      throw new Error('animate is only supported on elements with id')
    }
    const root = this.$vm.$root
    const scope = root && root.$scope
    if (!scope) {
      throw new Error(`animate is only supported on elements in page`)
    }

    if (!keyframes) {
      throw new Error('animate keyframes is required')
    }
    const animation = new UniAnimation(this.id, scope, keyframes, options)

    animation.play()
    return animation
  }

  $destroy() {
    if (this.style) {
      // 内置组件的Element可能会被执行两次销毁，因为../helpers/uniElement.ts的SetUniElementIdTagType.BuiltInRootElement会被同时设置到父组件内
      // 子组件和父组件的销毁时，均会调用$destroy
      this.style.$destroy()
      // @ts-expect-error
      this.style = null
    }
  }
}
