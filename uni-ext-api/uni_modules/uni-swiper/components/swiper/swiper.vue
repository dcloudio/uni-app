<template>
	<view
		ref="wrapper"
		class="uni-swiper-wrapper"
		@touchstart="onTouchStart"
		@touchmove="onTouchMove"
		@touchend="onTouchEnd"
		@touchcancel="onTouchEnd"
		<!-- #ifdef WEB -->
		@pointerdown="onPointerDown"
		<!-- #endif -->
		>
		<view
			class="uni-swiper-container"
			:class="vertical ? 'uni-swiper-container_vertical' : 'uni-swiper-container_horizontal'">
			<slot></slot>
		</view>
		<view
			class="uni-swiper-indicator"
			:class="
				vertical
					? 'uni-swiper-indicator_vertical'
					: 'uni-swiper-indicator_horizontal'
			">
			<slot name="indicator"></slot>
			<template v-if="indicatorDots && !hasCustomIndicator">
				<view
					v-for="i in sliderCount"
					:key="i"
					class="uni-swiper-indicator-item"
					:class="[
						indicatorClass,
						{ active: currentIndex == i - 1 },
						{ [indicatorActiveClass]: currentIndex == i - 1 },
					]"
					:style="mergeStyle(currentIndex == i - 1)"
					@touchstart="(e: TouchEvent) => {e.stopPropagation();}"
					@touchmove="(e: TouchEvent) => {e.stopPropagation();e.preventDefault()}"
					@touchend="(e: TouchEvent) => {e.stopPropagation();}"
					@touchcancel="(e: TouchEvent) => {e.stopPropagation();}"
					<!-- #ifdef WEB -->
					@pointerdown="stopPointerEvent"
					@pointermove="stopPointerMoveEvent"
					@pointerup="stopPointerEvent"
					@pointercancel="stopPointerEvent"
					tabindex="0"
					@keydown="onIndicatorKeydown"
					<!-- #endif -->
					@click="handleIndicatorClick(i - 1)">
				</view>
			</template>
		</view>
	</view>
</template>

<script setup lang="ts">
import { UniSwiperChangeEventDetail, UniSwiperChangeEvent, UniSwiperTransitionEventDetail, UniSwiperTransitionEvent,  UniSwiperAnimationFinishEvent, ContainerSize } from './types.ts'
import { parsePxRpx, getDirection } from './utils.ts'

import {
	UniSwiperElement,
} from "./index.ts";

defineOptions({
	name: 'swiper',
	rootElement: {
		class: UniSwiperElement
	},
	externalClasses: ['indicator-class', 'indicator-active-class']
})

