export function stringCodePointAt(str: string, pos: number): number | null {
  if (pos < 0 || pos >= str.length) {
    return null
  }
  return str.codePointAt(pos) as number
}

export function stringAt(str: string, pos: number): string | null {
  if (pos < -str.length || pos >= str.length) {
    return null
  }
  // 沿用 String.prototype.at 的 UTF-16 码元索引，兼容不支持 at 的浏览器。
  pos = Math.trunc(pos) || 0
  return str[pos < 0 ? str.length + pos : pos] as string
}
