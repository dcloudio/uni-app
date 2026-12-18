<template>
  <view class="container">
    <view ref="containerRef" class="slider-track"
      <!-- #ifndef WEB -->
      @touchstart="handleTouchStart" @touchmove="handleTouchMove" @touchend="handleTouchEnd" @touchcancel="handleTouchCancel"
      <!-- #endif -->
      <!-- #ifdef WEB -->
      :class="{ 'slider-track-disabled': props.disabled }"
      @pointerdown="handlePointerDown" @pointermove="handlePointerMove" @pointerup="handlePointerUp"
      @pointercancel="handlePointerCancel" @lostpointercapture="handleLostPointerCapture"
      @touchstart="handleWebTouchStart" @touchmove="handleWebTouchMove" @touchend="handleWebTouchEnd"
      @touchcancel="handleWebTouchCancel"
      <!-- #endif -->
    >
      <!-- 背景轨道 -->
      <view flatten ref="backgroundRef" class="slider-track-bg" :class="props.trackClass">
        <!-- 禁用色作为默认样式，外部 class 后置以保证自定义样式可覆盖 -->
        <view flatten ref="fillRef" class="slider-track-fill"
          :class="[props.disabled ? 'slider-track-fill-disabled' : '', props.trackActiveClass]" :style="{ transform: `scaleX(${trackActiveScaleX})` }">
        </view>
      </view>

      <!-- 滑块 -->
      <view flatten ref="handleRef" class="slider-handle-wrapper" style="overflow: visible; align-self: flex-start;z-index: 2;"
        :style="{ width: '100%', transform: `translateX(${thumbTranslateX}%)` }">
        <view flatten
          <!-- #ifdef WEB -->
          :tabindex="props.disabled ? -1 : 0" role="slider" :aria-disabled="props.disabled" aria-orientation="horizontal"
          :aria-valuenow="currentValue" :aria-valuemin="Number.isFinite(props.min) ? props.min : 0" :aria-valuemax="effectiveMax"
          @keydown="handleKeyDown" @keyup="handleKeyUp" @blur="handleThumbBlur" @click="handleThumbClick"
          <!-- #endif -->
          ref="thumbRef" class="slider-handle"
          :class="props.thumbClass"
          :style="{ transform: `translateX(-${thumbTranslateX}%)` }">
        </view>
      </view>
    </view>

    <!-- 显示当前值 -->
    <text flatten v-if="props.showValue" class="slider-value" style="width: 35px;font-size: 14px;align-self: center;margin-left: 5px;white-space: nowrap;">
      {{ currentValue }}
    </text>
  </view>
</template>

