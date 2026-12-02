<template>
	<!-- #ifdef APP -->
	<!-- #ifdef APP-ANDROID -->
	<view ref="textareaWrapperRef" class='uni-textarea-wrapper' @touchstart="handleTouchStart" @touchend="handleTouchEnd">
		<view class="uni-textarea-container">
			<text class="uni-textarea-placeholder" v-if="showPlaceholder" :class="placeholderClass"
				:style="placeholderStyle">{{props.placeholder}}</text>
			<native-view style="height: 100%; width: 100%;" @init="onViewInit" @input="onInput" @focus="onFocus"
				@blur="onBlur" @keyboardheightchange="onKeyboardHeightChange" @change="onChange"
				@linechange="onLineChange" @confirm="onConfirm"></native-view>
		</view>
	</view>
	<!-- #endif -->
	<!-- #ifndef APP-ANDROID -->
	<view class='uni-textarea-wrapper' @touchstart="handleTouchStart" @touchend="handleTouchEnd">
		<view class="uni-textarea-container" flatten>
			<text class="uni-textarea-placeholder" v-if="showPlaceholder" :class="placeholderClass"
				:style="placeholderStyle">{{props.placeholder}}</text>
			<!-- #ifdef APP-IOS -->
			<native-view style="height: 100%; width: 100%;" @init="onViewInit" @input="onInput" @focus="onFocus"
				@blur="onBlur" @keyboardheightchange="onKeyboardHeightChange" @change="onChange"
				@linechange="onLineChange" @confirm="onConfirm"></native-view>
			<!-- #endif -->
			<!-- #ifdef APP-HARMONY -->
			<native-view style="height: 100%; width: 100%;" @init="onViewInit"></native-view>
			<!-- #endif -->
		</view>
	</view>
	<!-- #endif -->
	<!-- #endif -->
	<!-- #ifdef WEB -->
	<textarea />
	<!-- #endif -->
