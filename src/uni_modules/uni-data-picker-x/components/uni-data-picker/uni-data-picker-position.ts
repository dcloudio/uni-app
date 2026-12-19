// 仅供组件内部 Web 定位使用；不依赖 DOM，便于覆盖极小视口和越界矩形。
export type DropdownViewport = {
  left: number, top: number, width: number, height: number, layoutHeight: number
}
export type DropdownRect = { left: number, top: number, bottom: number, width: number }
export type DropdownPlacement = {
  left: number, width: number, top: number, bottom: number, maxHeight: number, above: boolean
}

export function getDropdownPlacement(rect : DropdownRect, viewport : DropdownViewport) : DropdownPlacement | null {
  const gap = 4
  const viewportBottom = viewport.top + viewport.height
  if (rect.bottom <= viewport.top || rect.top >= viewportBottom || rect.width <= 0) return null
  const width = Math.min(rect.width, Math.max(0, viewport.width - gap * 2))
  const left = Math.max(viewport.left + gap, Math.min(rect.left, viewport.left + viewport.width - gap - width))
  const top = rect.bottom + gap
  const availableBelow = Math.max(0, viewportBottom - gap - top)
  const availableAbove = Math.max(0, rect.top - gap - (viewport.top + gap))
  const preferredHeight = viewport.height * 0.5
  const above = availableBelow < preferredHeight && availableAbove > availableBelow
  const maxHeight = Math.min(preferredHeight, above ? availableAbove : availableBelow)
  if (width <= 0 || maxHeight <= 0) return null
  return {left, width, top, bottom: viewport.layoutHeight - rect.top + gap, maxHeight, above}
}
