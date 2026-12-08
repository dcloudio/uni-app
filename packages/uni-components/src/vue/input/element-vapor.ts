// @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
import { initUniElement } from 'vue'
import { UniViewElement } from '../web-vapor-elements'

// 只提供逻辑类型与公开成员，根节点仍由模板创建，不构造或注册 Custom Element。
export class UniInputElement extends UniViewElement {
  static [Symbol.hasInstance](value: unknown): boolean {
    const el = value as Element | null | undefined
    return (
      (this === UniInputElement &&
        el?.nodeType === 1 &&
        el.hasAttribute('uni-input') &&
        (el.localName === 'input' || value instanceof UniViewElement)) ||
      Function.prototype[Symbol.hasInstance].call(this, value)
    )
  }

  focus(options?: FocusOptions): void {
    this.querySelector('input')?.focus(options)
  }

  get value(): string {
    return this.querySelector('input')!.value
  }

  set value(value: string) {
    this.querySelector('input')!.value = value
  }
}

// 只有带自定义占位节点的外层 div 需要转发 focus/value。
const uniTagName = { value: 'INPUT' }
// 整体标记这段无副作用的初始化，避免类原型读取阻止未使用的组件被裁剪。
const descriptors: PropertyDescriptorMap = /*#__PURE__*/ (() => ({
  focus: Object.getOwnPropertyDescriptor(UniInputElement.prototype, 'focus')!,
  value: Object.getOwnPropertyDescriptor(UniInputElement.prototype, 'value')!,
}))()

export function initInputElement(root: Element) {
  initUniElement(root, uniTagName)
  if (root.localName !== 'input') Object.defineProperties(root, descriptors)
}
