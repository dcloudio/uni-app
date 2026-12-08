import { onBeforeUnmount, ref, watch } from 'vue'
import PageRefresh from './page-refresh/component.vue'
import { usePageRefresh } from './page-refresh'
import { getSafeAreaInsets } from '../../../helpers/safeArea'
import { useBackgroundColorContent } from '../../../helpers/useBackgroundColorContent'

function clearImageError(event: Event) {
  const image = event.target as HTMLImageElement
  if (image.localName === 'img' && image.hasAttribute('uni-image-error')) {
    image.removeAttribute('uni-image-error')
  }
}

function onImageError(this: HTMLElement, event: Event) {
  const image = event.target as HTMLImageElement
  if (
    image.localName === 'img' &&
    image.hasAttribute('uni-image') &&
    !image.hasAttribute('uni-image-error') &&
    (image.getAttribute('src') || image.currentSrc || image.srcset)
  ) {
    image.setAttribute('uni-image-error', '')
    // 首次坏图后才监听 load，在图片自身的业务监听之前恢复显示。
    // TODO: 图片失败后若被 Teleport 移出当前正文，重试成功的 load 不会经过这里，错误标记可能保留。
    this.addEventListener('load', clearImageError, true)
  }
}

// 页面内部直接组合正文，避免仅为传递页面内容而创建组件和通用插槽。
// pageMeta 由 Page 显式传入：合并后不能再通过 inject 读取当前实例自己提供的值。
export default function usePageBody(
  meta: UniApp.PageRouteMeta,
  renderPage: () => JSX.Element,
  options: {
    attrs?: Record<string, any>
    style?: Record<string, any>
    onElement?: (element: HTMLElement | null) => void
  } = {}
) {
  const pageMeta = __UNI_FEATURE_PULL_DOWN_REFRESH__ ? meta : null
  const refreshRef = ref(null)
  const bodyRef = ref<HTMLElement | null>(null)
  const bodyResizeObserver: ResizeObserver | null =
    __NODE_JS__ || typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(resize)
  useBackgroundColorContent(meta, bodyRef)

  function setBodyRef(element: HTMLElement | null) {
    if (__NODE_JS__ || !element) {
      return
    }
    // error 不冒泡，绑定在正文上才能在页面移入 KeepAlive 缓存后继续捕获。
    element.addEventListener('error', onImageError, true)
    bodyRef.value = element
    options.onElement?.(element)
    bodyResizeObserver?.observe(element)
  }

  onBeforeUnmount(() => {
    bodyResizeObserver?.disconnect()
  })

  const _pageRefresh =
    !__NODE_JS__ &&
    __UNI_FEATURE_PULL_DOWN_REFRESH__ &&
    pageMeta &&
    pageMeta.enablePullDownRefresh
      ? usePageRefresh(refreshRef, pageMeta)
      : null
  const pageRefresh = ref<typeof _pageRefresh>(null)
  watch(
    () => pageMeta?.enablePullDownRefresh,
    () => {
      pageRefresh.value = pageMeta?.enablePullDownRefresh ? _pageRefresh : null
    },
    {
      immediate: true,
    }
  )

  function resize() {
    if (__NODE_JS__) {
      return
    }
    const { top, left, right, bottom } = getSafeAreaInsets(bodyRef.value!)
    const vars = {
      '--uni-safe-area-inset-top': `${top}px`,
      '--uni-safe-area-inset-left': `${left}px`,
      '--uni-safe-area-inset-right': `${right}px`,
      '--uni-safe-area-inset-bottom': `${bottom}px`,
    }
    for (const key in vars) {
      bodyRef.value!.style.setProperty(key, vars[key])
    }
  }

  return () => (
    <>
      {__UNI_FEATURE_PULL_DOWN_REFRESH__ &&
        !!pageMeta &&
        !!pageMeta.enablePullDownRefresh && (
          <PageRefresh
            ref={refreshRef}
            data-type={options.attrs?.['data-type']}
            style={
              options.attrs?.['data-type'] ? options.attrs.style : undefined
            }
          ></PageRefresh>
        )}
      <uni-page-body
        {...options.attrs}
        data-page={meta.route}
        data-page-id={meta.id}
        style={[
          options.attrs?.style,
          options.style,
          { overflowY: meta.disableScroll ? 'hidden' : undefined },
        ]}
        ref={setBodyRef}
        {...pageRefresh.value}
      >
        {renderPage()}
      </uni-page-body>
    </>
  )
}