<script setup lang="ts">
  import { FORM_KEY, LABEL_KEY, dispatchLabelClick, registerLabelTarget } from '../common.ts'
  import { UniSliderChangeEvent, UniSliderElement } from './global.ts'
  import { ActivatableChild, FormContext, LabelContext } from '../types.ts'

  defineOptions({
    name: 'slider',
    externalClasses: ['track-class', 'track-active-class', 'thumb-class'],
    rootElement: {
      name: 'uni-slider-element',
      class: UniSliderElement
    }
  })
  // Emits 定义
  const emit = defineEmits<{
    'update:modelValue' : [value: number]
    'update:value' : [value: number]
    'change' : [event: UniSliderChangeEvent]
    'changing' : [event: UniSliderChangeEvent]
  }>()

  // Props 类型定义
  type SliderModelModifiers = {
    lazy ?: boolean
  }

  type SliderProps = {
    /**
     * 表单的控件名称，作为键值对的一部分与表单(form组件)一同提交
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "√",
           "unixVer": "4.11",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    name ?: string
    /**
     * slider 最小值
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "√",
           "unixVer": "4.11",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    min ?: number
    /**
     * slider 最大值
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "√",
           "unixVer": "4.11",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    max ?: number
    /**
     * slider 步长，取值必须大于 0，并且可被(max - min)整除
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "√",
           "unixVer": "4.11",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    step ?: number
    /**
     * slider 当前取值
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "√",
           "unixVer": "4.11",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    value ?: number
    /** 双向绑定值，设置时优先于 value */
    modelValue ?: number | null
    /**
     * @internal
    */
    modelModifiers ?: SliderModelModifiers
    /**
     * @internal
    */
    valueModifiers ?: SliderModelModifiers
    /**
     * 是否禁用
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "√",
           "unixVer": "4.11",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    disabled ?: boolean
    /**
     * 是否显示当前 value
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "√",
           "unixVer": "4.11",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    showValue ?: boolean
    /**
     * 滑块左侧已选择部分的线条颜色
     * @defaultValue #007aff
     */
    activeColor ?: string.ColorString
    /** 滑块左侧已选择部分的线条颜色，优先级高于 activeColor
     * @defaultValue #007aff
     * @uniPlatform {
       "app": {
         "ios": {
           "unixVaporVer": "5.41"
         },
         "android": {
           "unixVaporVer": "5.41"
         },
         "harmony": {
           "unixVaporVer": "5.41"
         }
       }
     }
    */
    activeBackgroundColor ?: string.ColorString
    /** 背景条的颜色
     * @defaultValue #e9e9e9
     * @uniPlatform {
       "app": {
         "ios": {
           "unixVaporVer": "5.41"
         },
         "android": {
           "unixVaporVer": "5.41"
         },
         "harmony": {
           "unixVaporVer": "5.41"
         }
       }
     }
    */
    backgroundColor ?: string.ColorString
    /** 滑块的大小，取值范围为 12 到 28，单位为 px；未设置时使用 thumbClass 或默认样式
     * @defaultValue 28
     * @uniPlatform {
       "app": {
         "ios": {
           "unixVaporVer": "5.41"
         },
         "android": {
           "unixVaporVer": "5.41"
         },
         "harmony": {
           "unixVaporVer": "5.41"
         }
       }
     }
    */
    blockSize ?: number | null
    /**
     * 滑块的颜色 (使用foreColor替代)
     * @defaultValue #ffffff
     */
    blockColor ?: string.ColorString
    /** 滑块的颜色
     * @defaultValue #ffffff
     * @uniPlatform {
       "app": {
         "ios": {
           "unixVaporVer": "5.41"
         },
         "android": {
           "unixVaporVer": "5.41"
         },
         "harmony": {
           "unixVaporVer": "5.41"
         }
       }
     }
    */
    foreColor ?: string.ColorString
    /**
     * slider 背景条样式类名
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "x",
           "unixVer": "x",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    trackClass ?: string.ClassString
    /**
     * slider 滑块左侧已选择部分的线条样式类名
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "x",
           "unixVer": "x",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    trackActiveClass ?: string.ClassString
    /**
     * slider 滑块样式类名
     * @uniPlatform {
       "app": {
         "ios": {
           "uniVer": "x",
           "unixVer": "x",
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
         "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    thumbClass ?: string.ClassString
  }

  const attrs = useAttrs()
  const id = attrs.id ?? ''
  let unregisterLabelTarget: (() => void) | null = null

  // Props 定义
  const props = withDefaults(defineProps<SliderProps>(), {
    name: '',
    min: 0,
    max: 100,
    step: 1,
    value: 0,
    modelValue: null,
    disabled: false,
    showValue: false,
    activeBackgroundColor: '',
    backgroundColor: '',
    blockSize: null,
    foreColor: '',
    trackClass: '',
    trackActiveClass: '',
    thumbClass: '',
    // 已废弃
    activeColor: '',
    blockColor: '',
  })

  // Refs
  const containerRef = ref<UniElement | null>(null)
  const backgroundRef = ref<UniElement | null>(null)
  const fillRef = ref<UniElement | null>(null)
  const handleRef = ref<UniElement | null>(null)
  const thumbRef = ref<UniElement | null>(null)

  function setColor(element : UniElement | null, color : string) {
    if (element == null) return
    if (color.length > 0) {
      element.style.setProperty('background-color', color)
    } else {
      element.style.removeProperty('background-color')
    }
  }

  watchEffect(() => {
    setColor(backgroundRef.value, props.backgroundColor)
    setColor(fillRef.value, props.activeBackgroundColor.length > 0 ? props.activeBackgroundColor : props.activeColor)
    setColor(thumbRef.value, props.foreColor.length > 0 ? props.foreColor : props.blockColor)
    const blockSize = props.blockSize
    const thumbEl = thumbRef.value
    if (thumbEl != null) {
      if (blockSize != null && !isNaN(blockSize)) {
        const size = Math.min(Math.max(blockSize, 12), 28)
        thumbEl.style.setProperty('width', size + 'px')
        thumbEl.style.setProperty('height', size + 'px')
        thumbEl.style.setProperty('border-radius', size / 2 + 'px')
      } else {
        thumbEl.style.removeProperty('width')
        thumbEl.style.removeProperty('height')
        thumbEl.style.removeProperty('border-radius')
      }
    }
  })

  // 状态
  const propValue = computed(() : number => props.modelValue ?? props.value)
  const initialValue = propValue.value
  let lastModelValue = initialValue
  let lastValueModel = props.value
  const currentValue = ref(initialValue)
  const isDragging = ref(false)
  let hasPendingValue = false
  // 轨道尺寸缓存
  let trackTravelWidth = 0
  let trackLeft = 0
  let rafId = 0
  let ticking = false
  let cachedDecimalPlaces = -1 // 缓存 step 小数位数，-1表示未缓存
  let cachedStep = props.step // 缓存 step 值，便于检测变化
  let lastValue = 0 // 用于判断是否触发 change
  let latestTouchClientX = 0
  let isTouchActive = false
  // #ifdef WEB
  const thumbTranslateX = ref(0)
  const trackActiveScaleX = ref(0)
  // #endif
  // #ifndef WEB
  let thumbTranslateX = 0
  let trackActiveScaleX = 0
  // #endif

  // 计算有效的最大值（考虑 step）
  const effectiveMax = computed(() : number => {
    const min = Number.isFinite(props.min) ? props.min : 0
    const max = Number.isFinite(props.max) ? props.max : min
    const step = props.step
    const range = max - min
    if (!Number.isFinite(step) || step <= 0 || range <= 0) return min
    return min + Math.floor(range / step) * step
  })

  let _activeStatus : number = 0 // 滑动判断 0:未激活 1:已激活
  let touchStartX = 0 // 触摸起始 X 坐标
  let touchStartY = 0 // 触摸起始 Y 坐标
  const TOUCH_THRESHOLD = 4 // 触摸阈值（像素）
  // 手势开始时缓存，避免首次渲染等待布局测量。
  let thumbOffsetX = 0

  // #ifdef WEB
  let activePointerId = -1
  let pointerTarget : HTMLElement | null = null
  let pointerClientX = 0
  let pointerStartFocus : Element | null = null

  function releasePointerCapture() {
    window.removeEventListener('pointermove', handlePointerMove, true)
    window.removeEventListener('pointerup', handlePointerUp, true)
    window.removeEventListener('pointercancel', handlePointerCancel, true)
    window.removeEventListener('blur', handleWindowBlur)
    const target = pointerTarget
    const pointerId = activePointerId
    activePointerId = -1
    pointerTarget = null
    pointerStartFocus = null
    if (target != null && target.hasPointerCapture(pointerId)) {
      target.releasePointerCapture(pointerId)
    }
  }
  // #endif

  function resetInteractionState() {
    if (rafId != 0) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    ticking = false
    isDragging.value = false
    _activeStatus = 0
    isTouchActive = false
    trackTravelWidth = 0
    thumbOffsetX = 0
    lastValue = currentValue.value
    // #ifdef WEB
    releasePointerCapture()
    // #endif
  }

  function preventDefaultEvent(e : UniTouchEvent) {
    if (e.cancelable) {
      e.preventDefault()
    }
    e.stopPropagation()
  }

  // 双向线性插值函数
  function lerp(start : number, end : number, t : number) : number {
    // 限制 t 的值在 [0, 1] 范围内
    const clampedT = Math.max(0, Math.min(1, t))
    return start * (1 - clampedT) + end * clampedT
  }

  // 获取数字的小数位数
  function getDecimalPlaces(num : number) : number {
    if (!Number.isFinite(num) || num == 0) return 0
    if (cachedStep == num && cachedDecimalPlaces != -1) {
      return cachedDecimalPlaces
    }

    const parts = num.toString().toLowerCase().split('e')
    const decimalIndex = parts[0].indexOf('.')
    const mantissaDecimalPlaces = decimalIndex == -1
      ? 0
      : parts[0].length - decimalIndex - 1
    const exponent = parts.length > 1 ? Number(parts[1]) : 0
    cachedStep = num
    cachedDecimalPlaces = Math.max(0, mantissaDecimalPlaces - exponent)
    return cachedDecimalPlaces
  }

  // 应用步进精度处理
  function applyStepPrecision(value : number) : number {
    let result = value

    if (props.step > 0) {
      result = Math.round(result / props.step) * props.step

      // 根据step的小数位数来toFixed结果
      const decimalPlaces = getDecimalPlaces(props.step)
      if (decimalPlaces > 0) {
        result = parseFloat(result.toFixed(decimalPlaces))
      }
    }

    return result
  }

  function applyVisualPosition(percentage : number, fillScale : number) {
    // #ifdef WEB
    thumbTranslateX.value = percentage * 100
    trackActiveScaleX.value = fillScale
    // #endif
    // #ifndef WEB
    const handleEl = handleRef.value
    if (handleEl != null) {
      handleEl.style.setProperty('transform', `translateX(${percentage * 100}%)`)
    } else {
      thumbTranslateX = percentage * 100
    }
    const thumbEl = thumbRef.value
    if (thumbEl != null) {
      thumbEl.style.setProperty('transform', `translateX(-${percentage * 100}%)`)
    }
    const fillEl = fillRef.value
    if (fillEl != null) {
      fillEl.style.setProperty('transform', `scaleX(${fillScale})`)
    } else {
      trackActiveScaleX = fillScale
    }
    // #endif
  }

  // 核心渲染函数：更新视觉效果
  function renderVisuals(newValue : number) {
    // 1. 边界限制（使用有效最大值）
    const min = Number.isFinite(props.min) ? props.min : 0
    const valueMax = Number.isFinite(effectiveMax.value) ? effectiveMax.value : min
    const visualMax = Number.isFinite(props.max) ? props.max : min
    const clampedValue = Number.isFinite(newValue) ? Math.max(min, Math.min(newValue, valueMax)) : min
    currentValue.value = clampedValue

    // 2. 使用原始 max 计算比例，使未被 step 整除的 max 保留末端空白
    const range = visualMax - min
    const percentage = range > 0 ? (clampedValue - min) / range : 0

    // 3. 填充条缩放比例限制在有效范围内
    const fillScale = Math.max(0, Math.min(1, percentage))

    applyVisualPosition(percentage, fillScale)

  }

  function emitModelValue(value : number, commitLazy : boolean = true) {
    if ((commitLazy || props.modelModifiers?.lazy != true) && value != lastModelValue) {
      lastModelValue = value
      emit('update:modelValue', value)
    }
    if ((commitLazy || props.valueModifiers?.lazy != true) && value != lastValueModel) {
      lastValueModel = value
      emit('update:value', value)
    }
  }

  // 只在交互和表单重置时同步双向绑定，属性回传、布局更新不派发更新事件。
  function updateModelValue(newValue : number, commitLazy : boolean = true) : number {
    renderVisuals(newValue)
    const value = currentValue.value
    // lazy 拖动取消后，显示值可能已是重置值，模型仍需单独同步。
    emitModelValue(value, commitLazy)
    return value
  }

  function cacheTrackGeometry(clientX : number, clientY : number) {
    trackTravelWidth = 0
    trackLeft = 0
    thumbOffsetX = 0
    const containerEl = containerRef.value
    if (containerEl != null) {
      const rect = containerEl.getBoundingClientRect()
      trackTravelWidth = rect.width
      trackLeft = rect.left
    }
    const thumbEl = thumbRef.value
    if (thumbEl != null) {
      const rect = thumbEl.getBoundingClientRect()
      const thumbWidth = rect.width
      trackTravelWidth -= thumbWidth
      thumbOffsetX = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
        ? clientX - rect.left
        : thumbWidth / 2
    }
  }

  // 计算新值
  function calculateValue(clientX : number) : number {
    if (trackTravelWidth <= 0) return currentValue.value

    const containerLeft = trackLeft
    const min = Number.isFinite(props.min) ? props.min : 0
    const max = Number.isFinite(props.max) ? props.max : min
    if (max <= min) return min

    let currentX = clientX - containerLeft - thumbOffsetX

    // 边界检查
    currentX = Math.max(0, Math.min(currentX, trackTravelWidth))

    // 计算比例
    const ratio = currentX / trackTravelWidth

    // 使用线性插值计算实际值
    let newValue = lerp(min, max, ratio)

    // 应用步进精度处理
    newValue = applyStepPrecision(newValue)

    // 确保不超过有效最大值
    newValue = Math.max(min, Math.min(newValue, effectiveMax.value))

    return newValue
  }

  // #ifndef WEB
  // 触摸开始
  function handleTouchStart(e : UniTouchEvent) {
    if (props.disabled == true) {
      return
    }

    // 记录触摸起始位置
    if (e.touches.length > 0) {
      isTouchActive = true
      lastValue = currentValue.value
      // 重置激活状态
      _activeStatus = 0
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
      latestTouchClientX = touchStartX

      cacheTrackGeometry(touchStartX, touchStartY)
    }
  }

  // 触摸结束
  function handleTouchEnd(e : UniTouchEvent) {
    const previousValue = currentValue.value
    const hasSliderInteraction = isTouchActive && _activeStatus != -1
    if (!props.disabled && hasSliderInteraction && e.changedTouches.length > 0) {
      const newValue = calculateValue(e.changedTouches[0].clientX)
      if (newValue != currentValue.value) renderVisuals(newValue)
    }

    const value = currentValue.value
    const changed = !props.disabled && hasSliderInteraction && lastValue !== value
    resetInteractionState()
    // 松手帧回到起点时仍需同步普通绑定；没有 change 则不提交 lazy。
    if (previousValue != value || changed) emitModelValue(value, changed)
    if (changed) emit('change', new UniSliderChangeEvent(value))
  }

  function handleTouchCancel() {
    resetInteractionState()
  }

  // 触摸移动处理
  function handleTouchMove(e : UniTouchEvent) {
    if (props.disabled == true || !isTouchActive) {
      return
    }

    // 如果还未激活，判断是否超过阈值
    if (_activeStatus == 0 && e.touches.length > 0) {
      const deltaX = Math.abs(e.touches[0].clientX - touchStartX)
      const deltaY = Math.abs(e.touches[0].clientY - touchStartY)

      // 判断是否超过阈值
      if (deltaX > TOUCH_THRESHOLD || deltaY > TOUCH_THRESHOLD) {
        // 判断是水平滑动还是垂直滑动
        if (deltaX > deltaY) {
          // 水平滑动，激活 slider
          _activeStatus = 1
          isDragging.value = true
        } else {
          // 垂直滑动，不激活 slider，让页面滚动
          _activeStatus = -1
          return
        }
      } else {
        // 未超过阈值，不处理
        return
      }
    }

    // 如果未激活或已判定为垂直滑动，不处理
    if (_activeStatus != 1) {
      return
    }
    if (e.touches.length == 0) {
      return
    }

    preventDefaultEvent(e)
    latestTouchClientX = e.touches[0].clientX

    if (ticking == false) {
      rafId = requestAnimationFrame(() => {
        const newValue = calculateValue(latestTouchClientX)
        if (newValue === currentValue.value) {
          ticking = false
          return
        }
        const value = updateModelValue(newValue, false)
        emit('changing', new UniSliderChangeEvent(value))
        ticking = false
      })
      ticking = true
    }
  }
  // #endif

  // #ifdef WEB
  function focusThumb() {
    if (props.disabled) return
    const element = thumbRef.value as HTMLElement | null
    if (element != null && element.ownerDocument.activeElement !== element) element.focus({ preventScroll: true })
  }

  function handleThumbClick(e : MouseEvent) {
    // label 和辅助技术的 click 没有 pointer 流程；指针点击已在拖动处理中完成聚焦。
    if (e.detail == 0) focusThumb()
  }

  function finishPointerInteraction(clientX : number) {
    if (props.disabled) {
      resetInteractionState()
      return
    }
    const previousValue = currentValue.value
    // 松开可能早于待执行的 rAF，先应用最终位置，清理交互后再同步模型和 change。
    if (_activeStatus != -1) {
      const element = thumbRef.value as HTMLElement | null
      // 手势期间焦点已转给其他控件时，不在松开时将焦点抢回。
      if (element != null && element.ownerDocument.activeElement === pointerStartFocus) focusThumb()
      const newValue = calculateValue(clientX)
      if (newValue != currentValue.value) renderVisuals(newValue)
    }
    const value = currentValue.value
    // 纵向手势已交给页面滚动，期间属性引起的值变化不属于滑块交互。
    const changed = _activeStatus != -1 && lastValue !== value
    // 先结束本轮交互，避免 change 回调内开始的新交互被旧清理覆盖。
    resetInteractionState()
    if (previousValue != value || changed) emitModelValue(value, changed)
    if (changed) emit('change', new UniSliderChangeEvent(value))
  }

  function handlePointerMove(e : PointerEvent) {
    if (e.pointerId != activePointerId || props.disabled == true) {
      return
    }

    // 多键同时按下时，左键释放可能只有 pointermove，没有 pointerup。
    if (e.pointerType == 'mouse' && (e.buttons & 1) == 0) {
      finishPointerInteraction(e.clientX)
      return
    }

    if (_activeStatus == 0) {
      const deltaX = Math.abs(e.clientX - touchStartX)
      const deltaY = Math.abs(e.clientY - touchStartY)
      if (deltaX <= TOUCH_THRESHOLD && deltaY <= TOUCH_THRESHOLD) return
      _activeStatus = deltaX > deltaY ? 1 : -1
    }
    if (_activeStatus != 1) return

    if (e.cancelable) {
      e.preventDefault()
    }
    e.stopPropagation()
    pointerClientX = e.clientX

    if (ticking == false) {
      ticking = true
      const pointerId = activePointerId
      const frameId = requestAnimationFrame(() => {
        if (rafId != frameId) return
        rafId = 0
        ticking = false
        if (activePointerId != pointerId || props.disabled) return
        const newValue = calculateValue(pointerClientX)
        if (newValue === currentValue.value) return
        const value = updateModelValue(newValue, false)
        emit('changing', new UniSliderChangeEvent(value))
      })
      rafId = frameId
    }
  }

  function handlePointerDown(e : PointerEvent) {
    if (props.disabled == true || activePointerId != -1 || !e.isPrimary || e.button != 0) {
      return
    }
    e.stopPropagation()

    lastValue = currentValue.value
    isDragging.value = true
    touchStartX = e.clientX
    touchStartY = e.clientY
    pointerClientX = e.clientX
    _activeStatus = e.pointerType == 'mouse' ? 1 : 0
    activePointerId = e.pointerId
    const thumbEl = thumbRef.value as HTMLElement | null
    pointerStartFocus = thumbEl?.ownerDocument.activeElement ?? null
    pointerTarget = e.currentTarget as HTMLElement
    // 正常拖动使用指针捕获，捕获丢失后才通过窗口监听继续接收手势。
    pointerTarget.setPointerCapture(e.pointerId)
    window.addEventListener('blur', handleWindowBlur)

    cacheTrackGeometry(e.clientX, e.clientY)

    if (e.pointerType == 'mouse') {
      e.preventDefault()
      focusThumb()
    }
  }

  function handlePointerUp(e : PointerEvent) {
    if (e.pointerId != activePointerId || e.button != 0) {
      return
    }
    e.stopPropagation()

    finishPointerInteraction(e.clientX)
  }

  function handlePointerCancel(e : PointerEvent) {
    if (e.pointerId == activePointerId) {
      e.stopPropagation()
      resetInteractionState()
    }
  }

  function handleLostPointerCapture(e : PointerEvent) {
    if (e.pointerId == activePointerId) {
      e.stopPropagation()
      window.addEventListener('pointermove', handlePointerMove, true)
      window.addEventListener('pointerup', handlePointerUp, true)
      window.addEventListener('pointercancel', handlePointerCancel, true)
    }
  }

  function handleWebTouchStart(e : TouchEvent) {
    e.stopPropagation()
  }

  function handleWebTouchMove(e : TouchEvent) {
    e.stopPropagation()
  }

  function handleWebTouchEnd(e : TouchEvent) {
    e.stopPropagation()
  }

  function handleWebTouchCancel(e : TouchEvent) {
    e.stopPropagation()
  }

  const sliderKeys = ['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp', 'Home', 'End', 'PageUp', 'PageDown']
  const pressedSliderKeys = new Set<string>()

  function handleThumbBlur() {
    pressedSliderKeys.clear()
    if (activePointerId == -1) resetInteractionState()
  }

  function handleWindowBlur() {
    pressedSliderKeys.clear()
    resetInteractionState()
  }

  function getKeyboardDecimalPlaces(value : number) : number {
    const parts = value.toString().split('e')
    const fraction = parts[0].split('.')[1] ?? ''
    return Math.max(0, fraction.length - Number(parts[1] ?? '0'))
  }

  function ownsKeyboardEvent(e : KeyboardEvent) : boolean {
    const element = thumbRef.value as HTMLElement | null
    // 只处理滑块本体持有焦点时的按键，不接管其他控件、输入法或组合快捷键。
    return !props.disabled && element != null && e.target === element && e.currentTarget === element &&
      element.ownerDocument.activeElement === element && !e.defaultPrevented && !e.isComposing &&
      !e.altKey && !e.ctrlKey && !e.metaKey && sliderKeys.includes(e.key)
  }

  function handleKeyUp(e : KeyboardEvent) {
    const handled = pressedSliderKeys.delete(e.key)
    const element = thumbRef.value as HTMLElement | null
    // 与实际接管的 keydown 配对，避免修饰键松开顺序改变按键归属。
    if (handled && element != null && e.target === element && e.currentTarget === element) e.stopPropagation()
  }

  function handleKeyDown(e : KeyboardEvent) {
    if (!ownsKeyboardEvent(e)) return
    pressedSliderKeys.add(e.key)
    // 包含边界值未变化的情况，避免祖先 swiper 等组件再次响应同一按键。
    e.preventDefault()
    e.stopPropagation()
    if (isDragging.value || !Number.isFinite(props.step) || props.step <= 0) return

    const min = Number.isFinite(props.min) ? props.min : 0
    let newValue = currentValue.value

    if (e.key == 'ArrowLeft' || e.key == 'ArrowDown') {
      newValue -= props.step
    } else if (e.key == 'ArrowRight' || e.key == 'ArrowUp') {
      newValue += props.step
    } else if (e.key == 'PageUp') {
      newValue += props.step * 10
    } else if (e.key == 'PageDown') {
      newValue -= props.step * 10
    } else if (e.key == 'Home') {
      newValue = min
    } else if (e.key == 'End') {
      newValue = effectiveMax.value
    }

    // 键盘步进相对 min 对齐；同步提交，连续按键不会覆盖，失焦后也没有遗留帧。
    newValue = min + Math.round((newValue - min) / props.step) * props.step
    const precision = Math.min(100, Math.max(getKeyboardDecimalPlaces(min), getKeyboardDecimalPlaces(props.step)))
    newValue = parseFloat(newValue.toFixed(precision))
    newValue = Math.max(min, Math.min(newValue, effectiveMax.value))
    if (newValue === currentValue.value) return
    const value = updateModelValue(newValue)
    emit('change', new UniSliderChangeEvent(value))
  }
  // #endif

  // 窗口resize处理
  function handleResize() {
    // 清除缓存的尺寸，强制重新计算
    trackTravelWidth = 0
    trackLeft = 0
    // 重新渲染当前值
    renderVisuals(currentValue.value)
  }

  // 初始化渲染
  renderVisuals(currentValue.value)

  watch(() : number | null => props.modelValue, (value : number | null) => {
    lastModelValue = value ?? props.value
  })
  watch(() : number => props.value, (value : number) => {
    lastValueModel = value
  })

  watch(propValue, (newValue : number) => {
    // 拖动期间暂缓属性回传，结束后应用父组件的最新修正值。
    if (isDragging.value) {
      hasPendingValue = true
      return
    }
    hasPendingValue = false
    renderVisuals(newValue)
  })

  watch(isDragging, (dragging : boolean) => {
    if (!dragging && hasPendingValue) {
      hasPendingValue = false
      renderVisuals(propValue.value)
    }
  })

  onMounted(() => {
    nextTick(() => {
      // 监听 props 变化
      watch([
        () : number => props.min,
        () : number => props.max
      ], () => {
        renderVisuals(currentValue.value)
      })

      watch(() : number => { return props.step }, () => {
        renderVisuals(currentValue.value)
      })

      watch(() : boolean => props.showValue, () => {
        nextTick(() => setTimeout(handleResize, 10))
      })

      watch(() : boolean => props.disabled, (disabled : boolean) => {
        if (disabled) {
          resetInteractionState()
          // #ifdef WEB
          const element = thumbRef.value as HTMLElement | null
          if (element != null && element.ownerDocument.activeElement === element) element.blur()
          // #endif
        }
      })
    })

    // register with form if available
    const formCtx = inject<FormContext | null>(FORM_KEY, null)
    if (formCtx != null && props.name.length > 0) {
      formCtx.registerField({
        name: props.name,
        getValue: () => currentValue.value,
        reset: () => {
          updateModelValue(initialValue)
        }
      })
    }
    // register with label if available
    const labelCtx = inject<LabelContext | null>(LABEL_KEY, null)
    const target: ActivatableChild = {
      id: id.length > 0 ? id : props.name,
      activate: (event: UniPointerEvent) => {
        const element = thumbRef.value
        if (element != null) dispatchLabelClick(element, event)
      },
      getDisabled: () => props.disabled
    }
    if (labelCtx != null) {
      labelCtx.register(target)
    }
    if (id.length > 0) {
      unregisterLabelTarget = registerLabelTarget(id, target)
    }

    // #ifdef WEB
    // 监听窗口resize
    window.addEventListener('resize', handleResize)
    // #endif
  })

  // 清理
  onUnmounted(() => {
    const formCtx = inject<FormContext | null>(FORM_KEY, null)
    if (formCtx != null && props.name.length > 0) {
      formCtx.unregisterField(props.name)
    }
    const labelCtx = inject<LabelContext | null>(LABEL_KEY, null)
    if (labelCtx != null) {
      if (id.length > 0) {
        labelCtx.unregister(id)
      } else if (props.name.length > 0) {
        labelCtx.unregister(props.name)
      }
    }
    unregisterLabelTarget?.()
    unregisterLabelTarget = null
    resetInteractionState()
  })
  onBeforeUnmount(() => {
    // #ifdef WEB
    resetInteractionState()
    window.removeEventListener('resize', handleResize)
    // #endif
  })
  defineExpose({
    renderVisuals,
    getCurrentValue: (): number => currentValue.value
  })
</script>

<style>
  /* #ifdef WEB */
  slider
  /* #endif */
  /* #ifndef WEB */
  .container
  /* #endif */
  {
    width: 100%;
    flex-direction: row;
    padding: 4px;
    overflow: visible;
  }

  .slider-track {
    position: relative;
    flex: 1;
    align-items: center;
    justify-content: center;
    overflow: visible;
    /* #ifdef WEB */
    cursor: pointer;
    touch-action: pan-y;
    user-select: none;
    /* #endif */
  }

  .slider-track-bg {
    width: 100%;
    border-radius: 2px;
    height: 2px;
    position: absolute;
    z-index: 0;
    background-color: var(--uni-noborder-click-fill);
  }

  .slider-track-fill {
    width: 100%;
    height: 2px;
    background-color: var(--uni-primary-color);
    position: absolute;
    transform-origin: left center;
    z-index: 1;
    border-radius: 2px;
    /* #ifdef WEB */
    will-change: transform;
    /* #endif */
  }

  .slider-handle {
    width: 28px;
    height: 28px;
    border-radius: 14px;
    background-color: #ffffff;
    box-shadow: 0 0 4px rgba(0, 0, 0, 0.2);
    /* #ifdef WEB */
    will-change: transform;
    cursor: grab;
    pointer-events: auto;
    /* #endif */
  }

  .slider-track-fill-disabled {
    background-color: #ccc;;
  }

  .slider-value {
    color: var(--uni-secondary-text);
  }

  /* #ifdef WEB */
  .slider-track-disabled,
  .slider-track-disabled .slider-handle {
    cursor: not-allowed;
  }

  .slider-handle-wrapper {
    pointer-events: none;
  }
  /* #endif */

  /* #ifdef WEB */
  .slider-handle:focus-visible {
    outline: 1px solid var(--uni-primary-focus);
    outline-offset: 1px;
  }
  /* #endif */

</style>
