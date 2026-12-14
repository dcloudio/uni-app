export type TabRect = { left: number; top: number; width: number; height: number }

type TabCutout = { left: number; top: number; right: number; bottom: number }

type TabCorner = { centerX: number; centerY: number; radius: number }

export type TabWindow = {
  windowWidth: number
  windowHeight: number
  windowTop?: number
  screenWidth?: number
  screenHeight?: number
  screenCornerMetrics?: { bottomLeft?: TabCorner; bottomRight?: TabCorner } | null
  safeAreaInsets?: { top?: number; right?: number; bottom?: number; left?: number }
  cutoutArea?: TabCutout[] | null
  iosOcclusion?: (TabCutout & { alignedWidth: number | null }) | null
  division?: TabRect[]
}

export type TabSide = {
  edge: 'left' | 'right'
  left: number
  top: number
  width: number
  expandedLeft: number
  expandedWidth: number
  height: number
  occupied: number
}

export const tabItemHeight = 50
export const tabSideVerticalPadding = 4
const edgeGap = 8
const sideBottomGap = 24
const railCornerRadius = 25
const cornerGap = 4

function usableRect(rect: TabRect): boolean {
  return rect != null && Number.isFinite(rect.left) && Number.isFinite(rect.top) &&
    Number.isFinite(rect.width) && Number.isFinite(rect.height) && rect.width > 0 && rect.height > 0
}

function sideBottomLimit(height: number, corner: TabCorner, outerEdge: number, isLeft: boolean): number {
  const preferredBottom = height - sideBottomGap
  if (corner.radius <= railCornerRadius) return preferredBottom

  // 用展开态外框的圆角计算空间，收起和展开时侧栏的底边一致。
  const railCornerX = isLeft ? outerEdge + railCornerRadius : outerEdge - railCornerRadius
  const dx = Math.max(0, isLeft ? corner.centerX - railCornerX : railCornerX - corner.centerX)
  const radius = Math.max(0, corner.radius - railCornerRadius - cornerGap)
  if (dx > radius) return Math.min(preferredBottom, corner.centerY)
  const cornerBottom = corner.centerY + railCornerRadius + Math.sqrt(radius * radius - dx * dx)
  return Math.min(preferredBottom, cornerBottom)
}

export function resolveTabSide(info: TabWindow, container: TabRect, count: number, navigation: TabRect[]): TabSide | null {
  const { windowWidth: width, windowHeight: height } = info
  if (!Number.isFinite(width) || !Number.isFinite(height) || !usableRect(container) || count < 1 ||
      Math.abs(container.left) > 2 || Math.abs(container.width - width) > 2 ||
      Math.abs(container.top + container.height - height) > 2) return null

  const occlusion = info.iosOcclusion
  const expandedWidth = occlusion?.alignedWidth
  const barWidth = 50
  if (occlusion == null || typeof expandedWidth != 'number' || !Number.isFinite(expandedWidth) ||
      expandedWidth < barWidth) return null
  const rect = { left: occlusion.left, top: occlusion.top,
    width: occlusion.right - occlusion.left, height: occlusion.bottom - occlusion.top }
  if (!usableRect(rect) ||
      rect.width < 60 || width - rect.width < 68 || rect.height >= height / 2 ||
      rect.left < 0 || rect.left + rect.width > width + 1) return null
  const isLeft = rect.left <= 1
  if (!isLeft && Math.abs(rect.left + rect.width - width) > 1) return null
  const expandedLeft = isLeft ? occlusion.right - expandedWidth : occlusion.left
  const expandedRight = expandedLeft + expandedWidth
  if (expandedLeft < edgeGap || expandedRight > width - edgeGap) return null
  // 收起的胶囊在展开框内居中，两种状态的中心线一致。
  const left = expandedLeft + (expandedWidth - barWidth) / 2
  const insets = info.safeAreaInsets ?? {}
  const sideInset = (isLeft ? insets.left : insets.right) ?? 0
  const offsetY = info.windowTop ?? 0
  const systemTop = rect.top - offsetY
  const systemBottom = systemTop + rect.height
  const atBottom = Math.abs(systemBottom - height) <= 12
  if (systemTop > 12 && !atBottom) return null

  const regions: TabRect[] = [rect]
  if (Array.isArray(info.cutoutArea)) {
    for (const cutout of info.cutoutArea) {
      if (!cutout) continue
      const camera = { left: cutout.left, top: cutout.top, width: cutout.right - cutout.left, height: cutout.bottom - cutout.top }
      if (usableRect(camera)) regions.push(camera)
    }
  }
  if (Array.isArray(info.division)) regions.push(...info.division)
  const barHeight = count * tabItemHeight + 2 * tabSideVerticalPadding
  const upper = Math.max(container.top + edgeGap, (insets.top ?? 0) - offsetY + edgeGap,
    atBottom ? container.top + edgeGap : systemBottom + edgeGap)
  let bottom = height - (insets.bottom ?? 0) - edgeGap
  if (info.screenWidth == width && info.screenHeight == height && offsetY == 0) {
    const corner = isLeft ? info.screenCornerMetrics?.bottomLeft : info.screenCornerMetrics?.bottomRight
    // 贴边胶囊位于 Home 指示条的一侧，可按屏幕圆角使用底部安全区内的空间。
    if (corner != null && Number.isFinite(corner.centerX) && Number.isFinite(corner.centerY) &&
        Number.isFinite(corner.radius) && corner.radius >= 0) {
      bottom = sideBottomLimit(height, corner, isLeft ? expandedLeft : expandedRight, isLeft)
    }
  }
  if (atBottom) bottom = Math.min(bottom, systemTop - edgeGap)

  // 侧栏靠下，碰到保留区时整体上移，保留各标签的完整点击区域。
  const blockers = regions.filter(usableRect)
    .map((entry) => ({ ...entry, top: entry.top - offsetY }))
    .concat(navigation)
    .filter((entry) => entry.left < expandedRight && entry.left + entry.width > expandedLeft)
    .sort((a, b) => b.top - a.top)
  for (const blocker of blockers) {
    if (bottom > blocker.top - edgeGap && bottom - barHeight < blocker.top + blocker.height + edgeGap) {
      bottom = blocker.top - edgeGap
    }
  }
  if (bottom - barHeight < upper) return null

  const compactReach = isLeft ? left + barWidth : width - left
  const expandedReach = isLeft ? expandedRight : width - expandedLeft
  return {
    edge: isLeft ? 'left' : 'right', left, top: bottom - barHeight - container.top,
    width: barWidth, expandedLeft, expandedWidth, height: barHeight,
    occupied: Math.max(sideInset, compactReach + edgeGap, expandedReach)
  }
}
