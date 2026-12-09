// @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
import { initUniElement } from 'vue'
import { UniViewElement } from '../web-vapor-elements'

// 只提供逻辑类型与公开成员，根节点仍由模板创建，不构造或注册 Custom Element。
export class UniTextareaElement extends UniViewElement {
  declare value: string

  static [Symbol.hasInstance](value: unknown): boolean {
    const el = value as Element | null | undefined
    return (
      (this === UniTextareaElement &&
        el?.nodeType === 1 &&
        el.hasAttribute('uni-textarea') &&
        (el.localName === 'textarea' || value instanceof UniViewElement)) ||
      Function.prototype[Symbol.hasInstance].call(this, value)
    )
  }

  focus(options?: FocusOptions): void {
    this.querySelector('textarea')?.focus(options)
  }
}

const uniTagName = { value: 'TEXTAREA' }
// 整体标记这段无副作用的初始化，避免类原型读取阻止未使用的组件被裁剪。
const descriptors: PropertyDescriptorMap = /*#__PURE__*/ (() => ({
  focus: Object.getOwnPropertyDescriptor(
    UniTextareaElement.prototype,
    'focus'
  )!,
}))()

function setValue(this: HTMLElement, value: string) {
  this.querySelector('textarea')!.value = value
}

export function initTextareaElement(root: Element, state: { value: string }) {
  initUniElement(root, uniTagName)
  if (root.localName === 'textarea') return
  Object.defineProperties(root, descriptors)
  // 保留旧 Textarea 的非对称语义：读取组件状态，赋值仅修改 DOM，不触发输入事件。
  // getter 每个实例创建一次；focus 和 setter 共享，并始终访问当前 textarea。
  Object.defineProperty(root, 'value', {
    get: () => state.value,
    set: setValue,
  })
}
