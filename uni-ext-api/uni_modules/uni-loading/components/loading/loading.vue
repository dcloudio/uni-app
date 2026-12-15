<template>
  <!-- #ifdef APP-ANDROID || APP-IOS -->

  <!-- #ifdef VUE3-VAPOR -->
  <native-view class="default" @init="onviewinit"></native-view>
  <!-- #endif -->

  <!-- #ifndef VUE3-VAPOR -->
  <uni-loading-element class="default">
    <native-view class="defaultNativeView" @init="onviewinit"></native-view>
  </uni-loading-element>
  <!-- #endif -->

  <!-- #endif -->

  <!-- #ifdef APP-HARMONY -->
  <!-- #ifdef VUE3-VAPOR && APP-HARMONY -->
  <view class="default uni_loading_container">
    <view :id="loadingElementId" :ref="loadingCpp.setElement" class="uni-loading" :loading-color="loadingColor satisfies string"
      change:loading-color="loadingCpp.setColor" :loading-bold="loadingBold satisfies boolean" change:loading-bold="loadingCpp.setBold"></view>
  </view>
  <!-- #endif -->
  <!-- #ifndef VUE3-VAPOR -->
  <uni-loading-element class="default">
    <native-view class="defaultNativeView" @init="onviewinit"></native-view>
  </uni-loading-element>
  <!-- #endif -->
  <!-- #endif -->

  <!-- #ifdef WEB && VUE3-VAPOR -->
  <view class="default __uni_loading_container__" ref="LoadingRef" style="display: flex;">
    <view class="__uni-loading__ __loading-4-3__" :class="{ '__uni-loading__paused': props.paused }" :style="loadingStyle"></view>
  </view>
  <!-- #endif -->

  <!-- #ifdef MP || (WEB && !VUE3-VAPOR) -->
  <uni-loading-element class="default __uni_loading_container__" ref="LoadingRef" style="display: flex;">
    <view class="__uni-loading__ __loading-4-3__" :class="{ '__uni-loading__paused': props.paused }" :style="loadingStyle"></view>
  </uni-loading-element>
  <!-- #endif -->
</template>

<!-- #ifdef VUE3-VAPOR && APP-HARMONY -->
<script module="loadingCpp" lang="cpp" class-name="LoadingPainter" src="../../cppsdk/app-harmony/loading_painter.h"
  namespace="uniappx::loading"></script>
<!-- #endif -->

<script setup lang="ts">
// #ifdef APP-ANDROID || APP-IOS || APP-HARMONY
import { UniLoadingElement } from "@/uni_modules/uni-loading";
// #endif
// #ifdef APP-ANDROID || APP-IOS
import { NativeLoading } from "@/uni_modules/uni-loading";
// #endif
// #ifdef APP-HARMONY
// #ifndef VUE3-VAPOR
import { NativeLoading } from "@/uni_modules/uni-loading";
// #endif
// #endif
// #ifndef APP
import { UniLoadingElement } from './element';
// #endif
// #ifdef WEB
import { ref, reactive, computed } from 'vue'
import { useLoadingStyle } from './useLoadingStyle'
// #endif

const props = withDefaults(defineProps<{
  /**
   * 是否暂停动画
   * @uniPlatform {
     "app": {
      "ios": {
         "unixVaporVer": "5.11"
       },
      "harmony": {
         "unixVaporVer": "5.0"
       }
     }
   }
 */
  paused?: boolean,
  /**
   * 是否加粗线条
   * @uniPlatform {
     "app": {
      "ios": {
         "unixVaporVer": "5.11"
       },
      "harmony": {
         "unixVaporVer": "5.0"
       }
     }
   }
 */
  bold ?: boolean,
	/**
	  * iOS是否采用系统雪花状样式
	  * @uniPlatform {
	    "app": {
	      "ios": {
	        "unixVaporVer": "5.11"
	      }
	    }
	  }
	*/
 iosSpinner ?: boolean
}>(), {
  paused: false,
  bold: false,
  iosSpinner: false
})

defineOptions({
  name: 'loading',
  styleIsolation: 'app-and-page',
  // @ts-ignore
  rootElement: {
    // #ifndef WEB && VUE3-VAPOR
    name: 'uni-loading-element',
    // #endif
    class: UniLoadingElement
  }
});

