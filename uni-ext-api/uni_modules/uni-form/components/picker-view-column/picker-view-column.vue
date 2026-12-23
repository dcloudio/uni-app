<template>
  <view class="picker-view-column" ref="rootRef"
    <!-- #ifdef WEB -->
    tabindex="0"
    @keydown="handleKeydown"
    @mousedown="clearKeyboardTarget"
    @touchstart="clearKeyboardTarget"
    @wheel="clearKeyboardTarget"
    <!-- #endif -->
    @click="handleClick"
  >
    <scroll-view ref="scrollViewRef" class="picker-view-scroll" direction="vertical" :show-scrollbar="false" :scroll-with-animation="scrollWithAnimation" @scrollend="onScrollEnd" @scroll="onScroll">
      <view ref="contentRef" :style="{ 'padding-top': containerPaddingPx, 'padding-bottom': containerPaddingPx }">
        <slot></slot>
      </view>
    </scroll-view>
    <view class="uni-picker-view-mask uni-picker-view-mask-top" :class="maskClass" :style="[maskStyle, maskTopStyle]"></view>
    <view class="uni-picker-view-indicator" :class="indicatorClass" :style="indicatorStyle"></view>
    <view class="uni-picker-view-mask uni-picker-view-mask-bottom" :class="maskClass" :style="[maskStyle, maskBottomStyle]"></view>
  </view>
</template>

<script lang="ts" setup>
  import { PICKER_VIEW_KEY } from '../common.ts'
  import { UniPickerViewColumnElement } from './global.ts'
  import { PickerViewContext, PickerViewColumnApi } from '../types.ts'

  defineOptions({
    name: 'picker-view-column',
    // @ts-ignore
    rootElement: {
      class: UniPickerViewColumnElement
    }
  })

  const ctx = inject<PickerViewContext>(PICKER_VIEW_KEY)
  const itemHeight = computed<number>(() => ctx ? ctx.itemHeight() : 50)
  const containerPaddingPx = computed<string>(() => ctx ? ctx.containerPaddingPx() : '50%')
  const maskClass = computed(() => ctx ? ctx.maskClass() : '')
  const indicatorClass = computed(() => ctx ? ctx.indicatorClass() : '')
  const maskTopStyle = computed(() => ctx?.maskTopStyle() ?? '')
  const maskBottomStyle = computed(() => ctx?.maskBottomStyle() ?? '')
  const maskStyle = computed(() => ctx?.maskStyle() ?? '')
  const indicatorStyle = computed(() => ctx?.indicatorStyle() ?? '')

  // selected index for this column, and scrollTop mapping
  const selectedIndex = ref<number>(0)
  const isScrolling = ref(false)
  const scrollViewRef = ref<UniScrollViewElement | null>(null)
  const rootRef = ref<UniElement | null>(null)
  const contentRef = ref<UniElement | null>(null)
  const scrollWithAnimation = ref(false)

  // #ifdef WEB
  let keyboardTargetIndex: number | null = null

  function clearKeyboardTarget() {
    keyboardTargetIndex = null
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.target !== event.currentTarget || event.defaultPrevented ||
        event.altKey || event.ctrlKey || event.metaKey ||
        (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) {
      return
    }
    event.preventDefault()
    const itemCount = contentRef.value?.children.length ?? 0
    if (itemCount === 0 || scrollViewRef.value == null) {
      return
    }
    const step = event.key === 'ArrowUp' ? -1 : 1
    const targetIndex = Math.max(0, Math.min(itemCount - 1, selectedIndex.value + step))
    if (targetIndex === selectedIndex.value) {
      return
    }
    keyboardTargetIndex = targetIndex
    setScrollTop(targetIndex)
    ctx?.onColumnIndexChange(columnIndex, targetIndex)
  }
  // #endif

  const EPSILON = 1

  let isAdjusting = false
  let columnIndex = -1
  // #ifdef APP-IOS
  let clickAdjustTimer : number
  // #endif

  function setScrollTop(idx : number) {
    if (idx < 0) {
      idx = 0
    }
    // #ifdef WEB
    if (keyboardTargetIndex != null && keyboardTargetIndex !== idx) {
      clearKeyboardTarget()
    }
    // #endif
    selectedIndex.value = idx
    const scrollTop = Math.max(0, idx * itemHeight.value)
    scrollViewRef.value?.scrollTo(0, scrollTop)
  }

  function getIndex() : number { return selectedIndex.value }

  const api : PickerViewColumnApi = { setScrollTop, getIndex }

  onMounted(() => {
    if (ctx) {
      columnIndex = ctx.registerColumn(api)
    }
    setTimeout(() => {
      // 首次加载，不开启滚动动画
      scrollWithAnimation.value = true
    }, 100)
  })

  onUnmounted(() => {
    if (ctx) {
      ctx.unregisterColumn(api)
    }
    // #ifdef APP-IOS
    clearTimeout(clickAdjustTimer)
    // #endif
  })

  function onScroll() {
    if (!isScrolling.value) {
      isScrolling.value = true
    }
  }

  function onScrollEnd(e : UniScrollEvent) {
    isScrolling.value = false

    if(isAdjusting) {
      return
    }

    // top may be negative, so we need to clamp it to 0
    const top = Math.max(e.detail.scrollTop, 0)
    // #ifdef WEB
    // A previous animation may finish after another key press. Keep the latest target.
    if (keyboardTargetIndex != null) {
      const itemCount = contentRef.value?.children.length ?? 0
      if (keyboardTargetIndex < itemCount) {
        if (Math.abs(top - keyboardTargetIndex * itemHeight.value) > EPSILON) {
          setScrollTop(keyboardTargetIndex)
        } else {
          clearKeyboardTarget()
        }
        return
      }
      // Linked columns may remove the target item while scrolling.
      clearKeyboardTarget()
    }
    // #endif
    // compute nearest index
    const idx = Math.round(top / itemHeight.value)
    const valueChanged = selectedIndex.value !== idx

    // avoid trigger scrollTo frequently
    if (Math.abs(top - idx * itemHeight.value) > EPSILON) {
      isAdjusting = true;
      setScrollTop(idx);
      setTimeout(() => {
        isAdjusting = false;
      }, 0)
    } else {
      selectedIndex.value = idx
    }

    if (valueChanged) {
      ctx?.onColumnIndexChange(columnIndex, idx)
    }
  }

  function handleClick(e : UniPointerEvent) {
    if (!rootRef.value || !scrollViewRef.value || isScrolling.value) {
      return
    }

    const { top, height } = rootRef.value.getBoundingClientRect()
    // calculate click position relative to container top
    const y = e.clientY - top

    let containerPadding = 0
    const paddingStr = containerPaddingPx.value
    if (paddingStr.includes('%')) {
      containerPadding = (parseFloat(paddingStr) / 100) * height
    } else {
      containerPadding = parseFloat(paddingStr)
    }

    const currentScrollTop = scrollViewRef.value.scrollTop
    // calculate actual position in the content list
    const actualY = y + currentScrollTop - containerPadding
    // calculate target index
    const targetIndex = Math.floor(actualY / itemHeight.value)

    const itemCount = contentRef.value?.children?.length
    // if no any children, skip validation, otherwise validate the index
    const isIndexValid = targetIndex >= 0 && (itemCount ? targetIndex < itemCount : true)

    if (isIndexValid && targetIndex !== selectedIndex.value) {
      // #ifdef APP-IOS
      isAdjusting = true
      ctx?.onColumnIndexChange(columnIndex, targetIndex)
      setTimeout(() => {
        setScrollTop(targetIndex)
      }, 0)
      clearTimeout(clickAdjustTimer)
      clickAdjustTimer = setTimeout(() => {
        isAdjusting = false
      }, 350)
      // #endif
      // #ifndef APP-IOS
      setScrollTop(targetIndex)
      ctx?.onColumnIndexChange(columnIndex, targetIndex)
      // #endif
    }
  }
