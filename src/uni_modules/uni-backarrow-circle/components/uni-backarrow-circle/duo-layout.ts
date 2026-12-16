export type DuoBackWindow = {
  windowWidth: number
  windowHeight: number
  windowTop?: number
  navigationBarHeight?: number
  safeAreaInsets?: { top?: number; bottom?: number; left?: number; right?: number }
  iosOcclusion?: {
    left: number; top: number; right: number; bottom: number
    alignedWidth: number | null; alignedHeight?: number | null
  } | null
}

export function resolveDuoBackPosition(info: DuoBackWindow, size: number) {
  const { windowWidth, windowHeight, iosOcclusion: region, safeAreaInsets: insets } = info
  const offsetY = info.windowTop ?? 0
  const safeTop = insets?.top ?? 0
  const fullHeaderHeight = Math.max(82, safeTop + (info.navigationBarHeight ?? 0))
  const headerHeight = Math.max(size, fullHeaderHeight - offsetY)
  const alignedHeight = region?.alignedHeight ?? 0
  const centerY = alignedHeight > 0 && alignedHeight <= fullHeaderHeight
    ? fullHeaderHeight - alignedHeight / 2
    : fullHeaderHeight / 2 + 7
  const titleTop = Math.max(0, Math.min(headerHeight - size, centerY - offsetY - size / 2))
  const railWidth = region?.alignedWidth ?? 0

  if (region != null && railWidth >= size) {
    const isLeft = region.left <= 1
    const isRight = Math.abs(windowWidth - region.right) <= 1
    const railLeft = isLeft ? region.right - railWidth : region.left
    const regionTop = region.top - offsetY
    const regionBottom = region.bottom - offsetY
    const isBottom = Math.abs(windowHeight - regionBottom) <= 12
    const railTop = isBottom ? Math.max(headerHeight, safeTop - offsetY) + 12 : Math.max(0, regionBottom) + 12
    const railBottom = isBottom ? regionTop - 12 : windowHeight - (insets?.bottom ?? 0) - 12
    if ((isLeft || isRight) && (regionTop <= 12 || isBottom) &&
        railLeft >= 0 && railLeft + railWidth <= windowWidth && railTop + size <= railBottom) {
      return {
        left: railLeft + (railWidth - size) / 2, top: railTop, headerHeight,
        titleTop,
        contentLeft: isLeft ? region.right + 16 : 0,
        contentRight: isLeft ? 0 : windowWidth - region.left + 16
      }
    }
  }

  const overlapsTopLeft = region != null && region.left <= 1 && region.right < windowWidth / 2 &&
    region.top - offsetY < titleTop + size && region.bottom - offsetY > titleTop
  const left = Math.max(20, insets?.left ?? 0, overlapsTopLeft ? region.right + 8 : 0)
  return { left, top: titleTop, headerHeight, titleTop, contentLeft: 0, contentRight: 0 }
}