// #ifdef APP-ANDROID || APP-IOS || APP-HARMONY
const deviceInfo = uni.getDeviceInfo()
const appBaseInfo = uni.getAppBaseInfo()
const configuredAppTheme = appBaseInfo.appTheme ?? 'auto'
const effectiveTheme = ref<string>(configuredAppTheme == 'auto' ? (deviceInfo.osTheme ?? 'light') : configuredAppTheme)
const appThemeChangeId = uni.onAppThemeChange((result: AppThemeChangeResult) => {
  effectiveTheme.value = result.appTheme
})
const defaultLoadingColor = computed<string>(() => {
  return effectiveTheme.value == 'dark' ? '#D1D1D1FF' : '#000000FF'
})
onUnmounted(() => {
  uni.offAppThemeChange(appThemeChangeId)
})
// #endif

// #ifdef WEB
const LoadingRef = ref<HTMLElement | null>(null)
const loadingStyle = reactive(useLoadingStyle(LoadingRef, computed(() => props.bold)))
// #endif

// #ifdef MP
const LoadingRef = ref<HTMLElement | null>(null)
const loadingStyle = reactive({})
// #endif

// #ifdef APP-ANDROID || APP-IOS || APP-HARMONY
// iOS 的ios-spinner 属性需要监听color
// #ifdef APP-IOS
const style = useComputedStyle({
  properties: [
    'color',
    'border-top-color',
    'border-left-color',
    'border-right-color',
    'border-bottom-color'
  ] as string[],
  filterProperties: true
} as UseComputedStyleOptions)
// #endif

// #ifndef APP-IOS
const style = useComputedStyle({
  properties: [
    'border-top-color',
    'border-left-color',
    'border-right-color',
    'border-bottom-color'
  ] as string[],
  filterProperties: true
} as UseComputedStyleOptions)
// #endif

// #ifdef VUE3-VAPOR && APP-HARMONY
function rgba2argb(color: string | null): string | null {
  if (color != null && color.startsWith('#') && color.length == 9) {
    // 将 #RRGGBBAA 转换为 #AARRGGBB
    const alpha = color.substring(7, 9)  // AA
    const rgb = color.substring(1, 7)    // RRGGBB
    return `#${alpha}${rgb}`
  }
  return color
}
// #endif

// border-color 会被解为四个方向的值，取 top 值（哪个方向都一样）vapor 模式下需要转换为 argb 格式
const borderColor = computed<string | null>(() => style.get('border-color')?.toString() ?? style.get('border-top-color')?.toString())
// #ifdef APP-ANDROID || APP-IOS || APP-HARMONY
const resolvedBorderColor = computed<string | null>(() => {
  const value = borderColor.value
  return value != null && value.length > 0 ? value : null
})
// #endif
// ios 增加ios-spinner = true, color 优先级 > border-color, 两个css style 均生效
const color = computed<string | null>(() => style.get('color')?.toString())
const timingFunction = computed<string | null>(() => style.get('animation-timing-function')?.toString())

// #ifdef VUE3-VAPOR && APP-HARMONY
const loadingColor = ref<string>('#FF000000')
const loadingBold = ref<boolean>(false)
const instance = getCurrentInstance()
const loadingElementId = `uni-loading-${instance!.uid}`
const loadingAnimation = shallowRef<UniAnimation | null>(null)

function getPage(): UniPage {
  return instance!.proxy!.$page
}

watchEffect(() => {
  loadingColor.value = rgba2argb(resolvedBorderColor.value ?? defaultLoadingColor.value) ?? defaultLoadingColor.value
  loadingBold.value = props.bold == true
})

onMounted(() => {
  const loadingElement = getPage().getElementById(loadingElementId)
  loadingAnimation.value = loadingElement?.animate(
    [
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(360deg)' }
    ],
    {
      duration: 1333,
      iterations: Infinity,
      easing: 'linear'
    }
  )
  if (props.paused) {
    loadingAnimation.value?.pause()
  }
})

watch(() => props.paused, (paused) => {
  if (paused) {
    loadingAnimation.value?.pause()
  } else {
    loadingAnimation.value?.play()
  }
})