</script>

<style>
  .picker-view-column {
    flex: 1;
    flex-direction: column;
    position: relative;
    overflow: hidden;
  }

  /* #ifdef WEB */
  .picker-view-column:focus-visible,
  .picker-view-scroll:focus-visible {
    outline: none;
  }

  /* 列和浏览器可置焦的滚动层共用一个焦点框，绘制在渐变遮罩上方。 */
  .picker-view-column:is(:focus-visible, :has(> .picker-view-scroll:focus-visible))::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 4;
    pointer-events: none;
    border: 1px solid var(--uni-primary-focus);
  }
  /* #endif */

  .picker-view-scroll {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    height: 100%;
    z-index: 2;
  }

  .uni-picker-view-mask {
    flex: 1;
    z-index: 3;
    pointer-events: none;
  }

  .uni-picker-view-mask-bottom {
    bottom: 0;
    background-image: linear-gradient(to top, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.6));
  }

  .uni-picker-view-mask-top {
    top: 0;
    background-image: linear-gradient(to bottom, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.6));
  }

  .uni-picker-view-indicator {
    height: 50px;
    border-top-width: 0.5px;
    border-bottom-width: 0.5px;
    border-top-style: solid;
    border-bottom-style: solid;
    border-color: var(--uni-separator);
    background-color: #efeff480;
    z-index: 1;
  }

  @media (prefers-color-scheme: dark) {
    .uni-picker-view-mask-bottom {
      background-image: linear-gradient(to top, rgba(25, 25, 25, 0.95),  rgba(25, 25, 25, 0.6));
    }

    .uni-picker-view-mask-top {
      background-image: linear-gradient(to bottom, rgba(25, 25, 25, 0.95),  rgba(25, 25, 25, 0.6));
    }

    .uni-picker-view-indicator {
      background-color: transparent;
    }
  }
</style>