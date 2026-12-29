<template>
  <view>
    <view class="uni-action-sheet_dialog__mask"
      <!-- #ifdef VUE3-VAPOR -->
      :class="maskAnimationClass"
      <!-- #endif -->
      <!-- #ifndef VUE3-VAPOR -->
      :class="{ 'uni-action-sheet_dialog__mask__show': show }"
      <!-- #endif -->
      @click="handleCancel"></view>
    <view <!-- #ifdef WEB -->
      :style="containerStyle"
      <!-- #endif -->
      class="uni-action-sheet_dialog__container"
      <!-- #ifdef VUE3-VAPOR -->
      :class="containerAnimationClass">
      <!-- #endif -->
      <!-- #ifndef VUE3-VAPOR -->
      :class="{ 'uni-action-sheet_dialog__show': show, 'uni-action-sheet_dark__mode': theme == 'dark', 'uni-action-sheet_landscape__mode': isLandscape }">
      <!-- #endif -->
      <view :style="backgroundColor != null ? {backgroundColor} : {}" class="uni-action-sheet_dialog__menu"
        <!-- #ifdef VUE3-VAPOR -->
        :class="{ 'uni-action-sheet_landscape__mode': isLandscape }">
        <!-- #endif -->
        <!-- #ifndef VUE3-VAPOR -->
        :class="{ 'uni-action-sheet_dark__mode': theme == 'dark', 'uni-action-sheet_landscape__mode': isLandscape }">
        <!-- #endif -->
        <template v-if="title">
          <view class="uni-action-sheet_dialog__title border-b"
            <!-- #ifdef VUE3-VAPOR -->
            :class="{ 'uni-action-sheet_landscape__mode': isLandscape }">
            <!-- #endif -->
            <!-- #ifndef VUE3-VAPOR -->
            :class="{ 'uni-action-sheet_dark__mode': theme == 'dark', 'uni-action-sheet_landscape__mode': isLandscape }">
            <!-- #endif -->
            <text :style="titleColor != null ? { color: titleColor } : {}" class="uni-action-sheet_dialog__title__text"
              <!-- #ifndef VUE3-VAPOR -->
              :class="{ 'uni-action-sheet_dark__mode': theme == 'dark' }"
              <!-- #endif -->
              >
              {{ title }}
            </text>
          </view>
          <!-- #ifdef WEB -->
          <view class="divider"
            <!-- #ifndef VUE3-VAPOR -->
            :class="{ 'uni-action-sheet_dark__mode': theme == 'dark' }"
            <!-- #endif -->
            ></view>
          <!-- #endif -->
        </template>
        <!-- #ifdef WEB -->
        <view class="uni-action-sheet_dialog__cell__container"
          :class="{'uni-action-sheet_landscape__mode': isLandscape}">
        <!-- #endif -->
          <!-- #ifdef APP -->
          <scroll-view class="uni-action-sheet_dialog__cell__container"
            :class="{'uni-action-sheet_landscape__mode': isLandscape}">
          <!-- #endif -->
            <template v-for="(item, index) in itemList" :key="index">
            <!-- #ifdef WEB -->
            <view v-if="index !== 0" class="divider"
              <!-- #ifndef VUE3-VAPOR -->
              :class="{ 'uni-action-sheet_dark__mode': theme == 'dark' }"
              <!-- #endif -->
              ></view>
            <!-- #endif -->
              <view class="uni-action-sheet_dialog__cell"
                <!-- #ifdef VUE3-VAPOR -->
                :class="{ 'uni-action-sheet_landscape__mode': isLandscape, 'border-t': index !== 0 }"
                hover-class="uni-action-sheet_dialog__hover"
                <!-- #endif -->
                <!-- #ifndef VUE3-VAPOR -->
                :class="{ 'uni-action-sheet_dark__mode': theme == 'dark', 'uni-action-sheet_landscape__mode': isLandscape, 'border-t': index !== 0 }"
                :hover-class="hoverClass"
                <!-- #endif -->
                @click="handleMenuItemClick(index)">
                <text :style="itemColor != null ? { color: itemColor } : {}" class="uni-action-sheet_dialog__cell__text"
                  <!-- #ifndef VUE3-VAPOR -->
                  :class="{ 'uni-action-sheet_dark__mode': theme == 'dark' }"
                  <!-- #endif -->
                  >
                  {{ item }}
                </text>
              </view>
            </template>
          <!-- #ifdef APP -->
          </scroll-view>
          <!-- #endif -->
        <!-- #ifdef WEB -->
        </view>
        <!-- #endif -->
      </view>
      <view :style="backgroundColor != null ? {backgroundColor} : {}" class="uni-action-sheet_dialog__action"
        <!-- #ifdef VUE3-VAPOR -->
        :class="{ 'uni-action-sheet_landscape__mode': isLandscape }"
        <!-- #endif -->
        <!-- #ifndef VUE3-VAPOR -->
        :class="{ 'uni-action-sheet_dark__mode': theme == 'dark', 'uni-action-sheet_landscape__mode': isLandscape }"
        :hover-class="hoverClass"
        @click="handleCancel"
        <!-- #endif -->
        >
        <text :style="cancelColor != null ? { color: cancelColor } : {}" class="uni-action-sheet_dialog__action__text"
          <!-- #ifdef VUE3-VAPOR -->
          hover-class="uni-action-sheet_dialog__hover"
          @click="handleCancel"
          <!-- #endif -->
          <!-- #ifndef VUE3-VAPOR -->
          :class="{ 'uni-action-sheet_dark__mode': theme == 'dark' }"
          <!-- #endif -->
          >
          {{ cancelText }}
        </text>
      </view>
      <view class="uni-action-sheet_dialog__safe-area"
        <!-- #ifdef WEB -->
        v-if="!isLandscape && popoverLayout == null"
        <!-- #endif -->
        <!-- #ifndef WEB -->
        v-if="!isLandscape"
        <!-- #endif -->
        <!-- #ifdef VUE3-VAPOR -->
        :style="backgroundColor != null ? { height: `${bottomNavigationHeight}px`, backgroundColor } : { height: `${bottomNavigationHeight}px` }"></view>
        <!-- #endif -->
        <!-- #ifndef VUE3-VAPOR -->
        :style="{ height: `${bottomNavigationHeight}px`, backgroundColor: computedBackgroundColor }"></view>
        <!-- #endif -->
      <!-- #ifdef WEB -->
      <view v-if="popoverLayout != null" :style="triangleStyle"
        class="uni-action-sheet_dialog__triangle"
        :class="popoverLayout.above ? 'uni-action-sheet_dialog__triangle--bottom' : 'uni-action-sheet_dialog__triangle--top'"
        />
      <!-- #endif -->
    </view>
  </view>
