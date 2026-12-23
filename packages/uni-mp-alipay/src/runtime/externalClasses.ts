import { camelize, hasOwn } from '@vue/shared'
import type { ComponentOptions } from 'vue'

export function createVueRuntimeOptions(
  vueOptions: ComponentOptions,
  externalClasses?: string[]
) {
  return externalClasses?.length
    ? Object.assign({}, vueOptions, { externalClasses: undefined })
    : vueOptions
}

function normalizeExternalClass(value: unknown, name: string) {
  if (typeof value !== 'string' || !/(^|\s)-c-/.test(value)) {
    return value
  }

  let result = ''
  for (const token of value.split(/\s+/)) {
    // 上级声明名只留在原生属性中供支付宝追溯。
    if (!/^-[apc]-/.test(token)) continue
    // 只标记一次，避免转发时误用中间组件的同名样式。
    if (token.startsWith('-c-') && !token.startsWith('-c--c-')) {
      result += '-c-'
    }
    result += token + ' '
  }
  return result + '-c-:' + name
}

/**
 * 支付宝 externalClass 的真实值由原生 props 提供，不经过 uP props 缓存。
 * Vue prop 使用驼峰命名，因此优先读取 boxClass，同时兼容平台返回 box-class 的情况。
 */
export function getExternalClassProps(
  nativeProps: Record<string, any>,
  externalClasses?: string[]
) {
  if (!externalClasses?.length) {
    return
  }
  const props: Record<string, any> = {}
  externalClasses.forEach((name) => {
    const camelizedName = camelize(name)
    if (hasOwn(nativeProps, camelizedName)) {
      props[camelizedName] = normalizeExternalClass(
        nativeProps[camelizedName],
        name
      )
    } else if (hasOwn(nativeProps, name)) {
      props[camelizedName] = normalizeExternalClass(nativeProps[name], name)
    }
  })
  return props
}