type UniSwiperProps = {
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	vertical?: boolean | string
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	current?: number
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	circular?: boolean | string
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	autoplay?: boolean | string
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	interval?: number
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	duration?: number
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	easingFunction?: string
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	previousMargin?: string
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	nextMargin?: string
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	disableTouch?: boolean | string
	/**
	* 控制是否回弹效果
	* @uniPlatform {
		"app": {
			"ios": {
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
	disableBounce?: boolean | string
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	indicatorDots?: boolean | string
	/**
	* 指示点绑定的 class
	* @uniPlatform {
		"app": {
			"ios": {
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
	indicatorClass?: string.ClassString
	/**
	* 当前选中的指示点绑定的 class
	* @uniPlatform {
		"app": {
			"ios": {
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
	indicatorActiveClass?: string.ClassString
	/**
	* 指示点样式
	* @uniPlatform {
		"app": {
			"ios": {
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
	indicatorStyle?: string
	/**
	* 当前选中的指示点样式
	* @uniPlatform {
		"app": {
			"ios": {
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
	indicatorActiveStyle?: string
	/**
	* 自动高度。设置为 true 时，swiper 高度会随当前 item 的高度变化而变化。
	* @uniPlatform {
		"app": {
			"ios": {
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
	autoHeight?: boolean | string
	/**
	* @uniPlatform {
		"app": {
			"ios": {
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
	currentItemId?: string
}

const props = withDefaults(defineProps<UniSwiperProps>(), {
	vertical: false,
	circular: false,
	autoplay: false,
	interval: 3000,
	duration: 500,
	easingFunction: 'default',
	previousMargin: '0px',
	nextMargin: '0px',
	disableTouch: false,
	disableBounce: false,
	indicatorDots: false,
	indicatorClass: '',
	indicatorActiveClass: '',
	indicatorStyle: '',
	indicatorActiveStyle: '',
	autoHeight: false,
})

const emit = defineEmits<{
	change : [event: UniSwiperChangeEvent]
	transition : [event: UniSwiperTransitionEvent]
	animationfinish : [event: UniSwiperAnimationFinishEvent]
}>()

const wrapper = ref<UniElement | null>(null)
const currentIndex = ref(0)
const sliderCount = ref(0)
const animating = ref(false)
const autoPlayTimer = ref(0)

let resizeObserver: UniResizeObserver | null = null
let observedContent: UniElement | null = null
let intersectionObserver: IntersectionObserver | null = null
let swiperVisible = true
// 在 setup 顶层捕获组件实例，供 createIntersectionObserver 限定查询范围
const swiperInstance = getCurrentInstance()

// 滑动方向判断的常量配置
const TOUCH_MOVE_THRESHOLD = 5  // 最小移动距离阈值（px）
const DIRECTION_LOCK_THRESHOLD = 5  // 方向锁定的最小距离（px）

let translate_value = 0

let
touchStartX = 0,
touchStartY = 0,
touchStartTime = 0,
dragging = false,
touchMoving = false,
activeTouchId = -1,
touchStartTranslate = 0,
gestureStartTranslate = 0,
prevMargin = parsePxRpx(props.previousMargin),
nextMargin = parsePxRpx(props.nextMargin),
sliderItemSize = 0,
firstSliderPosition = 'start',
lastSliderPosition = 'end',
maxTranslate = 0,
minTranslate = 0,
initHasFixedHeight = false,
initd = false,
animationFrameId = 0,
animationStartTranslate = 0,
animationTargetTranslate = 0,
lastAnimationTranslate = 0, // 记录动画执行过程中的视觉 translate 值
animationStartTime = 0,
animationSource = '',  // 记录动画触发来源
sequenceStartTranslate = 0,  // 滑动序列开始时的 translate 值
sequenceStartX = 0,  // 滑动序列开始时的 X 坐标
sequenceStartY = 0,  // 滑动序列开始时的 Y 坐标
touchDirectionLocked = false,  // 是否已锁定滑动方向
touchDirection = '',  // 锁定的滑动方向: 'horizontal' | 'vertical' | ''
needInitAfterAnimate = false,
touchInterruptedAnimation = false,
lastSliderCount = 0,
lastSliderItemSize = 0,
destroyFlag = false

const slots = useSlots()
const hasCustomIndicator = computed(() : boolean => {
	return slots['indicator'] != null
})

function updateContainerTransform() {
	if (destroyFlag) return
	if (swiperContainer == null) return
	const offset = translate_value + prevMargin
	if (props.vertical) {
		swiperContainer!.style.setProperty('transform', `translateY(${offset}px)`)
	} else {
		swiperContainer!.style.setProperty('transform', `translateX(${offset}px)`)
	}
}

function setItemTransform(item: UniElement, offset: number) {
	if (destroyFlag) return
	if (props.vertical) {
		item.style.setProperty('transform', `translateY(${offset}px)`)
	} else {
		item.style.setProperty('transform', `translateX(${offset}px)`)
	}
}

function updateItemPositions() {
	if (sliders == null) return

	for (let i = 0; i < sliders.length; i++) {
		const item = sliders[i]
		const baseOffset = i * sliderItemSize
		// 恢复默认位置
		setItemTransform(item, baseOffset)
	}
	// 重置循环状态变量，确保与 transform 偏移同步
	firstSliderPosition = 'start'
	lastSliderPosition = 'end'
}

const isMarginAndMultipleSliders = computed(() => {
	return (prevMargin > 0 || nextMargin > 0) && sliderCount.value > 2
})

let sliders:UniElement[] | null = null
let swiperContainer:UniElement | null = null

const getSliders = () : UniElement[] | null => {
	const wrapperEl = wrapper.value
	if (wrapperEl == null) return null

	const container = wrapperEl.querySelector('.uni-swiper-container')
	if (container == null) return null
	swiperContainer = container
	const sliders = container.children;
	if (sliders == null || sliders.length == 0) return null
	return sliders
}

const mergeStyle = (isActive : boolean) : string => {
	let style = props.indicatorStyle
	if (isActive && props.indicatorActiveStyle.length > 0) {
		style = style.length > 0 ? style + '; ' + props.indicatorActiveStyle : props.indicatorActiveStyle
	}
	return style
}

type SwipePoint = {
	id: number
	pageX: number
	pageY: number
}

type SwipeEvent = {
	stopPropagation: () => void
	preventDefault: () => void
}

function findTouchByIdentifier(touches : Touch[], identifier : number) : Touch | null {
	for (let i = 0; i < touches.length; i++) {
		const touch = touches[i]
		if (touch.identifier == identifier) {
			return touch
		}
	}
	return null
}

function getStartTouch(e : TouchEvent) : Touch | null {
	if (e.changedTouches.length > 0) {
		return e.changedTouches[0]
	}
	if (e.touches.length > 0) {
		return e.touches[0]
	}
	return null
}

function getActiveTouch(e : TouchEvent) : Touch | null {
	if (activeTouchId < 0) {
		return null
	}
	let touch = findTouchByIdentifier(e.changedTouches, activeTouchId)
	if (touch != null) {
		return touch
	}
	return findTouchByIdentifier(e.touches, activeTouchId)
}

function handoffActiveTouch(touch : SwipePoint) {
	activeTouchId = touch.id
	touchStartX = touch.pageX
	touchStartY = touch.pageY
	touchStartTranslate = translate_value
}

function stopAnimationFrame() {
	if (animationFrameId > 0) {
		cancelAnimationFrame(animationFrameId)
		animationFrameId = 0
	}
}

function getEasingProgress(progress : number) : number {
	// 根据 easingFunction 计算实际进度
	// 这里简化处理，使用 ease-out 曲线
	// 如果需要精确匹配 CSS 的 easing，可以使用 bezier 曲线
	if (props.easingFunction === 'linear') {
		return progress
	}
	// 默认使用 ease-out 效果
	return 1 - Math.pow(1 - progress, 2)
}

function dispatchTransitionEvent(offset : number) {
  // 发送累积的偏移量
  const accumulatedDx = props.vertical ? 0 : -offset
  const accumulatedDy = props.vertical ? -offset : 0
  emit('transition', new UniSwiperTransitionEvent(accumulatedDx, accumulatedDy))
}

function getInterruptedTranslate() : number {
	if (!isSupportCircular()) {
		return lastAnimationTranslate
	}

	const stableMinTranslate = -(sliderCount.value - 1) * sliderItemSize
	if (lastAnimationTranslate <= 0 && lastAnimationTranslate >= stableMinTranslate) {
		return lastAnimationTranslate
	}

	return -(currentIndex.value * sliderItemSize)
}

function animateSlide() {
	if (destroyFlag) {
		animating.value = false
		stopAnimationFrame()
		return
	}

	if (!animating.value) {
		stopAnimationFrame()
		return
	}

	// 计算时间进度
	const now = Date.now()
	const elapsed = now - animationStartTime
	let timeProgress = elapsed / props.duration

	// 检查动画是否完成
	if (timeProgress >= 1) {
		// 动画完成，设置最终位置
		timeProgress = 1
		translate_value = animationTargetTranslate
		lastAnimationTranslate = animationTargetTranslate
		updateContainerTransform()

		// 发送最后一次 transition 事件
		dispatchTransitionEvent(animationTargetTranslate - sequenceStartTranslate)

		// 触发动画完成事件
		emit('animationfinish', new UniSwiperAnimationFinishEvent(currentIndex.value, animationSource, getItemIdByIndex(currentIndex.value)))

		// 清理状态
		animating.value = false
		stopAnimationFrame()
		resetSlidersPosition()
		if (needInitAfterAnimate) { init() }
		nextTick(() => {
			if (initd && !destroyFlag) {
				init()
			}
		})

		// 重置序列起始点
		sequenceStartTranslate = translate_value
		animationSource = ''

		return
	}

	// 应用缓动函数
	const easedProgress = getEasingProgress(timeProgress)

	// 根据进度计算当前的 translate 值并直接更新
	const currentAnimationTranslate = animationStartTranslate + (animationTargetTranslate - animationStartTranslate) * easedProgress

	// 直接更新 translate 值，驱动视图更新
	translate_value = currentAnimationTranslate
	lastAnimationTranslate = currentAnimationTranslate
	updateContainerTransform()

	// 计算从序列开始到现在的总偏移量
	const totalTranslateChange = currentAnimationTranslate - sequenceStartTranslate
	// 发送累积的偏移量
	dispatchTransitionEvent(totalTranslateChange)

	// 继续下一帧
	animationFrameId = requestAnimationFrame(animateSlide)
}

function isStartToEndSlide(targetIndex: number, direction? : number | null) : boolean {
	return currentIndex.value == 0 && targetIndex == sliderCount.value - 1 && direction == -1
}

function isEndToStartSlide(targetIndex: number, direction? : number | null) : boolean {
	return currentIndex.value == sliderCount.value - 1 && targetIndex == 0 && direction == 1
}

function isSupportCircular() : boolean {
	return props.circular && (sliderCount.value > 2 || (sliderCount.value == 2 && prevMargin == 0 && nextMargin == 0))
}

let resetSlidersPosition = () => {}

function adjustSliderPositionWhenNoMargin(targetIndex : number, direction? : number | null) {
	// 非循环模式下不应该调整slider位置
	if (!isSupportCircular()) return
	if (sliders == null) return

	const totalSize = sliderCount.value * sliderItemSize
	if (totalSize == 0) return

	// 策略：基于当前位置和意图决定是否需要偏移首尾滑块
	// 1. 如果位置已经在溢出区域（例如 translate > 0 或 translate < -max），必须维持偏移
	// 2. 如果位置在边缘且正在向溢出方向拖拽，需要进行偏移

	const currentTranslate = translate_value
	// 正常范围是 [-(count-1)*size, 0]
	// 右侧溢出界限（更小的值，负无穷方向）
	const rightBound = -(sliderCount.value - 1) * sliderItemSize
	// 左侧溢出界限（更大的值，正无穷方向）
	const leftBound = 0

	// 基于当前视觉位置计算视觉索引
	const visualIndex = Math.round(-currentTranslate / sliderItemSize)

	// 判断是否需要将第一个滑块移动到最后
	let needItem0AtEnd = false
	if (currentTranslate < rightBound) {
		needItem0AtEnd = true
	} else if (isEndToStartSlide(targetIndex, direction)) {
		needItem0AtEnd = true
	} else if (visualIndex == sliderCount.value - 1 && targetIndex == 0 && direction == 1) {
		// 视觉位置在最后一个，目标是第一个，且从右往左滑动（循环从最后到第一个）
		needItem0AtEnd = true
	}

	// 判断是否需要将最后一个滑块移动到最前
	let needItemLastAtStart = false
	if (currentTranslate > leftBound) {
		needItemLastAtStart = true
	} else if (isStartToEndSlide(targetIndex, direction)) {
		needItemLastAtStart = true
	} else if (visualIndex == 0 && targetIndex == sliderCount.value - 1 && direction == -1) {
		// 视觉位置在第一个，目标是最后一个，且从左往右滑动（循环从第一个到最后一个）
		needItemLastAtStart = true
	}

	if(needItem0AtEnd){
		if(firstSliderPosition != 'end'){
			const firstSlider = sliders[0] as UniElement
			if (firstSlider != null) {
				// 移动到最后：原来是 0，现在应该是 totalSize
				setItemTransform(firstSlider, totalSize)
			}
			firstSliderPosition = 'end'
		}
	} else {
		if(firstSliderPosition == 'end'){
			const firstSlider = sliders[0] as UniElement
			if (firstSlider != null) {
				// 恢复到最前：0
				setItemTransform(firstSlider, 0)
			}
			firstSliderPosition = 'start'
		}
	}

	if(needItemLastAtStart){
		if(lastSliderPosition != 'start'){
			const lastSlider = sliders[sliders.length - 1]
			if (lastSlider != null) {
				// 移动到最前：原来是 (N-1)*size，现在应该是 -size
				setItemTransform(lastSlider, -sliderItemSize)
			}
			lastSliderPosition = 'start'
		}
	} else {
		if(lastSliderPosition == 'start'){
			const lastSlider = sliders[sliders.length - 1]
			if (lastSlider != null) {
				// 恢复到最后：(N-1)*size
				setItemTransform(lastSlider, (sliders.length - 1) * sliderItemSize)
			}
			lastSliderPosition = 'end'
		}
	}
}

function adjustSliderPositionWhenHasMargin(targetIndex? : number | null, direction? : number | null){
	// 非循环模式下不应该调整slider位置
	if (!isSupportCircular()) return
	if (sliders == null) return

	const totalSize = sliderCount.value * sliderItemSize
	if (totalSize == 0) return

	// 基于当前视觉位置计算视觉索引
	const currentTranslate = translate_value
	const visualIndex = Math.round(-currentTranslate / sliderItemSize)

	// 正常范围是 [-(count-1)*size, 0]
	const rightBound = -(sliderCount.value - 1) * sliderItemSize
	const leftBound = 0

	// 判断是否需要将第一个滑块移动到最后
	let needItem0AtEnd = false
	if (currentTranslate < rightBound) {
		// 已经进入右侧溢出区，维持首块在末尾
		needItem0AtEnd = true
	} else if (targetIndex != null && isEndToStartSlide(targetIndex, direction)) {
		needItem0AtEnd = true
	} else if (visualIndex == sliderCount.value - 1 && targetIndex == 0 && direction == 1) {
		// 视觉位置在最后一个，目标是第一个，且向左滑动（循环从最后到第一个）
		needItem0AtEnd = true
	} else if (direction == null && targetIndex == sliderCount.value - 1) {
		// 初始化/重置时处于最后一个，确保首块在末尾
		needItem0AtEnd = true
	}

	// 判断是否需要将最后一个滑块移动到最前
	let needItemLastAtStart = false
	if (currentTranslate > leftBound) {
		// 已经进入左侧溢出区，维持末块在最前
		needItemLastAtStart = true
	} else if (targetIndex != null && isStartToEndSlide(targetIndex, direction)) {
		needItemLastAtStart = true
	} else if (visualIndex == 0 && targetIndex == sliderCount.value - 1 && direction == -1) {
		// 视觉位置在第一个，目标是最后一个，且向右滑动（循环从第一个到最后一个）
		needItemLastAtStart = true
	} else if (direction == null && targetIndex == 0) {
		// 初始化/重置时处于第一个，确保末块在最前
		needItemLastAtStart = true
	}

	if(needItem0AtEnd){
		if(firstSliderPosition != 'end'){
			const firstSlider = sliders[0] as UniElement
			if (firstSlider != null) {
				// 移动到最后：原来是 0，现在应该是 totalSize
				setItemTransform(firstSlider, totalSize)
			}
			firstSliderPosition = 'end'
		}
	} else {
		if(firstSliderPosition == 'end'){
			const firstSlider = sliders[0] as UniElement
			if (firstSlider != null) {
				// 恢复到最前：0
				setItemTransform(firstSlider, 0)
			}
			firstSliderPosition = 'start'
		}
	}

	if(needItemLastAtStart){
		if(lastSliderPosition != 'start'){
			const lastSlider = sliders[sliders.length - 1]
			if (lastSlider != null) {
				// 移动到最前：原来是 (N-1)*size，现在应该是 -size
				setItemTransform(lastSlider, -sliderItemSize)
			}
			lastSliderPosition = 'start'
		}
	} else {
		if(lastSliderPosition == 'start'){
			const lastSlider = sliders[sliders.length - 1]
			if (lastSlider != null) {
				// 恢复到最后：(N-1)*size
				setItemTransform(lastSlider, (sliders.length - 1) * sliderItemSize)
			}
			lastSliderPosition = 'end'
		}
	}
}

function adjustSliderPosition(targetIndex? : number | null, direction? : number | null) {
	if (!isSupportCircular()) return
	if (sliders == null) return
	if(isMarginAndMultipleSliders.value){
		adjustSliderPositionWhenHasMargin(targetIndex, direction)
	} else {
		adjustSliderPositionWhenNoMargin(targetIndex!, direction)
	}
}

function resetSlidersPositionWhenHasMargin(){
	// 非循环模式下不应该重置位置
	if (!isSupportCircular()) return
	if (sliders == null) return

	// 优先确保当前位置对应的首尾恢复到正确位置
	if (currentIndex.value == 0) {
		if (firstSliderPosition != 'start') {
			translate_value = 0
			updateContainerTransform()
			if (sliders[0] != null) {
				setItemTransform(sliders[0], 0)
			}
			firstSliderPosition = 'start'
		}
		if (lastSliderPosition != 'end') {
			if (sliders[sliders.length - 1] != null) {
				setItemTransform(sliders[sliders.length - 1], (sliders.length - 1) * sliderItemSize)
			}
			lastSliderPosition = 'end'
		}
		adjustSliderPosition(currentIndex.value, null)
		return
	}

	if (currentIndex.value == sliderCount.value - 1) {
		if (firstSliderPosition != 'start') {
			if (sliders[0] != null) {
				setItemTransform(sliders[0], 0)
			}
			firstSliderPosition = 'start'
		}
		if (lastSliderPosition != 'end') {
			if (sliders[sliders.length - 1] != null) {
				setItemTransform(sliders[sliders.length - 1], (sliders.length - 1) * sliderItemSize)
			}
			lastSliderPosition = 'end'
		}
		translate_value = -(sliderCount.value - 1) * sliderItemSize
		updateContainerTransform()
		adjustSliderPosition(currentIndex.value, null)
		return
	}

	// 中间索引：仅在首尾均偏移时做同步
	if (lastSliderPosition != 'end' && firstSliderPosition != 'start') {
		adjustSliderPosition(currentIndex.value, null)
	}
}

function resetSlidersPositionWhenNoMargin() {
	// 非循环模式下不应该重置位置
	if (!isSupportCircular()) return

	const totalSize = sliderCount.value * sliderItemSize
	if (totalSize == 0) return

	if(translate_value <= -totalSize + 1){
		translate_value += totalSize
		updateContainerTransform()
		// 重置所有 slider 到默认位置
		updateItemPositions()
		firstSliderPosition = 'start'
		lastSliderPosition = 'end'
	} else if(translate_value >= 1){
		translate_value -= totalSize
		updateContainerTransform()
		// 重置所有 slider 到默认位置
		updateItemPositions()
		firstSliderPosition = 'start'
		lastSliderPosition = 'end'
	}
}

resetSlidersPosition = () => {
	if (sliders == null) return
	if(isMarginAndMultipleSliders.value){
		resetSlidersPositionWhenHasMargin()
	} else {
		resetSlidersPositionWhenNoMargin()
	}
}

function getItemIdByIndex(index: number): string | null{
	if(sliders == null) return null
	return sliders[index]?.itemId
}

function slideTo(targetIndex : number, source : string, direction? : number | null) {
	if (destroyFlag) return
	if (targetIndex < 0 || targetIndex >= sliderCount.value) return

	// 如果正在动画或拖拽中，先归一化位置，避免首尾偏移导致抖动
	if (animating.value || dragging) {
		animating.value = false
		stopAnimationFrame()
		dragging = false
		touchMoving = false
		touchDirectionLocked = false
		touchDirection = ''
		touchInterruptedAnimation = false
		if (isSupportCircular()) {
			updateItemPositions()
			firstSliderPosition = 'start'
			lastSliderPosition = 'end'
		}
		translate_value = getInterruptedTranslate()
		updateContainerTransform()
	}

	// 停止之前的动画
	stopAnimationFrame()

	// 记录基础位置
	const oldTranslate = translate_value
	adjustSliderPosition(targetIndex, direction)
	const translateDelta = translate_value - oldTranslate

	// 如果由于 adjustSliderPosition 发生了位置归一化，需要同步调整 sequenceStartTranslate
	sequenceStartTranslate += translateDelta

	// 记录动画开始位置、时间和来源
	animationStartTranslate = translate_value
	lastAnimationTranslate = animationStartTranslate
	animationStartTime = Date.now()
	animationSource = source

	// 计算目标位置
	if(props.circular && isStartToEndSlide(targetIndex, direction)){
		animationTargetTranslate = (1 * sliderItemSize)
	} else if(props.circular && isEndToStartSlide(targetIndex, direction)){
		animationTargetTranslate = (sliderCount.value * sliderItemSize * -1)
	} else {
		animationTargetTranslate = targetIndex * sliderItemSize * -1
	}

	// 更新当前索引并发送 change 事件
	if(targetIndex != currentIndex.value){
		currentIndex.value = targetIndex
		emit('change', new UniSwiperChangeEvent(targetIndex, source, getItemIdByIndex(targetIndex)))
	}

	// 标记动画开始
	animating.value = true

	// 启动动画（动画函数会自己处理完成事件）
	animationFrameId = requestAnimationFrame(animateSlide)
}

function startAutoPlay() {
	if (!props.autoplay || sliderCount.value <= 1) return
	// 组件不在可视区域（如已滚出滚动容器）时，不启动自动轮播
	if (!swiperVisible) return

	stopAutoPlay()
	autoPlayTimer.value = setInterval(() => {
		if (destroyFlag) {
			stopAutoPlay()
			return
		}
		const next = currentIndex.value == sliderCount.value - 1 ? 0 : currentIndex.value + 1;
		slideTo(next, 'autoplay', 1)
	}, props.interval)
}

function stopAutoPlay() {
	if (autoPlayTimer.value > 0) {
		clearInterval(autoPlayTimer.value)
		autoPlayTimer.value = 0
	}
}

// 监听 swiper 在滚动容器中的可见性：不可见时停止自动轮播，可见时恢复
function setupIntersectionObserver() {
	if (intersectionObserver != null) return
	if (swiperInstance == null || swiperInstance.proxy == null) return

	// 第一个参数传入组件实例，将查询范围限定在当前组件内
	intersectionObserver = uni.createIntersectionObserver(swiperInstance.proxy!, { thresholds: [0] } as CreateIntersectionObserverOptions)
	intersectionObserver!.relativeToViewport().observe('.uni-swiper-wrapper', (res : ObserveResult) => {
		const visible = res.intersectionRatio > 0
		if (visible == swiperVisible) return
		swiperVisible = visible
		if (visible) {
			startAutoPlay()
		} else {
			stopAutoPlay()
		}
	})
}

function destroyIntersectionObserver() {
	if (intersectionObserver != null) {
		intersectionObserver!.disconnect()
		intersectionObserver = null
	}
}

const handleIndicatorClick = (index : number) => {
	const direction = getSlideDirection(index)
	slideTo(index, 'click', direction)
}

// swiper-item 绝对定位，插槽内容变高或变矮时不会自动改变外层尺寸。
function observeContent(content : UniElement | null) {
	if (content == observedContent) return
	if (observedContent != null) resizeObserver?.unobserve(observedContent)
	observedContent = content
	if (content != null) resizeObserver?.observe(content)
}

function syncContentHeight(content : UniElement) {
	const el = wrapper.value
	if (el == null) return
	const height = `${content.offsetHeight}px`
	if (el.style.getPropertyValue('height') != height) {
		el.style.setProperty('height', height)
	}
}

function updateWrapperHeight(index : number) {
	if (destroyFlag || !props.autoHeight) return
	const content = sliders?.[index]?.querySelector('.uni-swiper-item-content') ?? null
	observeContent(content)
	if (content != null) syncContentHeight(content)
}

function initSliders(){
	sliders = getSliders()
	sliderCount.value = sliders ? sliders.length : 0
}

function updateMinTranslate() {
	minTranslate = -(sliderCount.value - 1) * sliderItemSize
}

function getTouchMoveMaxTranslate(): number {
	if (isSupportCircular() && lastSliderPosition == 'start') {
		return sliderItemSize
	}
	return maxTranslate
}

function getTouchMoveMinTranslate(): number {
	if (isSupportCircular() && firstSliderPosition == 'end') {
		return -(sliderCount.value * sliderItemSize)
	}
	return minTranslate
}

function fixIndex(index: number): number {
	if(index < 0){
		return props.circular ? sliderCount.value - 1 : 0
	} else if(index >= sliderCount.value){
		return props.circular ? 0 : sliderCount.value - 1
	}
	return index
}

function getSlideDirection(targetIndex: number): number {
	const count = sliderCount.value
	const current = currentIndex.value
	if (count <= 1 || targetIndex == current) {
		return 1
	}
	if (!props.circular) {
		return targetIndex > current ? 1 : -1
	}
	const forward = (targetIndex - current + count) % count
	const backward = (current - targetIndex + count) % count
	return forward <= backward ? 1 : -1
}

function calculateSliderContainerSize() : ContainerSize {
	const wrapperEl = wrapper.value!
	let containerWidth = wrapperEl.offsetWidth
	let containerHeight = wrapperEl.offsetHeight

	if (containerWidth <= 0 || containerHeight <= 0) {
		const rect = wrapperEl.getBoundingClientRect()
		if (containerWidth <= 0 && rect.width > 0) {
			containerWidth = rect.width
		}
		if (containerHeight <= 0 && rect.height > 0) {
			containerHeight = rect.height
		}
	}

	if (containerWidth <= 0) {
		const wrapperWidth = wrapperEl.style.getPropertyValue('width')
		if (wrapperWidth.endsWith("px") || wrapperWidth.endsWith("rpx")) {
			const parsedWidth = parsePxRpx(wrapperWidth)
			if (parsedWidth > 0) {
				containerWidth = parsedWidth
			}
		}
	}
	if (containerHeight <= 0) {
		const wrapperHeight = wrapperEl.style.getPropertyValue('height')
		if (wrapperHeight.endsWith("px") || wrapperHeight.endsWith("rpx")) {
			const parsedHeight = parsePxRpx(wrapperHeight)
			if (parsedHeight > 0) {
				containerHeight = parsedHeight
			}
		}
	}

	return {
		containerWidth,
		containerHeight
	}
}

function calculateSliderItemSize(hasFixedHeight: boolean, containerWidth: number, containerHeight: number) {
	if (props.vertical) {
		if (hasFixedHeight && containerHeight > 0) {
			sliderItemSize = containerHeight - prevMargin - nextMargin
		} else {
			sliderItemSize = 0
		}
	} else {
		sliderItemSize = containerWidth - prevMargin - nextMargin
		if (sliderItemSize <= 0) {
			sliderItemSize = containerWidth
		}
	}
	if (sliderItemSize < 0) {
		sliderItemSize = 0
	}
}

function updateContainerSize(containerWidth: number, containerHeight: number, hasFixedHeight: boolean) {
	if (sliders == null) return

	const container = wrapper.value!.querySelector('.uni-swiper-container')!

	if (props.vertical) {
		if (containerWidth > 0) {
			container.style.setProperty('width', containerWidth + 'px')
		}
		if (sliderItemSize > 0) {
			const totalSize = sliderItemSize * sliders.length
			container.style.setProperty('height', totalSize + 'px')
		}
	} else {
		const totalSize = sliderItemSize * sliders.length
		container.style.setProperty('width', totalSize + 'px')
		if (hasFixedHeight) {
			container.style.setProperty('height', '100%')
		}
	}
}

function updateSlidersSize(containerWidth: number, sliderItemSize: number, hasFixedHeight: boolean) {
	let sliderWidth = '', sliderHeight = ''
	if (props.vertical) {
		if (containerWidth > 0) {
			sliderWidth = containerWidth + 'px'
		}
		if (sliderItemSize > 0) {
			sliderHeight = sliderItemSize + 'px'
		}
	} else {
		if (sliderItemSize > 0) {
			sliderWidth = sliderItemSize + 'px'
		} else if (containerWidth > 0) {
			sliderWidth = containerWidth + 'px'
		}
		if (hasFixedHeight) {
			sliderHeight = '100%'
		}
	}

	if (sliders == null) return

	for (let i = 0; i < sliders.length; i++) {
		const item = sliders[i]
		if (sliderWidth.length > 0) {
			item.style.setProperty('width', sliderWidth)
		}
		if (sliderHeight.length > 0) {
			item.style.setProperty('height', sliderHeight)
		}
		// #ifdef WEB
		item.style.removeProperty('visibility')
		// #endif
		// #ifndef WEB
		item.style.setProperty('visibility', 'visible')
		// #endif
	}

	// 记录当前的位移状态，避免 updateItemPositions 后的视觉跳变
	const savedFirstPos = firstSliderPosition
	const savedLastPos = lastSliderPosition

	updateItemPositions()

	// 恢复之前的循环位移状态
	if (isSupportCircular() && sliderCount.value > 0) {
		if (savedFirstPos == 'end') {
			const firstSlider = sliders[0]
			const totalSize = sliderCount.value * sliderItemSize
			setItemTransform(firstSlider, totalSize)
			firstSliderPosition = 'end'
		}
		if (savedLastPos == 'start') {
			const lastSlider = sliders[sliders.length - 1]
			setItemTransform(lastSlider, -sliderItemSize)
			lastSliderPosition = 'start'
		}
	}
}

function updateWrapperOverflow() {
	if (prevMargin > 0 || nextMargin > 0) {
		if (props.vertical) {
			wrapper.value!.style.setProperty('overflow-x', 'hidden')
			wrapper.value!.style.setProperty('overflow-y', 'visible')
		} else {
			wrapper.value!.style.setProperty('overflow-x', 'visible')
			wrapper.value!.style.setProperty('overflow-y', 'hidden')
		}
	}
}

function init(){
	stopAutoPlay()
	needInitAfterAnimate = false

	if (wrapper == null || destroyFlag) return

	let { containerWidth, containerHeight } = calculateSliderContainerSize()
	const isFirstInit = !initd
	if(isFirstInit){
		initd = true
		// #ifndef WEB
		const wrapperHeight = wrapper.value!.style.getPropertyValue('height')
		if (wrapperHeight.length > 0 && wrapperHeight !== 'auto') {
			initHasFixedHeight = true
			if (containerHeight <= 0) {
				containerHeight = parsePxRpx(wrapperHeight)
			}
		}
		if (!initHasFixedHeight && containerHeight <= 0) {
			containerHeight = 0
		}
		// #endif
	}
	// #ifdef WEB
	// 行内样式不包含 CSS 类设置的高度，首次显示和尺寸变化时都以实测高度为准。
	initHasFixedHeight = containerHeight > 0
	// #endif

	initSliders()
	if (sliders == null) {
		observeContent(null)
		return
	}

	calculateSliderItemSize(initHasFixedHeight, containerWidth, containerHeight)

	updateContainerSize(containerWidth, containerHeight, initHasFixedHeight)

	updateSlidersSize(containerWidth, sliderItemSize, initHasFixedHeight)

	updateWrapperOverflow()

	const sliderStructureChanged = sliderCount.value != lastSliderCount || sliderItemSize != lastSliderItemSize
	lastSliderCount = sliderCount.value
	lastSliderItemSize = sliderItemSize

	// 只在首次初始化时使用props.current，后续保持currentIndex不变
	if (isFirstInit) {
		if(props.current != undefined){
			currentIndex.value = props.current > 0 && props.current < sliderCount.value ? props.current : 0
		}else if(props.currentItemId != undefined){
			const targetIndex = getItemIndexByItemId(props.currentItemId!)
			if(targetIndex != null){
				currentIndex.value = targetIndex
			}
		}
	} else {
		// 确保currentIndex在有效范围内
		if (currentIndex.value >= sliderCount.value) {
			currentIndex.value = sliderCount.value - 1
		}
	}

	if (animating.value || dragging) {
		if (sliderStructureChanged) {
			animating.value = false
			stopAnimationFrame()
			dragging = false
			touchMoving = false
			touchInterruptedAnimation = false
			updateItemPositions()
			firstSliderPosition = 'start'
			lastSliderPosition = 'end'
			if (currentIndex.value >= sliderCount.value) {
				currentIndex.value = Math.max(sliderCount.value - 1, 0)
			}
			translate_value = -(currentIndex.value * sliderItemSize)
			updateContainerTransform()
			sequenceStartTranslate = translate_value
			animationSource = ''
			needInitAfterAnimate = false
			updateMinTranslate()
			updateWrapperHeight(currentIndex.value)
		} else {
			needInitAfterAnimate = true
			// 注意：此处不再重置 translate_value，让 current 动画继续
			updateMinTranslate()
			updateWrapperHeight(currentIndex.value)
			return
		}
	}

	if(currentIndex.value != 0) {
		translate_value = -(currentIndex.value * sliderItemSize)
	} else {
		translate_value = 0
	}
	updateContainerTransform()

	adjustSliderPosition(currentIndex.value, null)
	sequenceStartTranslate = translate_value
	updateMinTranslate()
	updateWrapperHeight(currentIndex.value)
	startAutoPlay()
}

const handleSwipeStart = (startTouch : SwipePoint) => {
	// 停止自动播放
	stopAutoPlay()

	const wasAnimating = animating.value
	touchInterruptedAnimation = wasAnimating
	if (animating.value) {
		animating.value = false
		stopAnimationFrame()

		// 中断动画时优先保留当前可见位移，只有循环越界时才回退到稳定位置
		if (isSupportCircular()) {
			updateItemPositions()
			firstSliderPosition = 'start'
			lastSliderPosition = 'end'
		}
		translate_value = getInterruptedTranslate()
		updateContainerTransform()
	}

	// 记录重置前的位置，用于同步调整 sequenceStartTranslate
	const oldTranslate = translate_value
	resetSlidersPosition()
	const translateDelta = translate_value - oldTranslate

	handoffActiveTouch(startTouch)
	touchStartTime = Date.now()
	gestureStartTranslate = translate_value
	dragging = true
	touchMoving = false  // 确保重置移动标志

	// 重置方向锁定状态
	touchDirectionLocked = false
	touchDirection = ''

	// 如果之前没有在动画中（即这是一个新的滑动序列的开始），记录序列起始点
	if (!wasAnimating) {
		sequenceStartTranslate = translate_value
		sequenceStartX = startTouch.pageX
		sequenceStartY = startTouch.pageY
	} else {
		// 如果之前在动画中（连续滑动），保持原有的序列起始点，但需要根据 normalization 调整，避免 dx 跳变
		sequenceStartTranslate += translateDelta
	}
}

const onTouchStart = (e : TouchEvent) => {
	if (destroyFlag) return
	if (props.disableTouch) return
	e.stopPropagation()

	const startTouch = getStartTouch(e)
	if (startTouch == null) return
	if (dragging && activeTouchId >= 0 && findTouchByIdentifier(e.touches, activeTouchId) != null) {
		return
	}

	handleSwipeStart({
		id: startTouch.identifier,
		pageX: startTouch.pageX,
		pageY: startTouch.pageY
	})
}

const handleSwipeMove = (e : SwipeEvent, t : SwipePoint) => {
	touchMoving = true
	const dx = t.pageX - touchStartX
	const dy = t.pageY - touchStartY
	const delta = props.vertical ? dy : dx
	const currentTranslate = touchStartTranslate + delta

	// 计算从touch开始的总体滑动方向（用于调整slider位置）
	const overallDelta = currentTranslate - touchStartTranslate
	const overallDirection = overallDelta > 0 ? -1 : 1

	// 计算滑动距离
	const absDx = Math.abs(dx)
	const absDy = Math.abs(dy)

	// 如果还没有锁定方向，基于角度判断
	if (!touchDirectionLocked) {
		const totalDistance = Math.sqrt(dx * dx + dy * dy)

		// 当移动距离达到阈值时锁定方向
		if (totalDistance >= DIRECTION_LOCK_THRESHOLD) {
			// 计算角度（使用 atan2 获得精确角度）
			const angle = Math.atan2(absDy, absDx) * 180 / Math.PI

			// 对于横向swiper
			if (!props.vertical) {
				// 角度小于30度认为是水平滑动，大于60度认为是垂直滑动
				// 30-60度之间根据swiper类型决定（这里偏向垂直以支持list滚动）
				if (angle < 30) {
					touchDirection = 'horizontal'
				} else if (angle > 45) {
					touchDirection = 'vertical'
				} else {
					// 30-45度之间，稍微偏向垂直滑动
					touchDirection = 'vertical'
				}
			} else {
				// 对于纵向swiper
				// 角度大于60度认为是垂直滑动，小于30度认为是水平滑动
				if (angle > 60) {
					touchDirection = 'vertical'
				} else if (angle < 45) {
					touchDirection = 'horizontal'
				} else {
					// 45-60度之间，稍微偏向水平滑动
					touchDirection = 'horizontal'
				}
			}

			touchDirectionLocked = true
		}
	}

	// 根据锁定的方向和swiper类型决定是否处理滑动和阻止默认行为
	if (touchDirectionLocked) {
		if (!props.vertical) {
			// 横向swiper
			if (touchDirection === 'horizontal') {
				// 用户在水平滑动，swiper响应，阻止垂直滚动
				e.preventDefault()
			} else {
				// 用户在垂直滑动，不响应swiper，让子list正常滚动
				// 立即返回，完全不处理这次触摸移动
				return
			}
		} else {
			// 纵向swiper
			if (touchDirection === 'vertical') {
				// 判断swiper是否可以继续滑动
				const canSwipe = isSupportCircular() ||
				                 (delta > 0 && currentIndex.value > 0) ||
				                 (delta < 0 && currentIndex.value < sliderCount.value - 1)

				if (!canSwipe) {
					// swiper已在边界且无法继续滑动，不阻止默认行为，让页面继续滚动
					// 直接返回，不处理后续逻辑
					return
				}
				// swiper可以切换，继续处理（preventDefault将在后面统一处理）
			} else {
				// 用户在水平滑动，不响应swiper，让子元素正常处理
				// 立即返回，完全不处理这次触摸移动
				return
			}
		}
	} else {
		// 未锁定方向时，完全不处理移动
		// 等待方向锁定或触摸结束时回弹
		return
	}

	// 只有在循环模式下，才需要调整位置
	if(isSupportCircular()){
		// 基于视觉位置计算当前所在的索引，而不是 currentIndex.value
		const visualIndex = Math.round(-touchStartTranslate / sliderItemSize)
		// 使用整体方向来判断目标索引，避免因手指抖动导致方向误判
		const targetIndex = fixIndex(visualIndex + overallDirection)
		adjustSliderPosition(targetIndex, overallDirection)
	}

	const touchMoveMaxTranslate = getTouchMoveMaxTranslate()
	const touchMoveMinTranslate = getTouchMoveMinTranslate()

	const atBoundary = !props.circular && props.disableBounce && sliderCount.value > 0 && ((currentTranslate > maxTranslate && delta > 0) || (currentTranslate < minTranslate && delta < 0))
	if (!atBoundary) {
		e.preventDefault()
	}

	if (delta != 0) {
		// 计算从序列开始到现在的总偏移量
		const totalTranslateChange = currentTranslate - sequenceStartTranslate
		// 发送累积的偏移量
		dispatchTransitionEvent(totalTranslateChange)
	}

	if (props.disableBounce) {
		if(currentTranslate > touchMoveMaxTranslate){
			translate_value = touchMoveMaxTranslate
			updateContainerTransform()
			return
		}
		if (currentTranslate < touchMoveMinTranslate) {
			translate_value = touchMoveMinTranslate
			updateContainerTransform()
			return
		}
	} else {
		if(currentTranslate > touchMoveMaxTranslate){
			const overScroll = currentTranslate - touchMoveMaxTranslate
			translate_value = touchMoveMaxTranslate + overScroll * 0.3
			updateContainerTransform()
			return
		}
		if (currentTranslate < touchMoveMinTranslate) {
			const overScroll = currentTranslate - touchMoveMinTranslate
			translate_value = touchMoveMinTranslate + overScroll * 0.3
			updateContainerTransform()
			return
		}
	}

	translate_value = currentTranslate
	updateContainerTransform()
}

const onTouchMove = (e : TouchEvent) => {
	if (destroyFlag) return
	if (props.disableTouch) return
	e.stopPropagation()
	if (!dragging) return

	const t = getActiveTouch(e)
	if (t == null) return

	handleSwipeMove(e, {
		id: t.identifier,
		pageX: t.pageX,
		pageY: t.pageY
	})
}

const handleSwipeEnd = (remaining : SwipePoint | null) => {
	if (remaining != null) {
		handoffActiveTouch(remaining)
		return
	}

	dragging = false
	activeTouchId = -1

	// 如果没有实际移动，直接返回
	if (!touchMoving) {
		if (touchInterruptedAnimation) {
			slideTo(currentIndex.value, 'touch', 0)
		}
		touchMoving = false
		startAutoPlay()
		return
	}
	touchMoving = false

	// 如果方向未锁定，需要回弹到当前位置
	if (!touchDirectionLocked) {
		if (touchInterruptedAnimation) {
			// 回弹到当前索引位置
			slideTo(currentIndex.value, 'touch', 0)
		}
		startAutoPlay()
		return
	}

	// 检查方向是否匹配
	const isDirectionMatched = (!props.vertical && touchDirection === 'horizontal') ||
	                           (props.vertical && touchDirection === 'vertical')

	if (!isDirectionMatched) {
		// 方向不匹配，回弹到当前位置
		if (touchInterruptedAnimation) {
			slideTo(currentIndex.value, 'touch', 0)
		}
		startAutoPlay()
		return
	}

	const dt = Date.now() - touchStartTime
	const totalDelta = translate_value - gestureStartTranslate
	const abs = Math.abs(totalDelta)
	const source = 'touch'
	const direction = totalDelta < 0 ? 1 : totalDelta > 0 ? -1 : 0

	const shouldChange = (dt < 300 && abs > 30) || abs > 100
	if (!shouldChange){
		slideTo(currentIndex.value, source, direction)
		return
	}

	let nextIndex = currentIndex.value
	if (isSupportCircular()) {
		if (totalDelta > 0) {
			nextIndex = (currentIndex.value - 1 + sliderCount.value) % sliderCount.value
		} else if (totalDelta < 0) {
			nextIndex = (currentIndex.value + 1) % sliderCount.value
		}
	} else {
		if (!props.disableBounce && (translate_value > maxTranslate || translate_value < minTranslate)) {
			if (translate_value > maxTranslate) {
				nextIndex = 0
			} else if (translate_value < minTranslate) {
				// 向左滑动超出边界，回弹到最后一个索引
				nextIndex = sliderCount.value - 1
			}
		} else {
			if (totalDelta > 0 && currentIndex.value > 0) {
				nextIndex = currentIndex.value - 1
			} else if (totalDelta < 0 && currentIndex.value < sliderCount.value - 1) {
				nextIndex = currentIndex.value + 1
			}
		}
	}
	slideTo(nextIndex, source, direction)

	startAutoPlay()
}

const onTouchEnd = (e : TouchEvent) => {
	if (destroyFlag) return
	if (props.disableTouch) return
	e.stopPropagation()
	if (!dragging) return

	const activeChangedTouch = activeTouchId >= 0 ? findTouchByIdentifier(e.changedTouches, activeTouchId) : null
	if (activeChangedTouch == null) {
		return
	}

	let remaining : SwipePoint | null = null
	if (e.touches.length > 0) {
		const touch = e.touches[0]
		remaining = {
			id: touch.identifier,
			pageX: touch.pageX,
			pageY: touch.pageY
		}
	}
	handleSwipeEnd(remaining)
}

// #ifdef WEB
type WebPointerEvent = SwipeEvent & {
	pointerId: number
	pointerType: string
	button: number
	pageX: number
	pageY: number
	currentTarget: any
}

const activePointers = new Map<number, SwipePoint>()
let capturedPointerId = -1
let capturedPointerTarget : any = null
let pointerListenersActive = false

function onWindowPointerMove(e : PointerEvent) {
	onPointerMove(e)
}

function onWindowPointerUp(e : PointerEvent) {
	onPointerUp(e)
}

function startPointerListeners() {
	if (pointerListenersActive) return
	pointerListenersActive = true
	window.addEventListener('pointermove', onWindowPointerMove)
	window.addEventListener('pointerup', onWindowPointerUp)
	window.addEventListener('pointercancel', onWindowPointerUp)
}

function stopPointerListeners() {
	if (!pointerListenersActive) return
	pointerListenersActive = false
	window.removeEventListener('pointermove', onWindowPointerMove)
	window.removeEventListener('pointerup', onWindowPointerUp)
	window.removeEventListener('pointercancel', onWindowPointerUp)
}

// 仅在方向锁定并确认拖动后再捕获指针，避免点击事件被改派到 swiper 根节点。
function capturePointer(pointerId : number) {
	const target = wrapper.value as any
	if (target != null && typeof target.setPointerCapture === 'function') {
		try {
			target.setPointerCapture(pointerId)
			capturedPointerId = pointerId
			capturedPointerTarget = target
		} catch (err) {}
	}
}

function releaseCapturedPointer() {
	const target = capturedPointerTarget
	const pointerId = capturedPointerId
	capturedPointerTarget = null
	capturedPointerId = -1
	if (target == null || pointerId < 0) return
	try {
		if (typeof target.hasPointerCapture !== 'function' || target.hasPointerCapture(pointerId)) {
			target.releasePointerCapture(pointerId)
		}
	} catch (err) {}
}

type WebKeyboardEvent = SwipeEvent & {
	key: string
}

const onIndicatorKeydown = (e : WebKeyboardEvent) => {
	if (destroyFlag) return

	let targetIndex = -1
	if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
		targetIndex = currentIndex.value - 1
		if (targetIndex < 0 && props.circular) {
			targetIndex = sliderCount.value - 1
		}
	} else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
		targetIndex = currentIndex.value + 1
		if (targetIndex >= sliderCount.value && props.circular) {
			targetIndex = 0
		}
	} else {
		return
	}

	e.preventDefault()
	e.stopPropagation()
	if (targetIndex < 0 || targetIndex >= sliderCount.value || targetIndex == currentIndex.value) return
	const direction = getSlideDirection(targetIndex)
	slideTo(targetIndex, 'keyboard', direction)
}

const stopPointerEvent = (e : SwipeEvent) => {
	e.stopPropagation()
}

const stopPointerMoveEvent = (e : SwipeEvent) => {
	e.stopPropagation()
	e.preventDefault()
}

const onPointerDown = (e : WebPointerEvent) => {
	if (destroyFlag) return
	if (props.disableTouch) return
	if (e.pointerType === 'touch') return
	if (e.pointerType === 'mouse' && e.button !== 0) return
	e.stopPropagation()

	const point : SwipePoint = {
		id: e.pointerId,
		pageX: e.pageX,
		pageY: e.pageY
	}
	activePointers.set(e.pointerId, point)
	startPointerListeners()

	if (dragging && activeTouchId >= 0 && activePointers.has(activeTouchId)) {
		return
	}

	handleSwipeStart(point)
}

const onPointerMove = (e : WebPointerEvent) => {
	if (destroyFlag) return
	if (props.disableTouch) return
	if (e.pointerType === 'touch') return
	e.stopPropagation()

	const point = activePointers.get(e.pointerId)
	if (point != null) {
		point.pageX = e.pageX
		point.pageY = e.pageY
	}
	if (!dragging || e.pointerId !== activeTouchId) return

	handleSwipeMove(e, {
		id: e.pointerId,
		pageX: e.pageX,
		pageY: e.pageY
	})
	if (capturedPointerId < 0 && touchDirectionLocked) {
		const activeDirection = props.vertical ? 'vertical' : 'horizontal'
		if (touchDirection === activeDirection) {
			capturePointer(e.pointerId)
		}
	}
}

const onPointerUp = (e : WebPointerEvent) => {
	if (destroyFlag) return
	if (props.disableTouch) return
	if (e.pointerType === 'touch') return
	e.stopPropagation()

	if (capturedPointerId === e.pointerId) releaseCapturedPointer()
	activePointers.delete(e.pointerId)
	if (activePointers.size === 0) stopPointerListeners()
	if (!dragging) return
	if (activeTouchId < 0 || e.pointerId !== activeTouchId) return

	let remaining : SwipePoint | null = null
	for (const point of activePointers.values()) {
		remaining = point
		break
	}
	handleSwipeEnd(remaining)
}
// #endif

const handleSwiperItemMounted = () => {
	if (initd && !destroyFlag) {
		init()
	}
	nextTick(() => {
		if (initd && !destroyFlag) {
			init()
		}
	})
}

const handleSwiperItemUnMounted = () => {
	nextTick(() => {
		if (initd && !destroyFlag) {
			init()
		}
	})
}

provide('handleSwiperItemMounted', handleSwiperItemMounted)
provide('handleSwiperItemUnMounted', handleSwiperItemUnMounted)
provide('autoHeight', props.autoHeight)

function getItemIndexByItemId(itemId: string): number | null {
	const list = sliders
	if(list == null) return null

	let res: number | null = null
	for(let i = 0;i<list.length;i++){
		if(list[i].itemId == itemId){
			res = i;
			break;
		}
	}
	return res
}

onMounted(() => {
	destroyFlag = false
	watch(() : number | undefined => props.current, (newVal : number) => {
		if (newVal == currentIndex.value || newVal < 0 || newVal >= sliderCount.value) return
		const direction = getSlideDirection(newVal)
		slideTo(newVal, 'prop', direction)
	})
	watch(() : string | undefined => props.currentItemId, (newVal : string) => {
		if (props.current != undefined) return
		const targetIndex = getItemIndexByItemId(newVal)
		if(targetIndex != null){
			currentIndex.value = targetIndex
		}
		const direction = getSlideDirection(currentIndex.value)
		slideTo(currentIndex.value, 'prop', direction)
	})

	watch(currentIndex, (newVal : number) => {
		updateWrapperHeight(newVal)
	})

	watch((): boolean | string => props.autoplay, (newVal : boolean | string) => {
		newVal ? startAutoPlay() : stopAutoPlay()
	})

	watch(() : boolean | string => props.vertical, (newVal : boolean | string) => {
		init()
	})

	resizeObserver = new UniResizeObserver((entries : Array<UniResizeObserverEntry>) => {
		if (destroyFlag) return
		for (const entry of entries) {
			if (entry.target == wrapper.value) {
				init()
				return
			}
			// 翻页后忽略上一页已排队的尺寸通知。
			if (entry.target == observedContent) syncContentHeight(entry.target)
		}
	})
	resizeObserver.observe(wrapper.value!)
	init()

	setupIntersectionObserver()
})

onBeforeUnmount(() => {
	destroyFlag = true
	stopAutoPlay()
	stopAnimationFrame()
	destroyIntersectionObserver()
	resizeObserver?.disconnect()
	resizeObserver = null
	observedContent = null
	// #ifdef WEB
	stopPointerListeners()
	releaseCapturedPointer()
	// #endif
})
</script>

<style>
.uni-swiper-wrapper {
	position: relative;
	width: 100%;
	/* #ifdef APP */
	height: 150px;
	/* #endif */
	/* #ifdef WEB */
	display: block;
	height: 150px;
	-ms-overflow-style: none;
	scrollbar-width: none;
	/* #endif */
}

