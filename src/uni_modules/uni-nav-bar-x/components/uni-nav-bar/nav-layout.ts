// 窗口坐标中的布局计算；不读取 DOM，也不按设备型号或分辨率分支。
export type NavRect = { left: number; top: number; width: number; height: number }
export type NavCutout = { left: number; top: number; right: number; bottom: number }
export type NavCorner = { radius: number; centerX: number; centerY: number }
export type NavWindow = {
  windowWidth: number
  windowHeight: number
  screenWidth?: number
  screenHeight?: number
  windowTop?: number
  statusBarHeight?: number
  navigationBarHeight?: number
  safeAreaInsets?: { top?: number; right?: number; bottom?: number; left?: number }
  cutoutArea?: NavCutout[] | null
  iosOcclusion?: (NavCutout & { alignedWidth: number | null; alignedHeight?: number | null }) | null
  division?: NavRect[]
  screenCornerMetrics?: {
    topLeft?: NavCorner; topRight?: NavCorner
    bottomLeft?: NavCorner; bottomRight?: NavCorner
  } | null
}
export type NavLayout = {
  placement: 'top' | 'left' | 'right'
  hasDuoLayout: boolean
  sharedTopRow: boolean
  headerTop: number
  titleTop: number | null
  minHeaderHeight: number
  leftInset: number
  rightInset: number
  titleLeft: number
  titleRight: number
  railLeft: number
  railTop: number
  railBottom: number
  railWidth: number
}

function positive(value: number | undefined): number {
  return typeof value == 'number' && Number.isFinite(value) ? Math.max(0, value) : 0
}

function validRect(rect: NavRect): boolean {
  return rect != null && Number.isFinite(rect.left) && Number.isFinite(rect.top) &&
    Number.isFinite(rect.width) && Number.isFinite(rect.height) && rect.width > 0 && rect.height > 0
}

function alignedTitleTop(headerHeight: number, alignedHeight: number): number | null {
  if (alignedHeight <= 0 || alignedHeight > headerHeight) return null
  const top = headerHeight - (alignedHeight + 44) / 2
  return top >= 0 && top + 44 <= headerHeight ? top : null
}

// 标题只使用不跨越保留区域的完整水平区间。
function fitTitle(layout: NavLayout, regions: NavRect[], width: number, offsetY: number): NavLayout {
  let intervals = [{ left: layout.titleLeft, right: width - layout.titleRight }]
  const titleTop = layout.titleTop ?? layout.headerTop
  const titleBottom = titleTop + (layout.titleTop == null ? 52 : 44)
  for (const r of regions) {
    if (!validRect(r)) continue
    if (r.top - offsetY >= titleBottom || r.top + r.height - offsetY <= titleTop) continue
    const next: { left: number; right: number }[] = []
    for (const interval of intervals) {
      if (r.left >= interval.right || r.left + r.width <= interval.left) next.push(interval)
      else {
        if (r.left - 8 > interval.left) next.push({ left: interval.left, right: r.left - 8 })
        if (r.left + r.width + 8 < interval.right) next.push({ left: r.left + r.width + 8, right: interval.right })
      }
    }
    intervals = next
  }
  intervals.sort((a, b) => (b.right - b.left) - (a.right - a.left))
  if (intervals.length == 0) layout.titleRight = width - layout.titleLeft
  else { layout.titleLeft = intervals[0].left; layout.titleRight = width - intervals[0].right }
  return layout
}

// 求内容顶边所在高度的圆角裁剪边界，不将圆角半径当作整页安全区。
function cornerInset(corner: NavCorner | undefined, y: number): number {
  if (!corner) return 0
  const radius = positive(corner.radius)
  if (y >= radius) return 0
  return radius - Math.sqrt(Math.max(0, radius * radius - (radius - y) * (radius - y)))
}

