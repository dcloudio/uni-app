export interface ScrollReachBottomState {
  hasReachBottom: boolean
  lastScrollHeight: number
}

export interface CreateScrollListenerOptions {
  onPageScroll?: (scrollTop: number) => void
  onReachBottom?: () => void
  onReachBottomDistance?: number
  scrollElement?: HTMLElement
  reachBottomState?: ScrollReachBottomState
}
export function disableScrollListener(evt: Event) {
  evt.preventDefault()
}
// 不直接声明为 number，可能跟 node.setTimeout 有冲突
let testReachBottomTimer: ReturnType<typeof setTimeout>
let lastScrollHeight = 0
export function createScrollListener({
  onPageScroll,
  onReachBottom,
  onReachBottomDistance,
  scrollElement,
  reachBottomState = { hasReachBottom: false, lastScrollHeight: 0 },
}: CreateScrollListenerOptions) {
  let ticking = false
  let reachBottomLocking = true
  let elementTestReachBottomTimer: ReturnType<typeof setTimeout>
  let unlockTimer: ReturnType<typeof setTimeout>
  let frame: number | undefined
  let disposed = false
  const isInReachBottomRange = (
    scrollTop: number,
    viewportHeight: number,
    scrollHeight: number
  ) =>
    scrollTop > 0 &&
    scrollHeight > viewportHeight &&
    scrollTop + viewportHeight + onReachBottomDistance! >= scrollHeight

  // 重绑时按当前阈值校正旧状态，由后续滚动派发触底事件。
  if (
    scrollElement?.isConnected &&
    reachBottomState.hasReachBottom &&
    !isInReachBottomRange(
      scrollElement.scrollTop,
      scrollElement.clientHeight,
      scrollElement.scrollHeight
    )
  ) {
    reachBottomState.hasReachBottom = false
  }

  const isReachBottom = () => {
    const { scrollHeight } = scrollElement || document.documentElement
    // 部分浏览器窗口高度变化后document.documentelement.clientheight不会变化，采用window.innerHeight
    const windowHeight = scrollElement
      ? scrollElement.clientHeight
      : window.innerHeight
    const scrollY = scrollElement ? scrollElement.scrollTop : window.scrollY
    const isBottom = isInReachBottomRange(scrollY, windowHeight, scrollHeight)
    // 兼容部分浏览器滚动时scroll事件不触发
    const heightChanged =
      Math.abs(
        scrollHeight -
          (scrollElement ? reachBottomState.lastScrollHeight : lastScrollHeight)
      ) > onReachBottomDistance!
    if (isBottom && (!reachBottomState.hasReachBottom || heightChanged)) {
      if (scrollElement) {
        reachBottomState.lastScrollHeight = scrollHeight
      } else {
        lastScrollHeight = scrollHeight
      }
      reachBottomState.hasReachBottom = true
      return true
    }

    if (!isBottom) {
      reachBottomState.hasReachBottom = false
    }
    return false
  }
  const trigger = () => {
    if (disposed) {
      return
    }
    onPageScroll &&
      onPageScroll(scrollElement ? scrollElement.scrollTop : window.pageYOffset)
    function testReachBottom() {
      if (disposed || !isReachBottom()) {
        return
      }
      onReachBottom && onReachBottom()
      if (!disposed) {
        reachBottomLocking = false
        unlockTimer = setTimeout(function () {
          reachBottomLocking = true
        }, 350)
      }
      return true
    }
    // onPageScroll 中修改页面配置时，旧监听可能已被同步清理。
    if (
      !disposed &&
      onReachBottom &&
      reachBottomLocking &&
      !testReachBottom()
    ) {
      // 解决部分浏览器滚动中js获取窗口高度不准确导致的问题
      if (scrollElement) {
        elementTestReachBottomTimer = setTimeout(testReachBottom, 300)
      } else {
        testReachBottomTimer = setTimeout(testReachBottom, 300)
      }
    }
    ticking = false
  }

  function onScroll() {
    clearTimeout(
      scrollElement ? elementTestReachBottomTimer : testReachBottomTimer
    )
    if (!ticking) {
      frame = requestAnimationFrame(trigger)
    }
    ticking = true
  }
  // 正文滚动与触底共用一帧，切换钩子时只清理已停用的触底任务。
  if (scrollElement) {
    onScroll.updateHooks = (opts: CreateScrollListenerOptions) => {
      if (onReachBottom && !opts.onReachBottom) {
        clearTimeout(elementTestReachBottomTimer)
        clearTimeout(unlockTimer)
        reachBottomLocking = true
      }
      onPageScroll = opts.onPageScroll
      onReachBottom = opts.onReachBottom
      if (opts.reachBottomState) reachBottomState = opts.reachBottomState
    }
  }
  onScroll.dispose = () => {
    disposed = true
    if (frame !== undefined) {
      cancelAnimationFrame(frame)
    }
    clearTimeout(unlockTimer)
    clearTimeout(
      scrollElement ? elementTestReachBottomTimer : testReachBottomTimer
    )
  }
  return onScroll
}