</template>

<script setup>
  import { getCurrentInstance, reactive, ref, computed } from 'vue'
  import { onLoad, onReady, onResize } from '@dcloudio/uni-app'
  // #ifdef WEB
  import type { Popover } from '../../utssdk/interface.uts'
  // #endif

  const pageInstance = getCurrentInstance()!.proxy!
  const uniPageInstance = pageInstance.$page

  const show = ref(false)
  // #ifdef VUE3-VAPOR
  const isClosing = ref(false)
  const maskAnimationClass = computed((): string => {
    if (isClosing.value) {
      return 'uni-action-sheet_dialog__mask__hide'
    }
    return show.value ? 'uni-action-sheet_dialog__mask__show' : ''
  })
  const containerAnimationClass = computed((): string => {
    const classes : Array<string> = []
    if (isClosing.value) {
      classes.push('uni-action-sheet_dialog__hide')
    } else if (show.value) {
      classes.push('uni-action-sheet_dialog__show')
    }
    if (isLandscape.value) {
      classes.push('uni-action-sheet_landscape__mode')
    }
    return classes.join(' ')
  })
  // #endif
  type I18nCancelText = {
    en: string,
    es: string,
    fr: string,
    zhHans: string,
    zhHant: string
  }
  const i18nCancelText = reactive({
    en: 'Cancel',
    es: 'Cancelar',
    fr: 'Annuler',
    zhHans: '取消',
    zhHant: '取消',
  } as I18nCancelText)
  const readyEventName = ref('')
  const optionsEventName = ref('')
  const successEventName = ref('')
  const failEventName = ref('')
  const title = ref<string | null>(null)
  const itemList = ref<string[]>([])
  const optionCancelText = ref<string | null>(null)
  const titleColor = ref<string | null>(null)
  const itemColor = ref<string | null>(null)
  const cancelColor = ref<string | null>(null)
  const backgroundColor = ref<string | null>(null)
  const language = ref('zhHans')
  // #ifndef VUE3-VAPOR
  const theme = ref('light')
  const appTheme = ref<string | null>(null)
  const hostTheme = ref<string | null>(null)
  // #endif
  const isLandscape = ref(false)
  const bottomNavigationHeight = ref(0)
  const menuItemClicked = ref(false)
  const cancelButtonClicked = ref(false)
  // #ifdef WEB
  const viewport = ref({ width: 0, height: 0, widescreen: false })
  const popover = ref<Popover | null>(null)
  // #endif
  // #ifdef (APP-ANDROID || APP-IOS || APP-HARMONY) && !VUE3-VAPOR
  const appThemeChangeCallbackId = ref(-1)
  // #endif
  // #ifdef WEB
  const fixSize = () => {
    viewport.value = {
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
      widescreen: window.matchMedia('screen and (min-width: 500px) and (min-height: 500px)').matches
    }
  }
  // #endif
  const getCloseAnimationDelay = (): number => {
    // #ifdef VUE3-VAPOR
    // Vapor 动画时长为 150ms，额外预留 30ms 确保退场完成
    return 180
    // #endif
    // #ifndef VUE3-VAPOR
    return 250
    // #endif
  }
  const closeActionSheet = () => {
    // #ifdef VUE3-VAPOR
    if (isClosing.value) {
      return
    }
    isClosing.value = true
    // #endif
    show.value = false
    setTimeout(() => {
      uni.closeDialogPage({
        dialogPage: uniPageInstance
      })
    }, getCloseAnimationDelay())
  }
  const handleMenuItemClick = (tapIndex: number) => {
    menuItemClicked.value = true
    closeActionSheet()
    uni.$emit(successEventName.value, tapIndex)
  }
  const handleCancel = () => {
    cancelButtonClicked.value = true
    closeActionSheet()
    uni.$emit(failEventName.value, {})
  }
  // #ifndef VUE3-VAPOR
  const handleThemeChange = () => {
    if (hostTheme.value != null) {
      theme.value = hostTheme.value
    } else if (appTheme.value != null) {
      theme.value = appTheme.value
    }
  }
  // #endif
  onLoad((options) => {
    readyEventName.value = options['readyEventName']!
    optionsEventName.value = options['optionsEventName']!
    successEventName.value = options['successEventName']!
    failEventName.value = options['failEventName']!
    uni.$on(optionsEventName.value, (data: UTSJSONObject) => {
      itemList.value = data['itemList'] as string[]
      if (data['title'] != null) {
        title.value = data['title'] as string
      }
      if (data['cancelText'] != null) {
        optionCancelText.value = data['cancelText'] as string
      }
      if (data['titleColor'] != null) {
        titleColor.value = data['titleColor'] as string
      }
      if (data['itemColor'] != null) {
        itemColor.value = data['itemColor'] as string
      }
      if (data['cancelColor'] != null) {
        cancelColor.value = data['cancelColor'] as string
      }
      if (data['backgroundColor'] != null) {
        backgroundColor.value = data['backgroundColor'] as string
      }
      // #ifdef WEB
      const anchor = data['popover'] as Popover | null
      popover.value = anchor != null &&
        Number.isFinite(anchor.top) && Number.isFinite(anchor.left) &&
        Number.isFinite(anchor.width) && anchor.width >= 0 &&
        Number.isFinite(anchor.height) && anchor.height >= 0 ? anchor : null
      // #endif
    })
    uni.$emit(readyEventName.value, {})

    const deviceInfo = uni.getDeviceInfo()
    const appInfo = uni.getAppBaseInfo()
    if (appInfo.appLanguage != null) {
      language.value = appInfo.appLanguage
    } else if (deviceInfo.osLanguage != null) {
      language.value = deviceInfo.osLanguage
    }
    // #ifndef VUE3-VAPOR
    const currentAppTheme = appInfo.appTheme
    if (currentAppTheme != null && currentAppTheme != 'auto') {
      appTheme.value = currentAppTheme
      handleThemeChange()
    }
    const currentOsTheme = deviceInfo.osTheme
    if (currentOsTheme != null && appTheme.value == null) {
      appTheme.value = currentOsTheme
      handleThemeChange()
    }
    // #endif
    // #ifdef WEB
    // #ifndef VUE3-VAPOR
    const currentHostTheme = appInfo.hostTheme
    if (currentHostTheme != null) {
      hostTheme.value = currentHostTheme
      handleThemeChange()
    }
    uni.onHostThemeChange((res) => {
      hostTheme.value = res.theme
      handleThemeChange()
    })
    // #endif
    if (popover.value != null) {
      fixSize()
      window.addEventListener('resize', fixSize)
    }

    const locale = uni.getLocale()
    language.value = locale
    uni.onLocaleChange((res) => {
      if (res.locale) {
        language.value = res.locale
      }
    })
    // #endif
    isLandscape.value = deviceInfo.deviceOrientation == 'landscape'
    // #ifdef (APP-ANDROID || APP-IOS || APP-HARMONY) && !VUE3-VAPOR
    appThemeChangeCallbackId.value = uni.onAppThemeChange((res: AppThemeChangeResult) => {
      const callbackAppTheme = res.appTheme
      if (callbackAppTheme != null && callbackAppTheme != 'auto') {
        appTheme.value = callbackAppTheme
        handleThemeChange()
      }
    })
    // #endif
  })
    
  // #ifdef WEB
  const popoverWidth = 300
  const arrowHeight = 6
  const arrowInset = 12
  const popoverLayout = computed(() => {
    const anchor = popover.value
    const { width, height, widescreen } = viewport.value
    if (!widescreen || anchor == null) {
      return null
    }

    const anchorTop = Math.max(0, anchor.top)
    const anchorBottom = Math.min(height, anchor.top + anchor.height)
    const visibleWidth = Math.min(width, anchor.left + anchor.width) - Math.max(0, anchor.left)
    const visibleHeight = anchorBottom - anchorTop
    // An anchor with no visible extent should not leave a detached arrow. Point anchors still work at the edges.
    if (visibleWidth < 0 || visibleHeight < 0 ||
        (visibleWidth == 0 && anchor.width > 0) || (visibleHeight == 0 && anchor.height > 0)) {
      return null
    }

    const availableAbove = anchorTop - arrowHeight
    const availableBelow = height - anchorBottom - arrowHeight
    const above = availableAbove > availableBelow
    const maxHeight = Math.max(availableAbove, availableBelow)
    // Keep enough room for a menu item and, when present, the title.
    if (maxHeight < (title.value ? 96 : 48)) {
      return null
    }

    const center = anchor.left + anchor.width / 2
    const left = Math.max(0, Math.min(center - popoverWidth / 2, width - popoverWidth))
    const arrowLeft = Math.max(arrowInset, Math.min(center - left, popoverWidth - arrowInset))
    return { above, left, arrowLeft, maxHeight, anchorTop, anchorBottom, height }
  })
  const containerStyle = computed((): UTSJSONObject => {
    const layout = popoverLayout.value
    if (layout == null) {
      return {}
    }
    return {
      transform: 'none !important',
      // 箭头位于容器外侧，避免被 view 的默认样式裁剪。
      overflow: 'visible',
      left: `${layout.left}px`,
      top: layout.above ? 'auto' : `${layout.anchorBottom + arrowHeight}px`,
      bottom: layout.above ? `${layout.height - layout.anchorTop + arrowHeight}px` : 'auto',
      '--uni-action-sheet-popover-height': `${layout.maxHeight}px`
    }
  })
  const triangleStyle = computed((): UTSJSONObject => {
    const layout = popoverLayout.value
    if (layout == null) {
      return {}
    }
    const res: UTSJSONObject = { left: `${layout.arrowLeft}px` }
    let borderColor = backgroundColor.value
    // #ifndef VUE3-VAPOR
    borderColor = borderColor ?? (theme.value == 'dark' ? '#2C2C2C' : '#fcfcfd')
    // #endif
    if (borderColor != null) {
      res['border-color'] = layout.above
        ? `${borderColor} transparent transparent transparent`
        : `transparent transparent ${borderColor} transparent`
    }
    return res
  })
  // #endif
  const cancelText = computed((): string => {
    if (optionCancelText.value != null) {
      const res = optionCancelText.value
      return res
    }
    if (language.value.startsWith('en')) {
      return i18nCancelText['en'] as string
    }
    if (language.value.startsWith('es')) {
      return i18nCancelText['es'] as string
    }
    if (language.value.startsWith('fr')) {
      return i18nCancelText['fr'] as string
    }
    if (language.value.startsWith('zhHans')) {
      return i18nCancelText['zhHans'] as string
    }
    if (language.value.startsWith('zhHant')) {
      return i18nCancelText['zhHant'] as string
    }
    return '取消'
  })
  // #ifndef VUE3-VAPOR
  const computedBackgroundColor = computed((): string => {
    return backgroundColor.value ?? (theme.value == 'dark' ? '#2C2C2C' : '#ffffff')
  })
  const hoverClass = computed((): string => {
    return theme.value == 'dark' ? 'uni-action-sheet_dialog__hover__dark__mode' : 'uni-action-sheet_dialog__hover'
  })
  // #endif
  onReady(() => {
    bottomNavigationHeight.value = uniPageInstance.safeAreaInsets.bottom
    // #ifdef APP-ANDROID
    if(bottomNavigationHeight.value == 0){
      const windowInfo = uni.getWindowInfo()
      bottomNavigationHeight.value = windowInfo.safeAreaInsets.bottom
    }
    // #endif
    // #ifdef VUE3-VAPOR
    // 确保隐藏首帧完成提交后再启动关键帧，避免首帧闪烁
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!isClosing.value) {
          show.value = true
        }
      })
    })
    // #endif
    // #ifndef VUE3-VAPOR
    setTimeout(() => {
      show.value = true
    }, 10)
    // #endif
  })
  onResize((_ : OnResizeOptions) => {
    const deviceInfo = uni.getDeviceInfo()
    isLandscape.value = deviceInfo.deviceOrientation == 'landscape'
  })
  onBeforeUnmount(() => {
    if (!menuItemClicked.value && !cancelButtonClicked.value) {
      // 非用户交互导致关闭 actionSheet, 触发 fail 回调
      uni.$emit(failEventName.value, {})
    }
    uni.$off(optionsEventName.value, null)
    uni.$off(readyEventName.value, null)
    uni.$off(successEventName.value, null)
    uni.$off(failEventName.value, null)
    // #ifdef WEB
    window.removeEventListener('resize', fixSize)
    // #endif
    // #ifdef (APP-ANDROID || APP-IOS || APP-HARMONY) && !VUE3-VAPOR
    uni.offAppThemeChange(appThemeChangeCallbackId.value)
    // #endif
  })
