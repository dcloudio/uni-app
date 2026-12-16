<template>
	<view style="flex:1;" class="uni-preview-image-item-background">
		<image ref="imageView" :mode="imageMode" class="uni-preview-image-item" :src="srcPath"
			@error="previewImageError" @load="onImageLoad"></image>
		<view ref="mask" class="uni-preview-image-patch" @touchstart="onstart" @touchmove="onmove" @touchend="onend" @touchcancel="oncancel"
			<!--#ifdef WEB -->
			@mousedown="onMouseStart" @mousemove="onMouseMove" @mouseup="onMouseEnd"
			<!--#endif-->
			></view>
		<view class="uni-preview-image-loading" v-if="!loadingFinished">
			<loading style="margin: auto;width:54px;height: 54px;border-color:#d3d3d3;"></loading>
		</view>
		<view style="align-items: center;justify-content: center;position: absolute;top: 0;bottom: 0;left: 0;right: 0;"
			v-if="loadError" @click="closePreviewImage">
			<image
				src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJAAAACQCAMAAADQmBKKAAAAilBMVEUAAAD////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////2N2iNAAAALXRSTlMAf/kN/BOp7IxPBsMz9NzMRi0h4L7Q5pFjnhfVmIN3WUo6W6NUPrVtJ0yhcR84ApfrAAADTElEQVR42u3b3XaiMBSG4V1CABFBhFr/f1q1Tmf2/d/eHJoYrNJvu1a6Vp7zzrwthAAJFARBEARBEARBEPxmqtiuk3bZTJmnzbJN1ttC0SNeSJ76k71yhyrbqbs9LF4zG8Z8U9TO1Pc9wkG7JOI7Rh/jb3pkg96X/JBqcKtHNGhW8sOW284eyaD9K/cyrN0ewSA9577iTDk9YkGDlH+gOVo9ckH5G/9MvHF7mGCTin/spK978KAiZUA5sXvwoPGIO8XVfDM4TxZEi0k92HzdGoTTwuzBg7ZR5//yNlDOQDysUu4wOlo9DPbE7Ihuzg354RSzI2a5oHHk/sLZgr5xnrs/IhdUjNyrnb47KJOnBU3SrvngvnH5nKC8Ylv0iVxJ8aDrf7Us6GGHVD5owLZW9TrcpXSQTtmS5NTLohIOmrNlRX2pRjRoz5aEenth0SB7ampzrAcPmtnjS4E9eJA1RqIC7MGD3tn0ifbgQUtrvkB78KCddcBqtAcPStiQoT14kIrM+x8t28PomM/gHjxoaJ5BC7QHD1IxX3zAPXjQHzaM4R48KDOfd8R7GJtX38R7GDuFBnAPHlTwRazFexiaWCvywNoImpMHzIlsQx4YWue0B8xRX5MHGiNoQh5IjSBNHoiMoJw84F2Qd4fMu5Pau2Hv3YXRu6nDu8nVu9sP5wYNpmNz4MK3sLiD9dQA3+TjVnxxIvgxCDflixeSfVCEX+4cCX2Ulr2wpUT4ywbQv8i+sOGvY0AZO6MWfWEF0SPziOX4UecMHfPOVQR/6QmoYzacyQC/FoYHCLdkwV+c97dh045M+NJCf3UE/KnhxReXbhi46qPLU668ZeAMghfwXAkDo1V+iZO+2LImBL4InCdsKXMC4MvkumVLfCQAvpGgKNm2IQC81YI+I7adCABvRqmHfKXRBAC36+gs4ivpmQDYhqbFeuT+yJ4AyJYvOnZtJo6AORXZFKfGqyl3GDn5z942qCf14O/qNeZOKXS85DdWNjUB5LeetppA+OZc4AHh6duXkdNZfoM3rxQBxLfAV8j0Lv+RQHkggPxnFDMCSH9oEid7Akh/inOaaQKIfqwUV28HRTD8c660aYYf6/e9oiAIgiAIgiAIguAX+w9i21DdU9TtnwAAAABJRU5ErkJggg=="
				@click="reloadImage" mode="aspectFit" style="width: 70px;height: 70px;"></image>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { ref, watch, onMounted, onUnmounted } from 'vue'
	import { Friction } from './Friction'
	// #ifdef APP-ANDROID
	// import View from "android.view.View"
	// #endif
	// #ifdef APP-IOS
	import { LongPressActionsOptions, LongPressActionsSuccessResult, LongPressActionsFailResult } from '@/uni_modules/uni-previewImage';
	// #endif
	// #ifdef APP-ANDROID && !VUE3-VAPOR
	import { LongPressActionsFailResult, PreviewImageErrorImpl, UniErrorPreviewImage } from '@/uni_modules/uni-previewImage';
	// #endif

	const DEFAULT_DISTANCE = 4
	const FAST_SLIDE_LENGTH = 10
	const SCALE_BOUNDARY_BUFFER = 2
	const MIN_SCALE = 1
	const MAX_SCALE = 3
	const ANIMATION_DURATION = 200
	const SAVE_IMAGE_LANGUAGE = {
		"en": {
			save_item: "Save Image",
			save_success: "Image saved to album successfully",
			save_fail: "Failed to save image to album"
		},
		"zh-Hans": {
			save_item: "保存图片",
			save_success: "保存图片到相册成功",
			save_fail: "保存图片到相册失败"
		},
		"zh-Hant": {
			save_item: "儲存圖片",
			save_success: "圖片儲存到相簿成功",
			save_fail: "圖片儲存到相簿失敗"
		}
	}

	type Point = {
		x : number,
		y : number
	}

	// 内部统一的触摸点结构，touch 与 mouse 归一后都使用它
	type PreviewTouch = {
		clientX : number,
		clientY : number
	}

	// 内部统一的手势事件结构：把 UniTouchEvent / UniMouseEvent 都归一成“触摸语义”，
	// 从而让原有手势逻辑无需区分事件来源。
	type PreviewPointerEvent = {
		type : string,
		timeStamp : number,
		touches : Array<PreviewTouch>,
		preventDefault : () => void,
		stopPropagation : () => void
	}

	// Props
	const props = defineProps({
		src: {
			type: String,
			default: ""
		},
		index: {
			type: Number,
			default: -1
		},
		longPressAction: {
			type: Object as PropType<LongPressActionsOptions | null>
		},
		tips: {
			type: Object as PropType<UTSJSONObject | null>
		},
		reset: {
			type: Boolean,
			default: false
		},
		resetOnSrcChange: {
			type: Boolean,
			default: false
		}
	})

	// Refs
	const imageView = ref<UniElement | null>(null)
	const mask = ref<UniElement | null>(null)

	// Reactive state
	const imageMode = ref("aspectFit")
	const lastTouchEndTime = ref<number>(0)
	const srcPath = ref("")
	const screenWidth = ref<number>(0)
	const screenHeight = ref<number>(0)
	/* 放大系数 */
	const scaleSize = ref<number>(1)
	/* 上次触摸事件 */
	const lastSlideTouch = ref<Array<PreviewTouch> | null>(null)
	/* 最近一次 touch 事件时间，用于在 Web 上抑制触摸后浏览器补发的模拟鼠标事件 */
	const lastTouchPointerTime = ref<number>(0)
	/* 图片竖向滑动的距离 */
	const imageTop = ref<number>(0)
	/* 图片横向滑动的距离 */
	const imageMarginTop = ref<number>(0)
	const imageLeft = ref<number>(0)
	/* 是否需要动画 */
	const withAnimation = ref(false)
	const imageWidth = ref<number>(0)
	const imageHeight = ref<number>(0)
	let imageRatio = 0
	const historyX = ref<Array<number>>([0, 0])
	const historyY = ref<Array<number>>([0, 0])
	const historyT = ref<Array<number>>([0, 0])
	const _friction = ref(new Friction(1, 2))
	const requestId = ref<number>(-1)
	const needExecLongPress = ref(false)
	// #ifdef APP
	// const androidView = ref<View | null>(null)
	// #endif
	const downPoint = ref<Point | null>(null)
	const longPressActionTimeoutId = ref<number>(-1)
	const inScaleMode = ref(false)
	const scaleGestureActive = ref(false)
	const scaleGestureInProgress = ref(false)
	const delegateMoveToParent = ref(false)
	const inDoubleTapMode = ref(false)
	const startTimestamp = ref<number>(0)
	const clickTimeoutId = ref<number>(-1)
	const transformOrigin = ref<Array<number>>([0, 0])
	const loadingFinished = ref(false)
	const loadError = ref(false)
	const language = ref("zh-Hans")
	const isPreviewImaqeClosed = ref(false)
	const swiperTouchDisabled = ref(false)
	const ignoreClickUntil = ref<number>(0)
	const inScaleBounceBack = ref(false)
	const bounceTransitionUntil = ref<number>(0)

	const instance = getCurrentInstance()!.proxy!

	const getSrcLocalPath = (url : string) => {
		srcPath.value = url
	}
	// 仅复位缩放、位移等手势相关状态，保留加载状态，供横竖屏切换复用。
	const resetTransformState = () => {
		cancelAnimationFrame(requestId.value)
		clearTimeout(clickTimeoutId.value)
		clearTimeout(longPressActionTimeoutId.value)
		imageMode.value = "aspectFit"
		scaleSize.value = 1
		imageTop.value = 0
		imageMarginTop.value = 0
		imageLeft.value = 0
		withAnimation.value = false
		historyX.value = [0, 0]
		historyY.value = [0, 0]
		historyT.value = [0, 0]
		lastSlideTouch.value = null
		needExecLongPress.value = false
		downPoint.value = null
		inScaleMode.value = false
		scaleGestureActive.value = false
		scaleGestureInProgress.value = false
		delegateMoveToParent.value = false
		inDoubleTapMode.value = false
		transformOrigin.value = [0, 0]
		inScaleBounceBack.value = false
		bounceTransitionUntil.value = 0
		if (swiperTouchDisabled.value) {
			swiperTouchDisabled.value = false
			uni.$emit("__UNIPREVIEWIMAGE", false)
		}
		imageView.value?.style.setProperty("height", "100%")
		imageView.value?.style.setProperty("transition-duration", "0ms")
		imageView.value?.style.setProperty("transform-origin", "0px 0px")
		imageView.value?.style.setProperty("transform", "translate(0px,0px) scale(1)")
	}
	const resetImageState = () => {
		loadingFinished.value = false
		loadError.value = false
		imageWidth.value = 0
		imageHeight.value = 0
		resetTransformState()
	}
	// Watch
	watch(() : string => props.src, (newValue : string, oldValue : string) => {
		imageRatio = 0
		if (props.resetOnSrcChange) {
			resetImageState()
		}
		if (newValue != "") {
			getSrcLocalPath(newValue)
		} else {
			srcPath.value = ""
			loadingFinished.value = true
			loadError.value = true
		}
	}, { immediate: true })

	function getSaveLanguageString(name : string) : string {
		var value = language.value
		if (value.startsWith("en")) {
			value = "en"
		} else if (value.startsWith("zh-Hant") || value.startsWith("zh-TW") || value.startsWith("zh-HK")) {
			value = "zh-Hant"
		} else if (value.startsWith("zh")) {
			value = "zh-Hans"
		}
		var object = SAVE_IMAGE_LANGUAGE[value];
		if (object != null) {
			return (object as UTSJSONObject)[name] as string
		} else {
			return (SAVE_IMAGE_LANGUAGE["en"] as UTSJSONObject)[name] as string;
		}
	}

	// Lifecycle
	onMounted(() => {
		// #ifdef APP-ANDROID
		// androidView.value = (mask.value as UniElement | null)?.getAndroidView() as View | null
		// #endif
		const systemInfo = uni.getSystemInfoSync()
		language.value = systemInfo.appLanguage
		// #ifdef WEB
		language.value = uni.getLocale()
		// #endif
		uni.$on("__UNIPREVIEWIMAGERESIZE", onPreviewImageResize)
	})

	onUnmounted(() => {
		uni.$off("__UNIPREVIEWIMAGERESIZE", onPreviewImageResize)
	})

	// 横竖屏切换：先复位缩放/位移，再按新的屏幕尺寸重算默认展示效果。
	const onPreviewImageResize = () => {
		if (isPreviewImaqeClosed.value) return
		resetTransformState()
		requestAnimationFrame(() => {
			if (isPreviewImaqeClosed.value) return
			refreshImageLayout()
		})
	}

	const refreshImageLayout = () => {
		if (imageRatio <= 0) {
			return
		}
		const rect = (mask.value as UniElement | null)?.getBoundingClientRect()
		if (rect == null || rect.width <= 0 || rect.height <= 0) {
			return
		}
		screenWidth.value = rect.width
		screenHeight.value = rect.height
		// 按原图高宽比判定长图，铺满宽度后超出视口的部分可竖向滑动。
		const threshold = rect.height >= rect.width ? 2.2 : 2.5
		const fittedHeight = rect.width * imageRatio
		const scrollable = imageRatio > threshold && fittedHeight > rect.height
		imageWidth.value = scrollable || fittedHeight <= rect.height ? rect.width : rect.height / imageRatio
		imageHeight.value = scrollable ? fittedHeight : Math.min(fittedHeight, rect.height)
		imageMarginTop.value = (rect.height - imageHeight.value) / 2
		imageMode.value = scrollable ? "aspectFill" : "aspectFit"
		imageView.value?.style.setProperty("height", scrollable ? fittedHeight + "px" : "100%")
	}

	// Methods
	const previewImageError = (e : UniImageErrorEvent) => {
		(mask.value as UniElement | null)?.style.setProperty("point-events", "none")
		loadingFinished.value = true
		loadError.value = true
	}

	const isNetPath = (url : string) => {
		if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("rtmp://") || url.startsWith("rtsp://")) {
			return true;
		}
		return false;
	}

	const saveImageToAlbum = (url : string) => {
		uni.saveImageToPhotosAlbum({
			filePath: url,
			success() {
				uni.showToast({
					position: "bottom",
					title: getSaveLanguageString("save_success")
				})
			},
			fail(e) {
				uni.showToast({
					position: "bottom",
					title: getSaveLanguageString("save_fail")
				})
			}
		})
	}

	const onLongPressAction = () => {
		var longPressAction : LongPressActionsOptions | null = props.longPressAction;
		// #ifdef APP
		if (longPressAction == null || (longPressAction as LongPressActionsOptions).itemList.length == 0) {
			longPressAction = {
				itemList: [getSaveLanguageString("save_item")], success(e) {
					if (isNetPath(srcPath.value)) {
						uni.downloadFile({
							url: srcPath.value, success(e) {
								saveImageToAlbum(e.tempFilePath)
							}, fail(e) {
								uni.showToast({
									position: "bottom",
									title: getSaveLanguageString("save_fail")
								})
							}
						})
					} else {
						saveImageToAlbum(srcPath.value)
					}
				}
			} as LongPressActionsOptions
		}
		// #endif
		if (longPressAction != null && (longPressAction as LongPressActionsOptions).itemList.length > 0) {
			uni.showActionSheet({
				itemList: (longPressAction as LongPressActionsOptions).itemList,
				itemColor: (longPressAction as LongPressActionsOptions).itemColor,
				success: (e) => {
					(longPressAction as LongPressActionsOptions).success?.({ tapIndex: e.tapIndex, index: props.index } as LongPressActionsSuccessResult)
					uni.$emit("__UNIPREVIEWLONGPRESS", { type: "success", tapIndex: e.tapIndex, index: props.index })
				},
				fail() {
					// Android VDOM 保留原生错误类型，其他模式使用内置 UniError 并保持相同的错误信息。
					// #ifdef APP-ANDROID && !VUE3-VAPOR
					(longPressAction as LongPressActionsOptions).fail?.(new PreviewImageErrorImpl(1101001, UniErrorPreviewImage))
					// #endif
					// #ifndef APP-ANDROID && !VUE3-VAPOR
					(longPressAction as LongPressActionsOptions).fail?.(new UniError('uni-previewImage', 1101001, 'user cancel') as LongPressActionsFailResult)
					// #endif
					uni.$emit("__UNIPREVIEWLONGPRESS", { type: "fail", tapIndex: -1, index: -1 })
				}
			})
		}
	}

	const preventDefaultScall = (e : PreviewPointerEvent | null) => {
		e?.preventDefault()
		e?.stopPropagation()
	}

	const setSwiperTouchDisabled = (disabled : boolean) => {
		if (swiperTouchDisabled.value == disabled) {
			return
		}
		swiperTouchDisabled.value = disabled
		uni.$emit("__UNIPREVIEWIMAGE", disabled)
	}

	const markScaleGesture = () => {
		ignoreClickUntil.value = Date.now() + 450
	}

	const shouldIgnoreClick = () : boolean => {
		return Date.now() < ignoreClickUntil.value
	}

	const setScaleKeepingViewportCenter = (targetScale : number) => {
		if (scaleSize.value <= 0 || screenWidth.value <= 0 || screenHeight.value <= 0) {
			scaleSize.value = targetScale
			return
		}
		var ratio = targetScale / scaleSize.value
		var centerX = screenWidth.value / 2
		var centerY = screenHeight.value / 2
		imageLeft.value = centerX - transformOrigin.value[0] - (centerX - imageLeft.value - transformOrigin.value[0]) * ratio
		imageTop.value = centerY - transformOrigin.value[1] - (centerY - imageTop.value - transformOrigin.value[1]) * ratio
		scaleSize.value = targetScale
	}

	const protectBounceTransition = () => {
		bounceTransitionUntil.value = Date.now() + ANIMATION_DURATION
	}

	const onInterceptTouchEvent = (e : PreviewPointerEvent | null) => {
		if (inScaleMode.value || scaleGestureActive.value) {
			setSwiperTouchDisabled(true)
			preventDefaultScall(e)
			return
		}
		clearTimeout(clickTimeoutId.value)
		// #ifdef APP-ANDROID
		// androidView.value?.parent?.requestDisallowInterceptTouchEvent(false)
		// #endif
	}

	const getHorizontalBounds = () => {
		// 补偿缩放原点偏移，再按图片实际超出视口的宽度向两侧平分拖动范围。
		const center = (transformOrigin.value[0] - screenWidth.value / 2) * (scaleSize.value - 1)
		const range = Math.max(0, imageWidth.value * scaleSize.value - screenWidth.value) / 2
		return { min: center - range, max: center + range }
	}

	const isAtHorizontalBoundary = (slideX : number = 0) : boolean => {
		const bounds = getHorizontalBounds()
		return (slideX >= 0 && imageLeft.value >= bounds.max) || (slideX <= 0 && imageLeft.value <= bounds.min)
	}

	const delegateCurrentMoveToParent = (e : PreviewPointerEvent, currentSlideTouch : PreviewTouch) => {
		inScaleMode.value = false
		scaleGestureActive.value = false
		scaleGestureInProgress.value = false
		delegateMoveToParent.value = true
		setSwiperTouchDisabled(false)
		needExecLongPress.value = false
		clearTimeout(longPressActionTimeoutId.value)
		lastSlideTouch.value = e.touches
		downPoint.value = { x: currentSlideTouch.clientX, y: currentSlideTouch.clientY } as Point
		historyX.value = [imageLeft.value, imageLeft.value]
		historyY.value = [imageTop.value, imageTop.value]
		historyT.value = [e.timeStamp, e.timeStamp]
		onInterceptTouchEvent(e)
	}

	// 计算transform-origin主要代码
	const caculatorTransformOrigin = (e : PreviewPointerEvent | null) => {
		var originalCenterX : number
		var originalCenterY : number
		if (e != null) {
			if (e.touches.length >= 2) {
				var point1 = e.touches[0]
				var point2 = e.touches[1]
				originalCenterX = (point1.clientX + point2.clientX) / 2
				if (imageWidth.value * scaleSize.value <= screenWidth.value) {
					originalCenterX = screenWidth.value / 2
				}
				originalCenterY = (point1.clientY + point2.clientY) / 2
				if ((scaleSize.value * imageHeight.value) < screenHeight.value) {
					originalCenterY = screenHeight.value / 2
				}

				if (imageHeight.value > screenHeight.value && scaleSize.value >= 1) {
					originalCenterY = originalCenterY - imageTop.value / scaleSize.value
				}
				var oldTransformOrigin = [transformOrigin.value[0], transformOrigin.value[1]]
				transformOrigin.value = [originalCenterX, originalCenterY]
				if (oldTransformOrigin[0] != 0 && oldTransformOrigin[1] != 1) {
					imageLeft.value = imageLeft.value + (scaleSize.value - 1.0) * (originalCenterX - oldTransformOrigin[0])
					imageTop.value = imageTop.value + (scaleSize.value - 1.0) * (originalCenterY - oldTransformOrigin[1])
				}
			} else if (e.type == "touchend") {
				if (inDoubleTapMode.value && scaleSize.value == 2 && lastSlideTouch.value != null && lastSlideTouch.value!.length == 1) {
					originalCenterX = imageWidth.value * scaleSize.value <= screenWidth.value ? screenWidth.value / 2 : lastSlideTouch.value![0].clientX
					originalCenterY = lastSlideTouch.value![0].clientY
					if ((scaleSize.value * imageHeight.value) < screenHeight.value) {
						originalCenterY = screenHeight.value / 2
					}
					if (imageHeight.value > screenHeight.value) {
						originalCenterY = originalCenterY - imageTop.value
					}
					transformOrigin.value = [originalCenterX, originalCenterY]
				}
			}
		}
	}

	const updateStyle = (e : PreviewPointerEvent | null, xDistance : number, yDistance : number) => {
		caculatorTransformOrigin(e)
		if (1 < scaleSize.value) {
			const bounds = getHorizontalBounds()
			if (bounds.min == bounds.max) {
				imageLeft.value = bounds.min
				preventDefaultScall(e)
			} else if (imageLeft.value > bounds.max) {
				imageLeft.value = bounds.max
				onInterceptTouchEvent(e)
			} else if (imageLeft.value < bounds.min) {
				imageLeft.value = bounds.min
				onInterceptTouchEvent(e)
			} else {
				preventDefaultScall(e)
			}
		} else {
			imageLeft.value = 0
			onInterceptTouchEvent(e)
		}
		var imageContentTop = imageMarginTop.value > 0 ? imageMarginTop.value : 0
		var imageContentBottom = imageContentTop + imageHeight.value
		var scaledContentHeight = imageHeight.value * scaleSize.value
		if (scaleSize.value <= 1 && imageHeight.value > screenHeight.value) {
			var minTop = screenHeight.value - imageHeight.value
			if (imageTop.value > 0) {
				imageTop.value = 0
			} else if (imageTop.value < minTop) {
				imageTop.value = minTop
			}
			if (!Number.isNaN(yDistance) && Math.abs(yDistance - downPoint.value!.y) > DEFAULT_DISTANCE) {
				preventDefaultScall(e)
			}
		} else if ((screenHeight.value + SCALE_BOUNDARY_BUFFER) < scaledContentHeight) {
			var scaledTopWithoutTranslate = transformOrigin.value[1] + (imageContentTop - transformOrigin.value[1]) * scaleSize.value
			var scaledBottomWithoutTranslate = transformOrigin.value[1] + (imageContentBottom - transformOrigin.value[1]) * scaleSize.value
			var visualTop = scaledTopWithoutTranslate + imageTop.value
			var visualBottom = scaledBottomWithoutTranslate + imageTop.value
			if (visualBottom < screenHeight.value) {
				imageTop.value = imageTop.value + (screenHeight.value - visualBottom)
			} else if (visualTop > 0 && !inScaleBounceBack.value) {
				imageTop.value = imageTop.value - visualTop
			}
			if (!Number.isNaN(yDistance) && Math.abs(yDistance - downPoint.value!.y) > DEFAULT_DISTANCE) {
				preventDefaultScall(e)
			}
		} else {
			if (!inScaleMode.value) {
				var scaledTopWithoutTranslate = transformOrigin.value[1] + (imageContentTop - transformOrigin.value[1]) * scaleSize.value
				var centeredTop = (screenHeight.value - scaledContentHeight) / 2
				imageTop.value = centeredTop - scaledTopWithoutTranslate
				if (!Number.isNaN(yDistance) && Math.abs(yDistance - downPoint.value!.y) > DEFAULT_DISTANCE) {
					preventDefaultScall(e)
				}
			} else {
				preventDefaultScall(e)
			}
		}
		var shouldAnimate = withAnimation.value || Date.now() < bounceTransitionUntil.value
		// 回弹动画保护期内继续写 200ms，避免连续 updateStyle 把 transition 覆盖成 0ms。
		imageView.value?.style.setProperty("transition-duration", shouldAnimate ? ANIMATION_DURATION + "ms" : "0ms")
		imageView.value?.style.setProperty("transform-origin", (transformOrigin.value[0]) + "px " + (transformOrigin.value[1]) + "px")
		imageView.value?.style.setProperty("transform", "translate(" + (imageLeft.value) + "px," + (imageTop.value) + "px) scale(" + scaleSize.value + ")")
	}

	watch(() : boolean => props.reset, (newValue : boolean, oldValue : boolean) => {
		if (newValue != oldValue) {
			if (imageView.value != null && (scaleSize.value != 1 || imageLeft.value != 0 || imageTop.value != 0)) {
				scaleSize.value = 1
				imageLeft.value = 0
				imageTop.value = 0
				withAnimation.value = false
				updateStyle(null, NaN, NaN)
			}
		}
	}, { immediate: true })

	function doTransform(callback : () => void) {
		requestId.value = requestAnimationFrame(() => {
			callback()
			if (!_friction.value.isDone())
				doTransform(callback)
		})
	}

	function closePreviewImage() {
		isPreviewImaqeClosed.value = true
		uni.$emit("__UNIPREVIEWIMAGECLOSE")
	}

	const handleStart = (e : PreviewPointerEvent) => {
		if (isPreviewImaqeClosed.value) return
		// #ifdef APP-ANDROID
		// if (androidView.value == null)
		// 	androidView.value = (mask.value as UniElement | null)?.getAndroidView() as View | null
		// #endif
		inScaleMode.value = false
		scaleGestureActive.value = false
		scaleGestureInProgress.value = false
		delegateMoveToParent.value = false
		bounceTransitionUntil.value = 0
		if (e.touches.length >= 2) {
			inScaleMode.value = true
			scaleGestureActive.value = true
			scaleGestureInProgress.value = true
			markScaleGesture()
			setSwiperTouchDisabled(true)
		} else {
			setSwiperTouchDisabled(scaleSize.value > 1 && !isAtHorizontalBoundary())
		}
		withAnimation.value = false
		cancelAnimationFrame(requestId.value)
		clearTimeout(clickTimeoutId.value)
		lastSlideTouch.value = e.touches
		historyX.value = [0, 0]
		historyY.value = [0, 0]
		historyT.value = [0, 0]
		downPoint.value = { x: e.touches[0].clientX, y: e.touches[0].clientY } as Point
		inDoubleTapMode.value = false
		startTimestamp.value = e.timeStamp
		// #ifndef APP-IOS
		e.preventDefault()
		// #endif
		needExecLongPress.value = e.touches.length < 2
		if (needExecLongPress.value) {
			longPressActionTimeoutId.value = setTimeout(() => {
				if (needExecLongPress.value) {
					onLongPressAction()
				}
			}, 350)
		}
	}

	const handleMove = (e : PreviewPointerEvent) => {
		if (isPreviewImaqeClosed.value || downPoint.value == null) return
		if (e.touches.length == 1) {
			var currentSlideTouch = e.touches[0]
			if (delegateMoveToParent.value) {
				needExecLongPress.value = false
				clearTimeout(longPressActionTimeoutId.value)
				lastSlideTouch.value = e.touches
				downPoint.value = { x: currentSlideTouch.clientX, y: currentSlideTouch.clientY } as Point
				historyX.value = [imageLeft.value, imageLeft.value]
				historyY.value = [imageTop.value, imageTop.value]
				historyT.value = [e.timeStamp, e.timeStamp]
				onInterceptTouchEvent(e)
				return
			}
			if (lastSlideTouch.value != null && lastSlideTouch.value!.length != 1) {
				lastSlideTouch.value = e.touches
				downPoint.value = { x: currentSlideTouch.clientX, y: currentSlideTouch.clientY } as Point
				historyX.value = [imageLeft.value, imageLeft.value]
				historyY.value = [imageTop.value, imageTop.value]
				historyT.value = [e.timeStamp, e.timeStamp]
				if (scaleSize.value > 1 || inScaleMode.value || scaleGestureActive.value) {
					preventDefaultScall(e)
				} else {
					onInterceptTouchEvent(e)
				}
				return
			}
			if (lastSlideTouch.value != null) {
				var slideX = (currentSlideTouch.clientX - lastSlideTouch.value![0].clientX)
				var slideY = (currentSlideTouch.clientY - lastSlideTouch.value![0].clientY)
				var downX = Math.abs(currentSlideTouch.clientX - downPoint.value!.x)
				var downY = Math.abs(currentSlideTouch.clientY - downPoint.value!.y)
				if (downX > DEFAULT_DISTANCE || downY > DEFAULT_DISTANCE) {
					needExecLongPress.value = false
					clearTimeout(longPressActionTimeoutId.value)
					var handledByImage = false
					if (scaleSize.value > 1) {
						const fitsWidth = imageWidth.value * scaleSize.value <= screenWidth.value
						const turnPage = fitsWidth ? downX > downY && !swiperTouchDisabled.value
							: Math.abs(slideX) > Math.abs(slideY) && isAtHorizontalBoundary(slideX)
						if (turnPage && !scaleGestureInProgress.value) {
							delegateCurrentMoveToParent(e, currentSlideTouch)
							return
						}
						setSwiperTouchDisabled(true)
						imageLeft.value = imageLeft.value + slideX
						imageTop.value = imageTop.value + slideY;
						updateStyle(e, currentSlideTouch.clientX, currentSlideTouch.clientY)
						handledByImage = true
					} else if (imageHeight.value > screenHeight.value && downY > downX) {
						setSwiperTouchDisabled(true)
						imageTop.value = imageTop.value + slideY;
						// 未放大的长图由图片自身处理竖向滑动，横向仍交给 swiper。
						updateStyle(e, currentSlideTouch.clientX, currentSlideTouch.clientY)
						preventDefaultScall(e)
						handledByImage = true
					} else {
						setSwiperTouchDisabled(false)
						onInterceptTouchEvent(e)
					}
					if (handledByImage) {
						historyX.value.shift()
						historyX.value.push(imageLeft.value)
						historyY.value.shift()
						historyY.value.push(imageTop.value)
						historyT.value.shift()
						historyT.value.push(e.timeStamp)
					}
					lastSlideTouch.value = e.touches
					needExecLongPress.value = false
				} else {
					needExecLongPress.value = true
				}
			} else {
				lastSlideTouch.value = e.touches
			}
		} else if (e.touches.length >= 2) {
			inScaleMode.value = true
			scaleGestureActive.value = true
			scaleGestureInProgress.value = true
			setSwiperTouchDisabled(true)
			markScaleGesture()
			needExecLongPress.value = false
			clearTimeout(longPressActionTimeoutId.value)
			var currentFirstTouch = e.touches[0]
			var currentSecondTouch = e.touches[1]
			var currentXSlideLength = currentFirstTouch.clientX - currentSecondTouch.clientX
			var currentYSlideLength = currentFirstTouch.clientY - currentSecondTouch.clientY
			var currentLongSideLength = Math.sqrt(currentXSlideLength * currentXSlideLength + currentYSlideLength * currentYSlideLength)
			if (lastSlideTouch.value != null && lastSlideTouch.value!.length >= 2) {
				var lastFirstTouch = lastSlideTouch.value![0]
				var lastSecondTouch = lastSlideTouch.value![1]
				var lastXSlideLength = lastFirstTouch.clientX - lastSecondTouch.clientX
				var lastYSlideLength = lastFirstTouch.clientY - lastSecondTouch.clientY
				var lastLongSideLength = Math.sqrt(lastXSlideLength * lastXSlideLength + lastYSlideLength * lastYSlideLength)
				if (currentLongSideLength != lastLongSideLength) {
					scaleSize.value = scaleSize.value * (currentLongSideLength / lastLongSideLength)
					updateStyle(e, NaN, NaN)
				}
			}
			// 双指状态下应该停掉所有的父的事件
			preventDefaultScall(e)
			needExecLongPress.value = false
			lastSlideTouch.value = e.touches
		}
	}

	const handleEnd = (e : PreviewPointerEvent) => {
		if (isPreviewImaqeClosed.value || downPoint.value == null) return
		// 已交给 swiper 的滑动不再触发图片的单击、双击或惯性动画。
		if (delegateMoveToParent.value) {
			delegateMoveToParent.value = false
			lastSlideTouch.value = null
			lastTouchEndTime.value = 0
			return
		}

		const wasScaleMode = inScaleMode.value || scaleGestureActive.value || scaleGestureInProgress.value
		if (wasScaleMode) {
			markScaleGesture()
		}
		inScaleMode.value = false
		needExecLongPress.value = false
		clearTimeout(longPressActionTimeoutId.value)
		var current = Date.now()

		if (wasScaleMode) {
			if (scaleSize.value > MAX_SCALE) {
				withAnimation.value = true
				protectBounceTransition()
				setScaleKeepingViewportCenter(MAX_SCALE)
				inScaleBounceBack.value = true
				// 超过最大缩放时回弹到 MAX_SCALE，并保护本次回弹动画。
				updateStyle(e, NaN, NaN)
				inScaleBounceBack.value = false
			} else if (scaleSize.value < MIN_SCALE) {
				withAnimation.value = true
				protectBounceTransition()
				setScaleKeepingViewportCenter(MIN_SCALE)
				imageLeft.value = 0
				imageTop.value = 0
				inScaleBounceBack.value = true
				// 小于最小缩放时回弹到原始大小，并保护本次回弹动画。
				updateStyle(e, NaN, NaN)
				inScaleBounceBack.value = false
			} else {
				withAnimation.value = false
				updateStyle(e, NaN, NaN)
			}
			lastTouchEndTime.value = current
			lastSlideTouch.value = null
			scaleGestureActive.value = false
			if (e.touches.length == 0) {
				scaleGestureInProgress.value = false
			}
			delegateMoveToParent.value = false
			setSwiperTouchDisabled(false)
			return
		}

		if (historyY.value[0] == 0 && historyY.value[1] == 0 && historyX.value[0] == 0 && historyX.value[1] == 0) {
			withAnimation.value = true
			if (current - lastTouchEndTime.value < 350) {
				if (lastSlideTouch.value != null && lastSlideTouch.value!.length > 0) {
					var downX = Math.abs(lastSlideTouch.value![0].clientX - downPoint.value!.x)
					var downY = Math.abs(lastSlideTouch.value![0].clientY - downPoint.value!.y)
					if (downX > FAST_SLIDE_LENGTH || downY > FAST_SLIDE_LENGTH) {
						lastSlideTouch.value = null
						scaleGestureActive.value = false
						delegateMoveToParent.value = false
						setSwiperTouchDisabled(false)
						return
					}
				}
				if (scaleSize.value > 1) {
					scaleSize.value = 1
					imageLeft.value = 0
					updateStyle(e, NaN, NaN)
				} else if (scaleSize.value == 1) {
					scaleSize.value = 2
					inDoubleTapMode.value = true
					updateStyle(e, NaN, NaN)
				}
			} else if (e.touches.length == 0) {
				if (lastSlideTouch.value != null && lastSlideTouch.value!.length == 1 && e.timeStamp - startTimestamp.value < 160) {
					var downX = Math.abs(lastSlideTouch.value![0].clientX - downPoint.value!.x)
					var downY = Math.abs(lastSlideTouch.value![0].clientY - downPoint.value!.y)
					if (downX < FAST_SLIDE_LENGTH && downY < FAST_SLIDE_LENGTH && !shouldIgnoreClick()) {
						clickTimeoutId.value = setTimeout(() => {
							closePreviewImage()
						}, 200)
					}
				}
				lastTouchEndTime.value = current
			}
		} else {
			var deltaTime = historyT.value[1] - historyT.value[0]
			var xv = 0
			var yv = 0
			if (deltaTime > 0) {
				xv = 1000 * (historyX.value[1] - historyX.value[0]) / deltaTime
				yv = 1000 * (historyY.value[1] - historyY.value[0]) / deltaTime
			}
			if (!Number.isFinite(xv)) {
				xv = 0
			}
			if (!Number.isFinite(yv)) {
				yv = 0
			}
			_friction.value.setVelocity(xv, yv)
			_friction.value.setStartPosition(imageLeft.value, imageTop.value)
			const x0 = _friction.value.displacement().x
			const y0 = _friction.value.displacement().y
			var x = imageLeft.value
			if (!Number.isNaN(x0))
				x = x0 + imageLeft.value
			var y = imageTop.value
			if (!Number.isNaN(y0))
				y = y0 + imageTop.value
			_friction.value.setEndPosition(x, y)
			doTransform(() => {
				var p = _friction.value.positionAtTime(null)
				if (Number.isNaN(p.x) && Number.isNaN(p.y)) {
					cancelAnimationFrame(requestId.value)
				}
				if (!Number.isNaN(p.x))
					imageLeft.value = p.x
				if (!Number.isNaN(p.y))
					imageTop.value = p.y
				updateStyle(e, NaN, NaN)
			})
		}
		lastSlideTouch.value = null
		scaleGestureActive.value = false
		if (e.touches.length == 0) {
			scaleGestureInProgress.value = false
		}
		delegateMoveToParent.value = false
		setSwiperTouchDisabled(false)
		// #ifdef APP-ANDROID
		// preventDefaultScall(e)
		// #endif
	}

	const handleCancel = (e : PreviewPointerEvent) => {
		handleEnd(e)
		clearTimeout(clickTimeoutId.value)
		inScaleMode.value = false
		scaleGestureActive.value = false
		scaleGestureInProgress.value = false
		delegateMoveToParent.value = false
		setSwiperTouchDisabled(false)
	}

	// 将 touch 事件归一成内部统一结构，原有手势逻辑只依赖 PreviewPointerEvent
	const toPreviewEvent = (e : UniTouchEvent) : PreviewPointerEvent => {
		const points : Array<PreviewTouch> = []
		for (var i = 0; i < e.touches.length; i++) {
			const touch = e.touches[i]
			points.push({ clientX: touch.clientX, clientY: touch.clientY } as PreviewTouch)
		}
		const event : PreviewPointerEvent = {
			type: e.type,
			timeStamp: e.timeStamp,
			touches: points,
			preventDefault: () => { e.preventDefault() },
			stopPropagation: () => { e.stopPropagation() }
		}
		return event
	}

	// touch 事件入口
	const onstart = (e : UniTouchEvent) => {
		lastTouchPointerTime.value = Date.now()
		handleStart(toPreviewEvent(e))
	}

	const onmove = (e : UniTouchEvent) => {
		lastTouchPointerTime.value = Date.now()
		handleMove(toPreviewEvent(e))
	}

	const onend = (e : UniTouchEvent) => {
		lastTouchPointerTime.value = Date.now()
		handleEnd(toPreviewEvent(e))
	}

	const oncancel = (e : UniTouchEvent) => {
		lastTouchPointerTime.value = Date.now()
		handleCancel(toPreviewEvent(e))
	}

	// #ifdef WEB
	// 鼠标左键是否按下，避免未按下时的 mousemove 误触发拖拽
	const mousePressed = ref(false)

	// 触摸设备上浏览器会在触摸后补发模拟鼠标事件，按时间窗口忽略以避免重复处理
	const isSimulatedMouseEvent = () : boolean => {
		return Date.now() - lastTouchPointerTime.value < 600
	}

	// 将鼠标事件归一成内部统一结构：按单指触摸语义处理，抬起时 touches 置空以对齐 touchend
	const toPreviewEventFromMouse = (e : UniMouseEvent, type : string) : PreviewPointerEvent => {
		const points : Array<PreviewTouch> = []
		if (type != "touchend") {
			points.push({ clientX: e.clientX, clientY: e.clientY } as PreviewTouch)
		}
		const event : PreviewPointerEvent = {
			type: type,
			timeStamp: e.timeStamp,
			touches: points,
			preventDefault: () => { e.preventDefault() },
			stopPropagation: () => { e.stopPropagation() }
		}
		return event
	}

	const onMouseStart = (e : UniMouseEvent) => {
		if (isSimulatedMouseEvent()) return
		mousePressed.value = true
		handleStart(toPreviewEventFromMouse(e, "touchstart"))
	}

	const onMouseMove = (e : UniMouseEvent) => {
		if (!mousePressed.value) return
		if (isSimulatedMouseEvent()) return
		handleMove(toPreviewEventFromMouse(e, "touchmove"))
	}

	const onMouseEnd = (e : UniMouseEvent) => {
		mousePressed.value = false
		if (isSimulatedMouseEvent()) return
		handleEnd(toPreviewEventFromMouse(e, "touchend"))
	}
	// #endif

	const onImageLoad = (e : UniImageLoadEvent) => {
		imageRatio = e.detail.width > 0 ? e.detail.height / e.detail.width : 0
		(mask.value as UniElement | null)?.style.setProperty("point-events", "none")
		uni.createSelectorQuery().in(instance).select('.uni-preview-image-patch').boundingClientRect().exec((ret) => {
			if (ret.length == 1) refreshImageLayout()
		})
		loadingFinished.value = true
	}

	const reloadImage = (e : UniPointerEvent) => {
		if (srcPath.value == "") {
			loadingFinished.value = false
			loadError.value = false
			setTimeout(() => {
				loadError.value = true
				loadingFinished.value = true
			}, 1000)
			e.stopPropagation()
			return
		}
		(mask.value as UniElement | null)?.style.setProperty("point-events", "none")
		loadingFinished.value = false
		loadError.value = false
		var tempPath = srcPath.value + ""
		srcPath.value = ""
		setTimeout(() => {
			srcPath.value = tempPath
		}, 100)
		e.stopPropagation()
	}
</script>

<style>
	.uni-preview-image-item {
		width: 100%;
		height: 100%;
		transition-property: transform;
		transition-duration: 0ms;
	}

	.uni-preview-image-patch {
		width: 100%;
		height: 100%;
		background-color: transparent;
		position: absolute;
	}

	.uni-preview-image-loading {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		right: 0;
		pointer-events: none;
	}

	.uni-preview-image-item-background {
		background-color: black;
		overflow: hidden;
	}

	.uni-preview-image-tips-retry {
		color: blue;
		font-size: 18px;
		margin-top: 16px;
		text-decoration-line: underline;
	}

	.uni-preview-image-tips-error {
		font-size: 18px;
		color: red;
	}
</style>
