export function getObservedBorderBoxHeight(entry: ResizeObserverEntry): number {
  const blockSize = entry.borderBoxSize?.[0]?.blockSize
  if (blockSize !== undefined) return blockSize

  const { height } = entry.contentRect
  if (height === 0 && entry.target.getClientRects().length === 0) return 0

  // contentRect 只包含内容区，列表定位需要计入内边距和边框。
  const style = getComputedStyle(entry.target)
  return (
    height +
    parseFloat(style.paddingTop) +
    parseFloat(style.paddingBottom) +
    parseFloat(style.borderTopWidth) +
    parseFloat(style.borderBottomWidth)
  )
}
