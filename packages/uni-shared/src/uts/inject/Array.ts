export function arrayPop<T>(array: T[]): T | null {
  if (array.length === 0) {
    return null
  }
  return array.pop() as T
}

export function arrayShift<T>(array: T[]): T | null {
  if (array.length === 0) {
    return null
  }
  return array.shift() as T
}

export function arrayFind<T>(array: T[], predicate: any): T | null {
  const index = array.findIndex(predicate)
  if (index < 0) {
    return null
  }
  return array[index] as T
}

export function arrayFindLast<T>(array: T[], predicate: any): T | null {
  // Vue 在缺少 findLastIndex 时也会提供代理方法，因此要检查 Array.prototype。
  // 框架没有高频调用，按需检测可识别后加载的 polyfill，并沿用 Vue 代理避免逐项追踪。
  if (typeof Array.prototype.findLastIndex !== 'function') {
    for (let i = array.length - 1; i >= 0; i--) {
      if (predicate(array[i], i, array)) {
        return array[i] as T
      }
    }
    return null
  }
  const index = array.findLastIndex(predicate)
  if (index < 0) {
    return null
  }
  return array[index] as T
}

export function arrayAt<T>(array: T[], index: number): T | null {
  const length = array.length
  if (index < -length || index >= length) {
    return null
  }
  // 兼容没有 Array.prototype.at 的浏览器，先向零取整，再从末尾换算负索引。
  index = Math.trunc(index) || 0
  return array[index < 0 ? length + index : index] as T
}