/* #ifdef WEB */
.uni-swiper-wrapper::-webkit-scrollbar {
	display: none;
}
/* #endif */

.uni-swiper-container {
	/* #ifdef WEB */
	position: absolute;
	/* #endif */
	/* #ifndef WEB */
	position: relative;
	/* #endif */
	overflow: visible;
}

.uni-swiper-container_horizontal {
	height: 100%;
}

.uni-swiper-container_vertical {
	width: 100%;
}

.uni-swiper-indicator {
	position: absolute;
	justify-content: center;
	align-items: center;
	z-index: 10;
	background-color: transparent;
	bottom: 0px;
	right: 0px;
	/* #ifdef APP || MP */
	pointer-events: none;
	/* #endif */
}

.uni-swiper-indicator_horizontal {
	flex-direction: row;
	left: 0px;
	height: 40px;
}

.uni-swiper-indicator_vertical {
	flex-direction: column;
	top: 0px;
	width: 40px;
}
.uni-swiper-indicator-item {
	width: 8px;
	height: 8px;
	border-radius: 4px;
	background-color: rgba(0, 0, 0, 0.3);
	border: 0.1px solid rgba(230, 230, 230, 0.3);
	margin: 2px 4px;
	/* #ifdef WEB */
	cursor: pointer;
	/* #endif */
}

.uni-swiper-indicator-item.active {
	background-color: rgba(255, 255, 255, 0.9);
	border: 0.1px solid rgba(225, 225, 225, 0.9);
}
</style>