onUnmounted(() => {
  loadingAnimation.value?.cancel()
})
// #endif

// #ifdef APP-ANDROID || APP-IOS
type LoadingState = { nativeLoading : NativeLoading | null }
const loadingState = reactive<LoadingState>({
  nativeLoading: null
})

watchEffect(() => {
  let colorValue = resolvedBorderColor.value
	// #ifdef APP-IOS
	if (color?.value != null && color.value.length > 0 && props.iosSpinner == true) {
		colorValue = color.value
	}
	// #endif

  if (colorValue == null) {
    colorValue = defaultLoadingColor.value
  }
  const width = props.bold ? 'thick' : 'medium'
  loadingState.nativeLoading?.updateStyle(
    colorValue,
    width
  )
})


watchEffect(() => {
  const paused = props.paused
  loadingState.nativeLoading?.updatePaused(paused)
})

// #ifdef APP-IOS
watchEffect(() => {
  const iosSpinner = props.iosSpinner
  loadingState.nativeLoading?.updateIosSpinner(iosSpinner)
})
// #endif

//native-view初始化时触发此方法
const onviewinit = (e : UniNativeViewInitEvent) => {
  //获取UniNativeViewElement 传递给NativeButton对象
  loadingState.nativeLoading = new NativeLoading(e.detail.element);
}

onUnmounted(() => {
  loadingState.nativeLoading?.destroy()
  // 置空引用，避免组件卸载后仍有待执行的 watchEffect 调用到已销毁的原生对象
  loadingState.nativeLoading = null
})
// #endif

// #ifdef APP-HARMONY && !VUE3-VAPOR
type LoadingState = { nativeLoading : NativeLoading | null }
const loadingState = reactive<LoadingState>({
  nativeLoading: null
})

watchEffect(() => {
  const width = props.bold ? 'thick' : 'medium'
  loadingState.nativeLoading?.updateStyle(resolvedBorderColor.value ?? defaultLoadingColor.value, width)
})

watchEffect(() => {
  loadingState.nativeLoading?.updatePaused(props.paused)
})

const onviewinit = (e : UniNativeViewInitEvent) => {
  loadingState.nativeLoading = new NativeLoading(e.detail.element);
}

onUnmounted(() => {
  loadingState.nativeLoading?.destroy()
  // 置空引用，避免组件卸载后仍有待执行的 watchEffect 调用到已销毁的原生对象
  loadingState.nativeLoading = null
})
// #endif
// #endif
</script>
<style>
.default {
  width: 16px;
  height: 16px;
  /* #ifdef WEB || MP */
  /* #ifdef VUE3-VAPOR */
  color: var(--uni-text);
  border-color: currentColor;
  /* #endif */
  /* #ifndef VUE3-VAPOR */
  color: #000;
  /* #endif */
  /* #endif */
}
.defaultNativeView {
  width: 100%;
  height: 100%;
}
/* #ifdef WEB || MP*/
.__uni_loading_container__ {
  justify-content: center;
  align-items: center;
  /* #ifdef MP */
  flex-shrink: 0;
  /* #endif */
}

.__uni-loading__ {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  border-radius: 100%;
  border-width: 1px;
  border-style: solid;
  border-color: transparent;
  transform: translateZ(0);
  image-rendering: -webkit-optimize-contrast;
  image-rendering: crisp-edges;
  animation: k-loading-spin 1.333s infinite;
  animation-timing-function: linear;
}

.__uni-loading__paused {
  animation-play-state: paused;
}

.__loading-4-3__ {
  border-color: inherit;
  border-right-color: transparent !important;
}

@keyframes k-loading-spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}
/* #endif */

/* #ifdef (WEB || MP) && !VUE3-VAPOR */
@media (prefers-color-scheme: dark) {
  /* VDOM 不内置 --uni-text */
  .default {
    color: #d1d1d1;
  }
}
/* #endif */

/* #ifdef VUE3-VAPOR && APP-HARMONY */
.uni_loading_container {
  justify-content: center;
  align-items: center;
}

.uni-loading {
  width: 100%;
  height: 100%;
}
/* #endif */
</style>