export function resolveNavLayout(info: NavWindow, allowSide: boolean, leftWidth: number, rightWidth: number): NavLayout {
  const width = positive(info.windowWidth)
  const height = positive(info.windowHeight)
  const insets = info.safeAreaInsets ?? {}
  const offsetY = positive(info.windowTop)
  const top = Math.max(0, positive(insets.top) - offsetY, positive(info.statusBarHeight) - offsetY)
  const corners = info.screenCornerMetrics
  // 非全屏窗口不能直接使用屏幕圆角坐标。
  const screenAligned = Math.abs(positive(info.screenWidth) - width) < 1 &&
    Math.abs(positive(info.screenHeight) - height) < 1 && offsetY == 0
  const leftCorner = screenAligned ? corners?.topLeft : undefined
  const rightCorner = screenAligned ? corners?.topRight : undefined
  const cutouts: NavRect[] = []
  if (Array.isArray(info.cutoutArea)) {
    for (const cutout of info.cutoutArea) {
      if (!cutout) continue
      const rect = { left: cutout.left, top: cutout.top, width: cutout.right - cutout.left, height: cutout.bottom - cutout.top }
      if (validRect(rect)) cutouts.push(rect)
    }
  }
  const occlusion = info.iosOcclusion
  const alignedHeight = offsetY == 0 ? positive(occlusion?.alignedHeight ?? undefined) : 0
  const system = occlusion == null ? null : {
    left: occlusion.left, top: occlusion.top,
    width: occlusion.right - occlusion.left, height: occlusion.bottom - occlusion.top
  }
  const systemRect = system != null && validRect(system) ? system : null
  const regions = Array.isArray(info.division) ? info.division.concat(cutouts) : cutouts
  if (systemRect != null) regions.push(systemRect)
  let leftInset = Math.max(positive(insets.left), cornerInset(leftCorner, top)) + 6
  let rightInset = Math.max(positive(insets.right), cornerInset(rightCorner, top)) + 6
  if (!allowSide && systemRect != null) {
    // 固定顶部时，避开与按钮所在行相交的侧边系统区域。
    const r = systemRect
    if (r.top - offsetY < top + 44 && r.top + r.height - offsetY > top) {
      if (r.left <= 1 && r.left + r.width < width / 2) {
        leftInset = Math.max(leftInset, r.left + r.width + 6)
      }
      if (Math.abs(r.left + r.width - width) <= 1 && r.left > width / 2) {
        rightInset = Math.max(rightInset, width - r.left + 6)
      }
    }
  }
  const leftTitleInset = leftInset + positive(leftWidth) + 2
  const rightTitleInset = rightInset + positive(rightWidth) + 2
  const titleInset = Math.max(leftTitleInset, rightTitleInset)
  const canCenterTitle = width - 2 * titleInset >= 44
  const layout: NavLayout = {
    placement: 'top', hasDuoLayout: false, sharedTopRow: false, headerTop: top, titleTop: null, minHeaderHeight: top,
    leftInset, rightInset,
    titleLeft: canCenterTitle ? titleInset : leftTitleInset,
    titleRight: canCenterTitle ? titleInset : rightTitleInset,
    railLeft: 0, railTop: 0, railBottom: height, railWidth: 0
  }
  if (!allowSide || width <= 0 || height <= 0) return fitTitle(layout, regions, width, offsetY)
  // 非对称的顶部系统区域允许共用一行；普通居中刘海不匹配此条件。
  if (top >= 44 && offsetY == 0 && positive(insets.left) == 0 && positive(insets.right) == 0) {
    let availableLeft = 0
    let availableRight = width
    const r = systemRect
    if (r != null && r.left >= 0 && r.left + r.width <= width + 1 && r.top >= 0 && r.top <= 12 &&
        r.height <= top + 1 && r.width > r.height) {
      if (r.left <= 1 && r.left + r.width < width / 2) availableLeft = r.left + r.width
      if (Math.abs(r.left + r.width - width) <= 1 && r.left > width / 2) availableRight = r.left
    }
    if (availableLeft > 0 || availableRight < width) {
      layout.hasDuoLayout = true
      const titleTop = alignedTitleTop(top, alignedHeight)
      const rowTop = titleTop ?? Math.min(top - 44, (top - 44) / 2 + 8)
      const rowLeft = Math.max(availableLeft + 8, cornerInset(leftCorner, rowTop) + 6)
      const rowRight = Math.min(availableRight - 8, width - cornerInset(rightCorner, rowTop) - 6)
      const titleLeft = rowLeft + positive(leftWidth) + 8
      const titleRight = rowRight - positive(rightWidth) - 8
      if (titleRight > titleLeft) {
        layout.sharedTopRow = true
        layout.headerTop = rowTop
        layout.titleTop = titleTop
        layout.leftInset = rowLeft
        layout.rightInset = width - rowRight
        // 默认标题优先相对页面居中；居中空间过窄时改用完整可用区间。
        const centeredHalfWidth = Math.min(width / 2 - titleLeft, titleRight - width / 2)
        if (centeredHalfWidth >= 44) {
          layout.titleLeft = width / 2 - centeredHalfWidth
          layout.titleRight = layout.titleLeft
        } else {
          layout.titleLeft = titleLeft
          layout.titleRight = width - titleRight
        }
        return fitTitle(layout, regions, width, offsetY)
      }
    }
  }
  // 侧栏以系统保留区靠正文的一边定位，使用 Runtime 给出的居中宽度。
  const r = systemRect
  const railWidth = positive(occlusion?.alignedWidth ?? undefined)
  if (r != null && railWidth >= 44 &&
      r.left >= 0 && r.top >= 0 && r.width >= 60 && width - r.width >= 68 && r.height < height / 2 &&
      (r.top <= 12 || Math.abs(r.top + r.height - offsetY - height) <= 12) && r.left + r.width <= width + 1 &&
      (r.left <= 1 || Math.abs(r.left + r.width - width) <= 1)) {
    const isLeft = r.left <= 1
    const railLeft = isLeft ? r.left + r.width - railWidth : r.left
    if (railLeft < 0 || railLeft + railWidth > width) return fitTitle(layout, regions, width, offsetY)
    layout.hasDuoLayout = true
    const isBottom = r.top - offsetY > height / 2
    // 下角遮挡时使用标题区下方、系统区域上方的区间，不能仍把按钮排到区域底部。
    let railTop = isBottom ? Math.max(top, 12 + 44 + 16) + 12 : Math.max(0, r.top + r.height - offsetY) + 12
    let railBottom = height - positive(insets.bottom) - 12
    if (isBottom) railBottom = Math.min(railBottom, r.top - offsetY - 12)
    const bottomCorner = screenAligned ? (isLeft ? corners?.bottomLeft : corners?.bottomRight) : undefined
    if (bottomCorner) railBottom = Math.min(railBottom, positive(bottomCorner.centerY) - offsetY)
    // 其他保留区域可能横穿操作列；只使用不相交的完整区段。
    for (const cut of regions) {
      if (!validRect(cut) || cut.left >= railLeft + railWidth || cut.left + cut.width <= railLeft) continue
      const cutTop = cut.top - offsetY
      const cutBottom = cutTop + cut.height
      if (cutBottom <= railTop || cutTop >= railBottom) continue
      if (cutTop <= railTop) railTop = cutBottom + 12
      else railBottom = cutTop - 12
    }
    if (railBottom - railTop < 100) return fitTitle(layout, regions, width, offsetY)
    layout.placement = isLeft ? 'left' : 'right'
    layout.headerTop = 12
    const windowHeaderHeight = positive(insets.top) + positive(info.navigationBarHeight) - offsetY
    // 旧基座可能没有该字段，或返回通用的 44px，侧边模式保留 82px 顶部占位。
    layout.minHeaderHeight = Math.max(top, 82, windowHeaderHeight)
    layout.titleTop = alignedTitleTop(layout.minHeaderHeight, alignedHeight)
    layout.railLeft = railLeft
    layout.railWidth = railWidth
    layout.railTop = railTop
    layout.railBottom = railBottom
    const titleTop = layout.titleTop ?? layout.headerTop
    layout.titleLeft = isLeft ? railLeft + railWidth + 12 : Math.max(12, cornerInset(leftCorner, titleTop))
    layout.titleRight = isLeft ? Math.max(12, cornerInset(rightCorner, titleTop)) : width - railLeft + 12
    return fitTitle(layout, regions, width, offsetY)
  }
  return fitTitle(layout, regions, width, offsetY)
}
