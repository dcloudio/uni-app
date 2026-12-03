import { hasOwn } from '@vue/shared'
import type { ComponentPublicInstance } from 'vue'

function hasExposedProperty(vm: object, key: string) {
  const exposed = (vm as ComponentPublicInstance).$?.exposed
  return exposed != null && hasOwn(exposed, key)
}

export function createUniAppMethodWarningProxy<
  T extends { vm?: object | null }
>(app: T): T {
  return new Proxy(app, {
    get(target, key, receiver) {
      const value = Reflect.get(target, key, receiver)
      if (
        value !== undefined ||
        typeof key !== 'string' ||
        Reflect.has(target, key)
      ) {
        return value
      }

      let method: unknown
      try {
        const vm = target.vm
        if (vm && (Reflect.has(vm, key) || hasExposedProperty(vm, key))) {
          method = Reflect.get(vm, key)
        }
      } catch {
        // 探测 VM 属性时发生的异常不应影响原本的 UniApp 属性访问。
        return value
      }
      if (typeof method === 'function') {
        console.warn(
          `不应直接通过 UniApp 调用方法“${key}”，请改用“getApp().vm?.${key}()”。`
        )
      }
      return value
    },
  })
}