</script>

<style>
  .uni-action-sheet_dialog__mask {
    position: fixed;
    z-index: 999;
    top: 0;
    right: 0;
    left: 0;
    bottom: 0;
    opacity: 0;
    /* #ifdef VUE3-VAPOR */
    background-color: var(--uni-sheet-overlay);
		/* #endif */
		/* #ifndef VUE3-VAPOR */
    background-color: rgba(0, 0, 0, 0.55);
		/* #endif */
    /* #ifndef VUE3-VAPOR */
    transition: opacity 0.1s;
    /* #endif */
  }

  /* #ifndef VUE3-VAPOR */
  .uni-action-sheet_dialog__mask__show {
    opacity: 1;
  }
  /* #endif */

  /* #ifdef VUE3-VAPOR */
  .uni-action-sheet_dialog__mask__hide {
    animation: uni-action-sheet-mask-fade-out 0.15s ease-in forwards;
  }

  .uni-action-sheet_dialog__mask__show {
    animation: uni-action-sheet-mask-fade-in 0.15s ease-out forwards;
  }
  /* #endif */

  .uni-action-sheet_dialog__container {
    position: fixed;
    width: 100%;
    left: 0;
    bottom: 0;
    z-index: 999;
    transform: translate(0, 100%);
    /* #ifndef VUE3-VAPOR */
    transition-property: transform;
    transition-duration: 0.15s;
    /* #endif */
    background-color: #f7f7f7;
    border-top-left-radius: 12px;
    border-top-right-radius: 12px;
  }
  .uni-action-sheet_dialog__menu {
    border-top-left-radius: 12px;
    border-top-right-radius: 12px;
    overflow: hidden;
  }

  /* #ifndef VUE3-VAPOR */
  .uni-action-sheet_dialog__container.uni-action-sheet_dialog__show {
    transform: translate(0, 0);
  }
  /* #endif */

  /* #ifdef VUE3-VAPOR */
  .uni-action-sheet_dialog__container.uni-action-sheet_dialog__show {
    animation: uni-action-sheet-slide-in 0.15s ease-out forwards;
  }

  .uni-action-sheet_dialog__container.uni-action-sheet_dialog__hide {
    animation: uni-action-sheet-slide-out 0.15s ease-in forwards;
  }
  /* #endif */

  /* #ifdef VUE3-VAPOR */
  .uni-action-sheet_dialog__action__text,
  /* #endif */
  /* #ifndef VUE3-VAPOR */
  .uni-action-sheet_dialog__action,
  /* #endif */
  .uni-action-sheet_dialog__title,
  .uni-action-sheet_dialog__cell {
    padding: 16px;
  }
	
  /* #ifdef APP */
	.border-t{
		/* #ifdef VUE3-VAPOR */
		border-top: 1px solid var(--uni-separator);
		/* #endif */
		/* #ifndef VUE3-VAPOR */
		border-top: 1px solid #e7e7e8;
		/* #endif */
	}
  /* #ifndef VUE3-VAPOR */
  .border-t.uni-action-sheet_dark__mode {
    border-top-color: #38383b;
  }
  /* #endif */
  .border-b{
    /* #ifdef VUE3-VAPOR */
    border-bottom: 1px solid var(--uni-separator);
    /* #endif */
    /* #ifndef VUE3-VAPOR */
    border-bottom: 1px solid #e7e7e8;
    /* #endif */
  }
  /* #ifndef VUE3-VAPOR */
  .border-b.uni-action-sheet_dark__mode {
    border-bottom-color: #38383b;
  }
  /* #endif */
  /* #endif */

  .uni-action-sheet_dialog__title__text,
  .uni-action-sheet_dialog__cell__text,
  .uni-action-sheet_dialog__action__text {
    line-height: 1.4;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .uni-action-sheet_dialog__action {
    margin-top: 8px;
  }

  .uni-action-sheet_dialog__title__text {
    color: #666666;
  }
  .uni-action-sheet_dialog__cell__text,
  .uni-action-sheet_dialog__action__text {
    /* #ifdef VUE3-VAPOR */
    color: var(--uni-text);
    /* #endif */
    /* #ifndef VUE3-VAPOR */
    color: #000000;
    /* #endif */
  }
  .uni-action-sheet_dialog__menu,
  .uni-action-sheet_dialog__action,
  .uni-action-sheet_dialog__safe-area {
    /* #ifdef VUE3-VAPOR */
    background-color: var(--uni-sheet-bg);
    /* #endif */
    /* #ifndef VUE3-VAPOR */
    background-color: #ffffff;
    /* #endif */
  }

  .uni-action-sheet_dialog__cell__container {
    max-height: 330px;
    /* #ifdef WEB */
    display: block;
    overflow-y: auto;
    scrollbar-width: none;
    /* #endif */
  }

  /* #ifdef VUE3-VAPOR */
  .uni-action-sheet_dialog__hover {
    background-color: var(--uni-pressed-bg);
  }
  /* #endif */
  /* #ifndef VUE3-VAPOR */
  .uni-action-sheet_dialog__hover {
    background-color: #efefef;
  }
  .uni-action-sheet_dialog__hover__dark__mode {
    background-color: #414141;
  }
  /* #endif */
  /* #ifdef WEB */
  .divider{
    height: 1px;
    /* #ifdef VUE3-VAPOR */
    background-color: var(--uni-separator);
    /* #endif */
    /* #ifndef VUE3-VAPOR */
    background-color: #e7e7e8;
    /* #endif */
  }
  /* #ifndef VUE3-VAPOR */
  .divider.uni-action-sheet_dark__mode {
    background-color: #38383b;
  }
  /* #endif */
  /* #endif */

  /* #ifndef VUE3-VAPOR */
  .uni-action-sheet_dialog__container.uni-action-sheet_dark__mode {
    background-color: #1D1E1E;
  }
  .uni-action-sheet_dialog__menu.uni-action-sheet_dark__mode,
  .uni-action-sheet_dialog__action.uni-action-sheet_dark__mode {
    background-color: #2C2C2C;
  }
  .uni-action-sheet_dialog__title__text.uni-action-sheet_dark__mode {
    color: #999999;
  }
  .uni-action-sheet_dialog__cell__text.uni-action-sheet_dark__mode,
  .uni-action-sheet_dialog__action__text.uni-action-sheet_dark__mode {
    color: #ffffff;
  }
  /* #endif */

  /* landscape mode */
  .uni-action-sheet_dialog__container.uni-action-sheet_landscape__mode {
    width: 300px;
    position: fixed;
    left: 50%;
    right: auto;
    top: 50%;
    bottom: auto;
    z-index: 999;
    transform: translate(-50%, -50%);
    border-top-left-radius: 5px;
    border-top-right-radius: 5px;
    border-bottom-left-radius: 5px;
    border-bottom-right-radius: 5px;
    /* #ifdef VUE3-VAPOR */
    animation: none;
    /* #endif */
  }

  .uni-action-sheet_dialog__menu.uni-action-sheet_landscape__mode {
    border-top-left-radius: 5px;
    border-top-right-radius: 5px;
    border-bottom-left-radius: 5px;
    border-bottom-right-radius: 5px;
    box-shadow: 0 0 20px 5px rgba(0, 0, 0, 0.3);
  }

  .uni-action-sheet_dialog__action.uni-action-sheet_landscape__mode {
    display: none;
  }

  .uni-action-sheet_dialog__cell__container.uni-action-sheet_landscape__mode {
    max-height: 260px;
  }

  .uni-action-sheet_dialog__title.uni-action-sheet_landscape__mode,
  .uni-action-sheet_dialog__cell.uni-action-sheet_landscape__mode,
  .uni-action-sheet_dialog__action.uni-action-sheet_landscape__mode {
    padding: 10px 6px;
  }

  /* #ifdef WEB */
  /* #ifdef VUE3-VAPOR */
  .uni-action-sheet_dialog__action__text,
  /* #endif */
  .uni-action-sheet_dialog__menu {
    display: block;
  }

  .uni-action-sheet_dialog__title,
  .uni-action-sheet_dialog__cell,
  .uni-action-sheet_dialog__action {
    display: block;
    text-align: center;
    line-height: 1.4;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .uni-action-sheet_dialog__cell,
  .uni-action-sheet_dialog__action {
    cursor: pointer;
  }

  .uni-action-sheet_dialog__triangle {
    position: absolute;
    width: 0;
    height: 0;
    margin-left: -6px;
    border-style: solid;
  }
  .uni-action-sheet_dialog__triangle--bottom {
    bottom: -6px;
    border-width: 6px 6px 0;
    border-color: #fcfcfd transparent transparent transparent;
  }
  .uni-action-sheet_dialog__triangle--top {
    top: -6px;
    border-width: 0 6px 6px;
    border-color: transparent transparent #fcfcfd transparent;
  }
  /* web wide screen */
  @media screen and (min-width: 500px) and (min-height: 500px) {
    /* #ifdef VUE3-VAPOR */
    .uni-action-sheet_dialog__cell:hover {
      background-color: var(--uni-hover-bg);
    }
    .uni-action-sheet_dialog__cell:active {
      background-color: var(--uni-pressed-bg);
    }
    /* #endif */

    .uni-action-sheet_dialog__mask {
      background: none;
    }

    .uni-action-sheet_dialog__container {
      width: 300px;
      position: fixed;
      left: 50%;
      right: auto;
      top: 50%;
      bottom: auto;
      z-index: 999;
      border-radius: 5px;
      transform: translate(-50%, -50%);
      box-shadow: 0 0 20px 5px rgba(0, 0, 0, 0.3);
    }
    /* #ifdef VUE3-VAPOR */
    .uni-action-sheet_dialog__container.uni-action-sheet_dialog__show,
    .uni-action-sheet_dialog__container.uni-action-sheet_dialog__hide {
      transform: translate(-50%, -50%);
      animation: none;
    }
    /* #endif */
    .uni-action-sheet_dialog__show {
      transform: translate(-50%, -50%) !important;
    }

    .uni-action-sheet_dialog__menu {
      display: flex;
      flex-direction: column;
      max-height: var(--uni-action-sheet-popover-height, none);
      border-radius: 5px;
    }

    .uni-action-sheet_dialog__cell__container {
      flex-shrink: 1;
      min-height: 0;
      max-height: 260px;
    }

    .uni-action-sheet_dialog__action {
      display: none;
    }

    .uni-action-sheet_dialog__title {
      font-size: 15px;
    }

    .uni-action-sheet_dialog__title,
    .uni-action-sheet_dialog__menu > .divider {
      flex-shrink: 0;
    }

    .uni-action-sheet_dialog__title,
    .uni-action-sheet_dialog__cell,
    .uni-action-sheet_dialog__action {
      padding: 10px 6px;
    }
  }
  /* #endif */

  /* #ifdef VUE3-VAPOR */
  @media (prefers-color-scheme: dark) {
    .uni-action-sheet_dialog__container {
      background-color: #1D1E1E;
    }
    .uni-action-sheet_dialog__title__text {
      color: var(--uni-system-gray);
    }
    /* #ifdef WEB */
    .uni-action-sheet_dialog__triangle--bottom {
      border-color: var(--uni-sheet-bg) transparent transparent transparent;
    }
    .uni-action-sheet_dialog__triangle--top {
      border-color: transparent transparent var(--uni-sheet-bg) transparent;
    }
    /* #endif */
  }
  /* #endif */

  /* #ifdef VUE3-VAPOR */
  @keyframes uni-action-sheet-mask-fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes uni-action-sheet-mask-fade-out {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }

  @keyframes uni-action-sheet-slide-in {
    from {
      transform: translate(0, 100%);
    }
    to {
      transform: translate(0, 0);
    }
  }

  @keyframes uni-action-sheet-slide-out {
    from {
      transform: translate(0, 0);
    }
    to {
      transform: translate(0, 100%);
    }
  }
  /* #endif */
</style>