</template>
<script setup lang="ts">
	// #ifdef APP-IOS || APP-HARMONY || APP-ANDROID
	import { useEditorColor } from "../editor-color.ts"
	// #endif
	// #ifdef APP-IOS || APP-HARMONY
	import { resolveEditorCaretColor } from "../editor-color.ts"
	// #endif
	// #ifdef APP-ANDROID
	import { useFormThemeIsDark } from "../theme.ts"
	// #endif
	import {
		NativeTextareaView,
		// #ifdef APP-ANDROID
		UniTextareaElement,
		// #endif
		// #ifdef APP-IOS
		UniTextareaElementImpl,
		// #endif
		// #ifdef APP-HARMONY
		UniTextareaElement,
		// #endif
	} from "@/uni_modules/uni-form";
	// #ifdef APP-ANDROID || APP-IOS || APP-HARMONY
	import { hasRecentEditorTouch, markEditorTouchStart } from "../common.ts"
	// #endif
	import { LABEL_KEY, dispatchLabelClick, registerLabelTarget } from "../common.ts"
	import { ActivatableChild, LabelContext } from "../types.ts"

	const keyboardHeight = ref(0)
	const isFocusing = ref(false)
	const isComposing = ref(false)
	const adjustPosition = computed(() => Boolean(props.adjustPosition))

	const proxy = getCurrentInstance()?.proxy
	const attrs = useAttrs()
	const id = attrs.id
	const labelCtx = inject<LabelContext | null>(LABEL_KEY, null)
	let unregisterLabelTarget: (() => void) | null = null
	// #ifdef APP-HARMONY
	// 通过变量持有 UniTextareaElement 实例，避免被回收，待框架调整 $el 实现后可尝试移除
	let textareaElement : UniTextareaElement | null = null
	// #endif

	let isTouching = false

	let pageTouchEndId : number | null = null

	const FORM_KEY = 'UNI_FORM_CTX'
	interface TextareaInFormContext {
		registerField : (field : {
			name : string,
			getValue : () => string,
			reset ?: () => void
		}) => void,
		unregisterField : (name : string) => void
	}

	let textareaView : NativeTextareaView | null = null

	// #ifdef APP-ANDROID
	const textareaWrapperRef = ref<UniElement | null>(null)
	let androidTextareaHeightBeforeAuto = ''
	let androidTextareaAutoHeightApplied = false
	// #endif

	const style = useComputedStyle({
		properties: [
			'font-size', 'color',
			'caret-color',
			'line-height', 'letter-spacing', 'font-weight', 'font-style', 'font-family', 'text-align',
			'direction',
			'min-height', 'max-height',
			// #ifndef APP-ANDROID
			'height',
			// #endif
			// #ifdef APP-HARMONY || APP-IOS
			'padding-top', 'padding-right', 'padding-bottom', 'padding-left'
			// #endif
		],
		filterProperties: true
	})
	// #ifdef APP-ANDROID
	const valueColor = useEditorColor(style)
	// #endif

	const rpx2px = (value : string) : string => {
		if (value == null) return ''
		if (value.endsWith('rpx')) {
			return `${uni.rpx2px(parseInt(value))}px`
		}
		return value
	}

	// #ifdef APP-ANDROID
	const androidTextareaHeightStyle = useComputedStyle({
		properties: ['height'],
		filterProperties: false
	})
	// #endif

	// #ifdef APP-HARMONY || APP-IOS
	const textareaPaddingStyle = computed(() => {
		let paddingStyle = ''
		let paddingTop = style.get('padding-top')
		if (typeof paddingTop == 'string' && paddingTop.length > 0) {
			paddingTop = rpx2px(paddingTop)
			paddingStyle += `padding-top:${paddingTop};`
		}
		let paddingRight = style.get('padding-right')
		if (typeof paddingRight == 'string' && paddingRight.length > 0) {
			paddingRight = rpx2px(paddingRight)
			paddingStyle += `padding-right:${paddingRight};`
		}
		let paddingBottom = style.get('padding-bottom')
		if (typeof paddingBottom == 'string' && paddingBottom.length > 0) {
			paddingBottom = rpx2px(paddingBottom)
			paddingStyle += `padding-bottom:${paddingBottom};`
		}
		let paddingLeft = style.get('padding-left')
		if (typeof paddingLeft == 'string' && paddingLeft.length > 0) {
			paddingLeft = rpx2px(paddingLeft)
			paddingStyle += `padding-left:${paddingLeft};`
		}
		return paddingStyle
	})

	function syncTextareaPaddingStyle() {
		textareaView?.updatePadding(
			rpx2px(style.get('padding-top')),
			rpx2px(style.get('padding-right')),
			rpx2px(style.get('padding-bottom')),
			rpx2px(style.get('padding-left'))
		)
	}
	// #endif

	const placeholderStyle = computed(() => {
		let styleText = ''
		// Explicitly reset the variable when the component font-size is removed.
		let placeholderFontSize = '16px'
		let styleFontSize = style.get('font-size')
		if (typeof styleFontSize == 'string') {
			styleFontSize = rpx2px(styleFontSize)
			if (styleFontSize.endsWith('px')) {
				// TODO: 该方案存在 placeholder 先显示默认大小，如果开发者给组件设置了 font-size, 再更新为设置的字体大小问题
				placeholderFontSize = `${parseInt(styleFontSize)}px`
			}
		}
		const styleDirection = style.get('direction')
		if (typeof styleDirection == 'string' && styleDirection.length > 0) {
			styleText += `direction:${styleDirection};`
		}
		// #ifdef APP-IOS || APP-HARMONY
		styleText += textareaPaddingStyle.value
		// #endif
		return `--uni-textarea-placeholder-font-size:${placeholderFontSize};${styleText}${props.placeholderStyle}`
	})

	defineOptions({
		name: 'textarea',
		rootElement: {
			// #ifdef APP-ANDROID
			class: UniTextareaElement
			// #endif
			// #ifdef APP-IOS
			class: UniTextareaElementImpl
			// #endif
			// #ifdef APP-HARMONY
			class: UniTextareaElement
			// #endif
		},
		externalClasses: [
			'placeholder-class',
		]
	})

	interface ModelModifiers {
		lazy ?: boolean;
		number ?: boolean;
		trim ?: boolean;
	}

	interface TextareaProps {
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		name ?: string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		disabled ?: boolean | string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		value ?: string;
		/**
	  * @internal
	  */
		valueModifiers ?: ModelModifiers;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		placeholder ?: string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		placeholderStyle ?: string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   },
	   "web": {
		 "uniVer": "√",
		 "unixVer": "4.0"
	   },
	   "mp": {
		 "weixin": {
		   "hostVer": "1.0.0+",
		   "uniVer": "√",
		   "unixVer": "4.41"
		 },
		 "alipay": {
		   "hostVer": "1.6.0+",
		   "uniVer": "√",
		   "unixVer": "5.31"
		 }
	   }
	 }
	 */
		placeholderClass ?: string.ClassString;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		maxlength ?: number | string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "x"
		 }
	   }
	 }
	 */
		cursorSpacing ?: number;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		cursorColor ?: string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		autoFocus ?: boolean | string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		focus ?: boolean | string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		confirmType ?: string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		confirmHold ?: boolean | string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		autoHeight ?: boolean | string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		cursor ?: number;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		selectionStart ?: number;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		selectionEnd ?: number;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		adjustPosition ?: boolean | string;
		/**
	 * @uniPlatform {
	   "app": {
		 "harmony": {
		   "unixVaporVer": "5.0"
		 }
	   }
	 }
	 */
		holdKeyboard ?: boolean | string;
	}
	const props = withDefaults(defineProps<TextareaProps>(), {
		name: 'textarea',
		disabled: false,
		value: '',
		placeholder: '',
		placeholderStyle: '',
		placeholderClass: '',
		maxlength: -1,
		cursorSpacing: 0,
		cursorColor: '',
		autoFocus: false,
		focus: false,
		confirmType: 'return',
		confirmHold: false,
		cursor: -1,
		autoHeight: false,
		selectionStart: -1,
		selectionEnd: -1,
		adjustPosition: true,
		holdKeyboard: false,
	});

	// #ifdef APP-IOS || APP-HARMONY
	const propDisabled = computed(() => props.disabled === true || props.disabled === 'true')
	const valueColor = useEditorColor(style, () => propDisabled.value)
	// #endif

	// #ifdef APP-HARMONY
	function syncHarmonyTextareaAppearance() {
		textareaView?.updateAppearance(propDisabled.value, valueColor.value)
	}
	// #endif

	// #ifdef APP-ANDROID
	function isAndroidTextareaAutoHeight(): boolean {
		const value = props.autoHeight
		if (typeof value == 'boolean') return value
		if (typeof value == 'string') return value == 'true'
		return false
	}

	function getAndroidTextareaDeclaredHeight(): string {
		const height = androidTextareaHeightStyle.get('height') as string
		return rpx2px(height)
	}

	function rememberAndroidTextareaHeightIfNeeded() {
		if (isAndroidTextareaAutoHeight() && androidTextareaAutoHeightApplied) return
		const height = getAndroidTextareaDeclaredHeight()
		if (height.length > 0 && height != 'auto') {
			androidTextareaHeightBeforeAuto = height
		}
	}

	function syncAndroidTextareaAutoHeightStyle() {
		const wrapper = textareaWrapperRef.value
		if (wrapper == null) return

		if (isAndroidTextareaAutoHeight()) {
			rememberAndroidTextareaHeightIfNeeded()
			androidTextareaAutoHeightApplied = true
			if (wrapper.style.getPropertyValue('height') != 'auto') {
				wrapper.style.setProperty('height', 'auto')
			}
			return
		}

		if (!androidTextareaAutoHeightApplied) {
			rememberAndroidTextareaHeightIfNeeded()
			return
		}
		androidTextareaAutoHeightApplied = false
		if (androidTextareaHeightBeforeAuto.length > 0 && androidTextareaHeightBeforeAuto != 'auto') {
			wrapper.style.setProperty('height', androidTextareaHeightBeforeAuto)
		} else {
			wrapper.style.setProperty('height', '')
		}
	}

	function scheduleAndroidTextareaAutoHeightStyleSync() {
		nextTick(() => {
			syncAndroidTextareaAutoHeightStyle()
		})
	}

	// #endif

	// #ifdef APP-IOS || APP-HARMONY
	const caretColor = computed(() => {
		return resolveEditorCaretColor(style.get('caret-color'), props.cursorColor)
	})
	// #endif

	// #ifdef APP-ANDROID || APP-IOS || APP-HARMONY
	// #ifdef APP-ANDROID
	const isDarkTheme = useFormThemeIsDark()
	// #endif
	const selectionStyle = useComputedStyle({
		pseudoElement: '::selection',
		properties: ['background-color']
	})
	const selectionColor = computed(() => {
		const value = selectionStyle.get('background-color')
		return typeof value == 'string' ? value : ''
	})
	// #ifdef APP-ANDROID
	const resolvedSelectionColor = computed(() : string => {
		return selectionColor.value || (isDarkTheme.value ? '#14324e' : '#c9d8ea')
	})
	watch(resolvedSelectionColor, (value : string) => {
		textareaView?.updateSelectionColor(value)
	})
	// #else
	watch(selectionColor, (value: string) => {
		textareaView?.updateSelectionColor(value)
	})
	// #endif
	// #ifdef APP-ANDROID
	const selectionHandleColor = computed(() : string => {
		return isDarkTheme.value ? '#146ee0' : '#156fdf'
	})
	watch(selectionHandleColor, (value : string) => {
		textareaView?.updateSelectionHandleColor(value)
	})
	// #endif
	// #endif

	const emit = defineEmits<{
		// @internal
		(e : 'update:value', value : string) : void
		(e : 'input', value : UniInputEvent) : void
		(e : 'focus', value : UniTextareaFocusEvent) : void
		(e : 'blur', value : UniTextareaBlurEvent) : void
		(e : 'keyboardheightchange', value : UniInputKeyboardHeightChangeEvent) : void
		(e : 'change', value : UniInputChangeEvent) : void
		(e : 'linechange', value : UniTextareaLineChangeEvent) : void
		(e : 'confirm', value : UniInputConfirmEvent) : void
	}>()

	// #ifdef APP-ANDROID
	function syncAndroidTextareaStyleProps() {
		textareaView?.updateFontSize(rpx2px(style.get('font-size')))
		textareaView?.updateColor(valueColor.value)
		textareaView?.updateCursorColor(resolvedCursorColor.value)
		textareaView?.updateSelectionColor(resolvedSelectionColor.value)
		textareaView?.updateSelectionHandleColor(selectionHandleColor.value)
		textareaView?.updateLineHeight(rpx2px(style.get('line-height')))
		textareaView?.updateLetterSpacing(rpx2px(style.get('letter-spacing')))
		textareaView?.updateFontWeight(style.get('font-weight'))
		textareaView?.updateFontStyle(style.get('font-style'))
		textareaView?.updateFontFamily(style.get('font-family'))
		textareaView?.updateTextAlign(style.get('text-align'))
		textareaView?.updateDirection(style.get('direction'))
	}
	// #endif

	function getInitValue() : string {
		return normalizeByMaxLength(props.value.toString())
	}

	function getMaxLength(value : number | string) : number {
		return typeof value == 'string' ? parseInt(value) : value
	}

	function normalizeByMaxLength(value : string) : string {
		const maxlength = getMaxLength(props.maxlength)
		if (maxlength >= 0) {
			return value.substring(0, maxlength)
		}
		return value
	}

	const initialValue = ref<string>(getInitValue())
	const textareaValue = ref<string>(initialValue.value)

	function emitModelValueOnInput(value : string) {
		if (props.valueModifiers?.lazy != true) {
			emit('update:value', value)
		}
	}

	function emitModelValueOnChange(value : string) {
		if (props.valueModifiers?.lazy == true) {
			textareaValue.value = value
			emit('update:value', value)
		}
	}

	const showPlaceholder = ref<boolean>(initialValue.value == '' && props.placeholder != '')

	// #ifdef APP-ANDROID
	watch(() => props.value, (newValue : string) => {
		if (newValue == textareaValue.value) return
		const value = newValue != null ? newValue : ''
		textareaValue.value = normalizeByMaxLength(value.toString())
		textareaView?.updateValue(textareaValue.value)
	})

	watch(() => [textareaValue.value, props.placeholder, isComposing.value], ([value, placeholder, composing] : [string, string, boolean]) => {
		showPlaceholder.value = value == '' && placeholder != '' && !composing;
	})

	watch(() => style.get('font-size'), (value : string) => {
		textareaView?.updateFontSize(rpx2px(value))
	})
	watch(valueColor, (value : string) => {
		textareaView?.updateColor(value)
	})
	watch(() => style.get('line-height'), (value : string) => {
		textareaView?.updateLineHeight(rpx2px(value))
	})
	watch(() => style.get('letter-spacing'), (value : string) => {
		textareaView?.updateLetterSpacing(rpx2px(value))
	})
	watch(() => style.get('font-weight'), (value : string) => {
		textareaView?.updateFontWeight(value)
	})
	watch(() => style.get('font-style'), (value : string) => {
		textareaView?.updateFontStyle(value)
	})
	watch(() => style.get('font-family'), (value : string) => {
		textareaView?.updateFontFamily(value)
	})
	watch(() => style.get('text-align'), (value : string) => {
		textareaView?.updateTextAlign(value)
	})
	watch(() => style.get('direction'), (value : string) => {
		textareaView?.updateDirection(value)
	})

	watch(() => props.disabled, (newValue : boolean) => {
		textareaView?.updateDisabled(newValue)
	})
	watch(() => props.maxlength, (newValue : number | string) => {
		const oldValue = textareaValue.value
		textareaValue.value = normalizeByMaxLength(textareaValue.value)
		if (textareaValue.value != oldValue) {
			textareaView?.updateValue(textareaValue.value)
		}
		textareaView?.updateMaxLength(getMaxLength(newValue))
	})
	// input 光标与键盘的距离，单位 px 。实际生效值会受可视区域高度限制
	watch(() => props.cursorSpacing, (newValue : number) => {
		textareaView?.updateCursorSpacing(newValue)
	})
	// 光标色：优先 cursor-color 属性，其次 CSS caret-color，都未设置时使用主题默认色
	const resolvedCursorColor = computed(() : string => {
		if (props.cursorColor != '') {
			return props.cursorColor
		}
		const caretColor = style.get('caret-color')
		return caretColor || (isDarkTheme.value ? '#0A84FF' : '#007AFF')
	})
	watch(resolvedCursorColor, (newValue : string) => {
		textareaView?.updateCursorColor(newValue)
	})

	watch(() => props.focus, (newValue : boolean) => {
		textareaView?.updateFocus(newValue)
	})

	watch(() => props.confirmType, (newValue : string) => {
		textareaView?.updateConfirmType(newValue)
	})

	watch(() => props.confirmHold, (newValue : boolean) => {
		textareaView?.updateConfirmHold(newValue)
	})

	watch(() => props.autoHeight, (newValue : boolean) => {
		syncAndroidTextareaAutoHeightStyle()
		textareaView?.updateAutoHeight(newValue)
	})

	watch(() => androidTextareaHeightStyle.get('height'), () => {
		rememberAndroidTextareaHeightIfNeeded()
	})

	watch(() => style.get('min-height'), (value : string) => {
		textareaView?.updateMinHeight(rpx2px(value))
	})

	watch(() => style.get('max-height'), (value : string) => {
		textareaView?.updateMaxHeight(rpx2px(value))
	})

	watch(() => props.cursor, (newValue : number) => {
		textareaView?.updateCursor(newValue)
	})

	watch(() => props.selectionStart, (newValue : number) => {
		textareaView?.updateSelectionStart(newValue)
	})

	watch(() => props.selectionEnd, (newValue : number) => {
		textareaView?.updateSelectionEnd(newValue)
	})

	watch(() => props.adjustPosition, (newValue : boolean) => {
		textareaView?.updateAdjustPosition(newValue)
	})

	watch(() => props.holdKeyboard, (newValue : boolean) => {
		textareaView?.updateHoldKeyboard(newValue)
	})
	// #endif

	const instance = getCurrentInstance()
	function onNativeViewReady() {
		if (!textareaView) return
		// #ifdef APP-HARMONY
		syncHarmonyTextareaAppearance()
		// #endif
		// #ifdef APP-ANDROID
		textareaView.beginUpdateBatch()
		textareaView.updateAutoHeight(props.autoHeight)
		syncAndroidTextareaStyleProps()
		// #endif

		const rawProps = instance.rawProps
		for(const key in rawProps) {
			switch (key) {
				case 'value':
					textareaView.updateValue(textareaValue.value)
					break
				// #ifndef APP-HARMONY
				case 'disabled':
					textareaView.updateDisabled(props.disabled)
					break
				// #endif
				case 'selection-start':
				case 'selectionStart':
					textareaView.updateSelectionStart(props.selectionStart)
					break
				case 'selection-end':
				case 'selectionEnd':
					textareaView.updateSelectionEnd(props.selectionEnd)
					break
				case 'auto-focus':
				case 'autoFocus':
					textareaView.updateAutoFocus(props.autoFocus)
					break
				case 'focus':
					textareaView.updateFocus(props.focus)
					break
				case 'confirm-type':
				case 'confirmType':
					textareaView.updateConfirmType(props.confirmType)
					break
				case 'confirm-hold':
				case 'confirmHold':
					textareaView.updateConfirmHold(props.confirmHold)
					break
				case 'auto-height':
				case 'autoHeight':
					// #ifndef APP-ANDROID
					textareaView.updateAutoHeight(props.autoHeight)
					// #endif
					break
				case 'adjust-position':
				case 'adjustPosition':
					textareaView.updateAdjustPosition(props.adjustPosition)
					break
				case 'hold-keyboard':
				case 'holdKeyboard':
					textareaView.updateHoldKeyboard(props.holdKeyboard)
					break
				case 'maxlength':
					textareaView.updateMaxLength(getMaxLength(props.maxlength))
					break
				// #ifndef APP-IOS || APP-HARMONY
				case 'cursor-color':
				case 'cursorColor':
					textareaView.updateCursorColor(props.cursorColor)
					break
				// #endif
				case 'cursor-spacing':
				case 'cursorSpacing':
					textareaView.updateCursorSpacing(props.cursorSpacing)
					break
				case 'cursor':
					textareaView.updateCursor(props.cursor)
					break
				default:
					break
			}
		}
		// #ifdef APP-IOS
		textareaView.updateColor(valueColor.value)
		// #endif
		// #ifdef APP-IOS || APP-HARMONY
		textareaView.updateCursorColor(caretColor.value)
		textareaView.updateSelectionColor(selectionColor.value)
		// #endif
		let updatePadding = false
		style.forEach((value, key) => {
			switch (key) {
				case 'font-size':
					textareaView.updateFontSize(typeof value == 'string' ? rpx2px(value) : undefined)
					break
				case 'line-height':
					textareaView.updateLineHeight(rpx2px(value as string))
					break
				case 'letter-spacing':
					textareaView.updateLetterSpacing(rpx2px(value as string))
					break
				case 'font-weight':
					textareaView.updateFontWeight(value as string)
					break
				case 'font-style':
					textareaView.updateFontStyle(value as string)
					break
				case 'font-family':
					textareaView.updateFontFamily(value as string)
					break
				case 'text-align':
					textareaView.updateTextAlign(value as string)
					break
				case 'direction':
					// #ifdef APP-IOS || APP-HARMONY
					textareaView.updateDirection(value as string)
					// #endif
					break
				case 'height':
					// #ifndef APP-ANDROID
					textareaView.updateHeight(rpx2px(value as string))
					// #endif
					break
				case 'min-height':
					textareaView.updateMinHeight(rpx2px(value as string))
					break
				case 'max-height':
					textareaView.updateMaxHeight(rpx2px(value as string))
					break
				case 'padding-top':
				case 'padding-right':
				case 'padding-bottom':
				case 'padding-left':
					updatePadding = true
					break
				default:
					break
			}
		})
		// #ifdef APP-IOS || APP-HARMONY
		if (updatePadding) syncTextareaPaddingStyle()
		// #endif
		// #ifdef APP-ANDROID
		textareaView.endUpdateBatch()
		// #endif
	}

	function onViewInit(e : UniNativeViewInitEvent) {
		// #ifdef APP-HARMONY
		// 首帧传入禁用状态、文字颜色及 auto-height 所需的初始值。
		textareaView = new NativeTextareaView(e.detail.element, {
			autoHeight: props.autoHeight,
			disabled: propDisabled.value,
			color: valueColor.value,
			value: textareaValue.value,
			fontSize: rpx2px(style.get('font-size')),
			lineHeight: rpx2px(style.get('line-height')),
			padding: style.get('padding'),
			paddingTop: rpx2px(style.get('padding-top')),
			paddingRight: rpx2px(style.get('padding-right')),
			paddingBottom: rpx2px(style.get('padding-bottom')),
			paddingLeft: rpx2px(style.get('padding-left')),
			minHeight: rpx2px(style.get('min-height')),
			maxHeight: rpx2px(style.get('max-height'))
		}, {
			inputEvent: onInput,
			focusEvent: onFocus,
			blurEvent: onBlur,
			keyboardHeightChangeEvent: onKeyboardHeightChange,
			changeEvent: onChange,
			confirmEvent: onConfirm,
			lineChangeEvent: onLineChange,
		});
		// #endif
		// #ifndef APP-HARMONY
		textareaView = new NativeTextareaView(e.detail.element);
		onNativeViewReady()
		// #endif
		// #ifdef APP-ANDROID
		scheduleAndroidTextareaAutoHeightStyleSync()
		// #endif
		// #ifdef APP-HARMONY
		setTimeout(() => {
			onNativeViewReady()
		}, 80)
		// #endif
	}

	// #ifdef APP-ANDROID
	function onInput(e : UniNativeViewEvent) {
		const newValue = e.detail.value ?? ""
		if (newValue !== textareaValue.value) {
			textareaValue.value = newValue
			emitModelValueOnInput(newValue)
			emit('input', e)
		}
	}

	function onFocus(e : UniNativeViewEvent) {
		isFocusing.value = true
		emit('focus', e)
	}

	function onBlur(e : UniNativeViewEvent) {
		isFocusing.value = false
		isComposing.value = false
		emit('blur', e)
	}

	function onKeyboardHeightChange(e : UniNativeViewEvent) {
		keyboardHeight.value = e.detail.height ?? 0
		emit('keyboardheightchange', e)
	}

	function onChange(e : UniNativeViewEvent) {
		emitModelValueOnChange(e.detail.value ?? textareaValue.value)
		emit('change', e)
	}

	function onLineChange(e : UniNativeViewEvent) {
		emit('linechange', e)
	}

	function onConfirm(e : UniNativeViewEvent) {
		emit('confirm', e)
	}
	// #endif
	// #ifdef APP-IOS
	function onInput(e : UniNativeViewEvent) {
		isComposing.value = !!e.detail.composing
		if (isComposing.value) {
			return
		}
		const newValue = e.detail.value;
		if (newValue !== textareaValue.value) {
			textareaValue.value = e.detail.value;
			emitModelValueOnInput(newValue)
			emit('input', e)
		}
	}

	function onFocus(e : UniNativeViewEvent) {
		isFocusing.value = true
		emit('focus', e)
	}

	function onBlur(e : UniNativeViewEvent) {
		isFocusing.value = false
		isComposing.value = false
		emit('blur', e)
	}

	function onKeyboardHeightChange(e : UniNativeViewEvent) {
		keyboardHeight.value = e.detail.height
		emit('keyboardheightchange', e)
	}

	function onChange(e : UniNativeViewEvent) {
		emitModelValueOnChange(e.detail.value ?? textareaValue.value)
		emit('change', e)
	}

	function onLineChange(e : UniNativeViewEvent) {
		emit('linechange', e)
	}

	function onConfirm(e : UniNativeViewEvent) {
		emit('confirm', e)
	}
	// #endif
	// #ifdef APP-HARMONY
	function onInput(e : UniInputEvent) {
		const newValue = e.detail.value
		if (newValue !== textareaValue.value) {
			textareaValue.value = newValue;
			emitModelValueOnInput(newValue)
			emit('input', e)
		}
	}

	function onFocus(e : UniInputFocusEvent) {
		isFocusing.value = true
		emit('focus', e)
	}

	function onBlur(e : UniInputBlurEvent) {
		isFocusing.value = false
		emit('blur', e)
	}

	function onKeyboardHeightChange(e : UniInputKeyboardHeightChangeEvent) {
		keyboardHeight.value = e.detail.height
		emit('keyboardheightchange', e)
	}

	function onChange(e : UniInputChangeEvent) {
		emitModelValueOnChange(e.detail.value)
		emit('change', e)
	}

	function onLineChange(e : UniTextareaLineChangeEvent) {
		emit('linechange', e)
	}

	function onConfirm(e : UniInputConfirmEvent) {
		emit('confirm', e)
	}
	// #endif

	const handleTouchStart = () => {
		// #ifdef APP-ANDROID || APP-HARMONY
		markEditorTouchStart()
		// #endif
		isTouching = true
	}

	const handleTouchEnd = (event : UniTouchEvent) => {
		// #ifdef APP-ANDROID
		const touch = event.changedTouches[0]
		textareaView?.cacheEditorTouchEnd(touch.clientX, touch.clientY)
		// #endif
		isTouching = false
	}

	onMounted(() => {
		// #ifdef APP-ANDROID || APP-HARMONY
		pageTouchEndId = proxy?.$page.onTouchEnd(() => {
			const recentEditorTouch = hasRecentEditorTouch()
			// #ifdef APP-ANDROID
			if (isFocusing.value && !isTouching && !recentEditorTouch) {
				textareaView?.handlePageTouchEndFocus()
			}
			// #endif
			// #ifdef APP-HARMONY
			if (!isTouching && !recentEditorTouch) {
				textareaView?.handlePageTouchEndFocus()
			}
			// #endif
		})
		// #endif

		// #ifndef APP-ANDROID
		watch(() => props.value, (newValue : string) => {
			if (newValue == textareaValue.value) return
			const value = newValue != null ? newValue : ''
			textareaValue.value = normalizeByMaxLength(value.toString())
			textareaView?.updateValue(textareaValue.value)
			// #ifdef APP-HARMONY
			textareaElement?.updateValue(textareaValue.value);
			// #endif
		})

		watch(() => [textareaValue.value, props.placeholder, isComposing.value], ([value, placeholder, composing] : [string, string, boolean]) => {
			showPlaceholder.value = value == '' && placeholder != '' && !composing;
		})

		watch(() => style.get('font-size'), (value : string) => {
			textareaView?.updateFontSize(rpx2px(value))
		})
		// #ifdef APP-IOS
		watch(() => valueColor.value, (value : string) => {
			textareaView?.updateColor(value)
		})
		// #endif
		// #ifdef APP-HARMONY
		watch([propDisabled, valueColor], syncHarmonyTextareaAppearance)
		// #endif
		watch(() => style.get('line-height'), (value : string) => {
			textareaView?.updateLineHeight(rpx2px(value))
		})
		watch(() => style.get('letter-spacing'), (value : string) => {
			textareaView?.updateLetterSpacing(rpx2px(value))
		})
		watch(() => style.get('font-weight'), (value : string) => {
			textareaView?.updateFontWeight(value)
		})
		watch(() => style.get('font-style'), (value : string) => {
			textareaView?.updateFontStyle(value)
		})
		watch(() => style.get('font-family'), (value : string) => {
			textareaView?.updateFontFamily(value)
		})
		watch(() => style.get('text-align'), (value : string) => {
			textareaView?.updateTextAlign(value)
		})
		watch(() => style.get('direction'), (value : string) => {
			textareaView?.updateDirection(value)
		})
		watch(() => style.get('height'), (value : string) => {
			textareaView?.updateHeight(rpx2px(value))
		})
		watch(() => style.get('min-height'), (value : string) => {
			textareaView?.updateMinHeight(rpx2px(value))
		})
		watch(() => style.get('max-height'), (value : string) => {
			textareaView?.updateMaxHeight(rpx2px(value))
		})
		// #ifdef APP-IOS || APP-HARMONY
		watch(() => style.get('padding-top'), () => {
			syncTextareaPaddingStyle()
		})
		watch(() => style.get('padding-right'), () => {
			syncTextareaPaddingStyle()
		})
		watch(() => style.get('padding-bottom'), () => {
			syncTextareaPaddingStyle()
		})
		watch(() => style.get('padding-left'), () => {
			syncTextareaPaddingStyle()
		})
		// #endif

		// #ifndef APP-HARMONY
		watch(() => props.disabled, (newValue : boolean) => {
			textareaView?.updateDisabled(newValue)
		})
		// #endif
		watch(() => props.maxlength, (newValue : number | string) => {
			const oldValue = textareaValue.value
			textareaValue.value = normalizeByMaxLength(textareaValue.value)
			if (textareaValue.value != oldValue) {
				textareaView?.updateValue(textareaValue.value)
				// #ifdef APP-HARMONY
				textareaElement?.updateValue(textareaValue.value);
				// #endif
			}
			textareaView?.updateMaxLength(getMaxLength(newValue))
		})
		// input 光标与键盘的距离，单位 px 。实际生效值会受可视区域高度限制
		watch(() => props.cursorSpacing, (newValue : number) => {
			textareaView?.updateCursorSpacing(newValue)
		})
		// #ifdef APP-IOS || APP-HARMONY
		watch(() => caretColor.value, (newValue : string) => {
			textareaView?.updateCursorColor(newValue)
		})
		// #endif

		watch(() => props.focus, (newValue : boolean) => {
			// #ifdef APP-HARMONY
			syncHarmonyTextareaAppearance()
			// #endif
			textareaView?.updateFocus(newValue)
		})

		watch(() => props.confirmType, (newValue : string) => {
			textareaView?.updateConfirmType(newValue)
		})

		watch(() => props.confirmHold, (newValue : boolean) => {
			textareaView?.updateConfirmHold(newValue)
		})

		watch(() => props.autoHeight, (newValue : boolean) => {
			textareaView?.updateAutoHeight(newValue)
		})

		watch(() => props.cursor, (newValue : number) => {
			textareaView?.updateCursor(newValue)
		})

		watch(() => props.selectionStart, (newValue : number) => {
			textareaView?.updateSelectionStart(newValue)
		})

		watch(() => props.selectionEnd, (newValue : number) => {
			textareaView?.updateSelectionEnd(newValue)
		})

		watch(() => props.adjustPosition, (newValue : boolean) => {
			textareaView?.updateAdjustPosition(newValue)
		})

		watch(() => props.holdKeyboard, (newValue : boolean) => {
			textareaView?.updateHoldKeyboard(newValue)
		})
		// #endif

		const formCtx = inject<TextareaInFormContext | null>(FORM_KEY, null)
		const target: ActivatableChild = {
			id: id,
			activate: (event: UniPointerEvent) => {
				const element = proxy?.$el
				if (element != null) dispatchLabelClick(element, event)
			},
			getDisabled: () => props.disabled === true || props.disabled === 'true'
		}
		if (labelCtx != null) labelCtx.register(target)
		if (id != null && id.length > 0) unregisterLabelTarget = registerLabelTarget(id, target)
		if (formCtx && props.name) {
			formCtx.registerField({
				name: props.name,
				getValue: () => textareaValue.value,
				reset: () => {
					textareaValue.value = normalizeByMaxLength(initialValue.value)
					// #ifdef APP-IOS
					textareaView?.updateValue(textareaValue.value)
					// #endif
				}
			})
		}
		setTimeout(() => {
			// #ifdef APP-ANDROID
			syncAndroidTextareaAutoHeightStyle()
			// #endif
		}, 80)

		// #ifdef APP-HARMONY
		if (proxy?.$el) {
			textareaElement = proxy.$el as unknown as UniTextareaElement;
			// 注册 onValueChange, set value 时更新内部 value 和 arkUI textarea
			textareaElement.onValueChange = (val : string) => {
				textareaValue.value = val;
				textareaView?.updateValue(val)
			}
			// 初始化 UniTextareaElement 内部 value
			textareaElement.updateValue(textareaValue.value);
		}
		// #endif
	})

	onBeforeUnmount(() => {
		// #ifdef APP-HARMONY
		textareaElement = null
		// #endif
		// #ifdef APP-ANDROID || APP-HARMONY
		if (pageTouchEndId != null) {
			proxy?.$page.offTouchEnd(pageTouchEndId)
		}
		// #endif

		const formCtx = inject<{ unregisterField : (name : string) => void } | null>(FORM_KEY, null)
		if (labelCtx != null) labelCtx.unregister(id)
		unregisterLabelTarget?.()
		unregisterLabelTarget = null
		if (formCtx && props.name) {
			formCtx.unregisterField(props.name)
		}
		textareaView?.destroy()
	})
</script>

<style>
	.uni-textarea-wrapper {
		width: 300px;
		/* #ifdef APP-ANDROID */
		height: 150px;
		/* #endif */
	}

	.uni-textarea-container {
		height: 100%;
	}

	.uni-textarea-placeholder {
		width: 100%;
		height: 100%;
		position: absolute;
		top: 0;
		left: 0;
		color: rgba(60, 60, 67, 0.30);
		font-size: var(--uni-textarea-placeholder-font-size, 16px);
	}
	@media (prefers-color-scheme: dark) {
		.uni-textarea-placeholder {
			color: rgba(255, 255, 255, 0.35);
		}
	}
</style>
