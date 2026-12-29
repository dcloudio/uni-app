import { UniTextareaElement } from './index.uts'
import { EditText, TextView } from 'android.widget'
import { InputType, TextWatcher, InputFilter, Editable } from 'android.text'
import { View, Gravity, KeyEvent, MotionEvent } from 'android.view'
import { EditorInfo } from 'android.view.inputmethod'
import { Context } from 'android.content'
import { Color, Rect } from 'android.graphics'
import { TypedValue } from 'android.util'
import WeakReference from 'java.lang.ref.WeakReference'
import ValueHelper from 'uts.sdk.modules.uniForm.ValueHelper'
import {
	toBoolean,
	parsePixelStyleValue,
	removeAndroidEditorFocusSink,
	UniAndroidEditorTouchCache,
	resolveAndroidTypeface,
	createAndroidCursorDrawable,
	applyAndroidCursorDrawable,
	CONFIRM_TYPES
} from './editor-utils.uts'
import { convertAndroidLogicalToNativePx, convertAndroidNativePxToLogicalPx } from './keyboard-manager.uts'
import { logAndroidTextareaAdjust, resolveInputBoxRect, UniAndroidAdjustPositionHelper } from './adjust-position.uts'
import { NativeEditorBase } from './editor-base.uts'

class UniAndroidTextareaEditText extends EditText {
	cursorScrollDeferred: boolean = false

	constructor(context: Context) {
		super(context)
	}

	override bringPointIntoView(offset: Int): Boolean {
		if (this.cursorScrollDeferred) return false
		return super.bringPointIntoView(offset)
	}
}

export class NativeTextareaView extends NativeEditorBase<UniAndroidTextareaEditText> {
	private maxLength: number = -1
	private beginEditValue: string = ''
	private autoHeight: boolean = false
	private minHeight: number = -1
	private maxHeight: number = -1
	private hasReceivedAutoHeightProp: boolean = false
	private lineHeight: number = 0
	private letterSpacing: number = 0
	private fontSizeStyleValue: string | null = null
	private lineHeightStyleValue: string | null = null
	private letterSpacingStyleValue: string | null = null
	private fontWeightStyleValue: string | null = null
	private fontStyleStyleValue: string | null = null
	private fontFamilyStyleValue: string | null = null
	private textAlignValue: string | null = null
	private directionValue: string = 'ltr'
	private heightChangeListener: View.OnLayoutChangeListener | null = null
	private heightAdjustRunnable: Runnable | null = null
	private heightLayoutCallbackId: number | null = null

	constructor(element: UniNativeViewElement) {
		super(element)
		let parentElement = this.element.parentElement
		while (parentElement != null) {
			if (parentElement instanceof UniTextareaElement) {
				parentElement.textareaView = new WeakReference(this)
				break
			}
			parentElement = parentElement.parentElement
		}
		this.adjustPositionHelper = new UniAndroidAdjustPositionHelper(this.element, (elementHeight: number, availableHeight: number): number => {
			return Math.max(0, elementHeight)
		})
		this.adjustPositionHelper?.setAllowRootTranslateAfterParentScroll(true)
		this.adjustPositionHelper?.setTraceCategory('textarea')
		this.bindView()
		this.element.setMeasureCallback((res: UniNativeMeasureSpecification): UniNativeMeasureSize => {
			const height = this.resolveMeasuredTextareaHeight(res)
			return UniNativeMeasureSize(res.width, height.toFloat())
		})
	}

	protected override trace(message: string) {
		logAndroidTextareaAdjust('native ' + message)
	}

	// UTS 桥接只导出当前类声明的方法，显式转发以保留组件 API。
	override getKeyboardLogicalWindowHeight(): number { return super.getKeyboardLogicalWindowHeight() }

	override onKeyboardAnimationBegin() { super.onKeyboardAnimationBegin() }

	override onKeyboardAnimationProgress(progress: number) { super.onKeyboardAnimationProgress(progress) }

	override onKeyboardAnimationEnd(hidden: boolean) { super.onKeyboardAnimationEnd(hidden) }

	override onKeyboardHeightChangedFromManager(height: number, duration: number) { super.onKeyboardHeightChangedFromManager(height, duration) }

	private resolveCursorBottomOffset(elementHeight: number, availableHeight: number): number {
		const targetBottomOffset = Math.max(0, elementHeight)
		if (targetBottomOffset <= availableHeight) return targetBottomOffset
		if (this.editorView == null) {
			this.trace('resolveCursorBottomOffset elementHeight=' + elementHeight + ' targetBottomOffset=' + targetBottomOffset + ' reason=noEditText')
			return targetBottomOffset
		}
		const layout = this.editorView!.getLayout()
		if (layout == null) {
			this.trace('resolveCursorBottomOffset elementHeight=' + elementHeight + ' targetBottomOffset=' + targetBottomOffset + ' reason=noLayout')
			return targetBottomOffset
		}

		let selectionStart = this.editorView!.getSelectionEnd()
		if (selectionStart < 0) {
			selectionStart = this.editorView!.getText()?.length ?? 0
		}

		const line = layout.getLineForOffset(selectionStart)
		const lineBottom = layout.getLineBottom(line)
		const paddingTop = this.editorView!.getTotalPaddingTop()
		const scrollY = this.editorView!.getScrollY()
		const elementRect = this.element.getBoundingClientRect()
		const boxRect = resolveInputBoxRect(this.element, elementRect)
		const cursorBottomOffset = elementRect.y - boxRect.y + ValueHelper.value2dip(lineBottom + paddingTop - scrollY)
		const clampedCursorBottomOffset = cursorBottomOffset > 0
			? Math.min(cursorBottomOffset, targetBottomOffset)
			: 0
		this.trace(
			'resolveCursorBottomOffset elementHeight=' + elementHeight
				+ ' selectionStart=' + selectionStart
				+ ' line=' + line
				+ ' lineBottom=' + lineBottom
				+ ' paddingTop=' + paddingTop
				+ ' scrollY=' + scrollY
				+ ' cursorBottomOffset=' + clampedCursorBottomOffset
				+ ' targetBottomOffset=' + targetBottomOffset
				+ ' returnValue=' + clampedCursorBottomOffset
		)
		return clampedCursorBottomOffset
	}

	private bindView() {
		const activity = this.element.getAndroidActivity()
		if (activity == null) return

		this.editorView = new UniAndroidTextareaEditText(activity)
		this.editorView!.setIncludeFontPadding(false)
		this.defaultSelectionColor = this.editorView!.getHighlightColor()
		this.editorView!.setBackgroundColor(Color.TRANSPARENT)
		this.cursorDrawable = createAndroidCursorDrawable(this.editorView!, Color.parseColor(this.defaultCursorColor))
		applyAndroidCursorDrawable(this.editorView!, this.cursorDrawable!, Color.parseColor(this.defaultCursorColor))
		this.editorView!.setTextColor(Color.BLACK)
		this.editorView!.setGravity(Gravity.TOP | Gravity.LEFT)
		this.editorView!.setPadding(0, 0, 0, 0)
		this.editorView!.setMinHeight(0)
		this.editorView!.setMinimumHeight(0)
		this.editorView!.setSingleLine(false)
		this.editorView!.setMinLines(1)
		this.editorView!.setMaxLines(100)
		this.editorView!.setHorizontallyScrolling(false)
		this.editorView!.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE)
		this.editorView!.setImeOptions(EditorInfo.IME_ACTION_UNSPECIFIED)
		this.editorView!.setRawInputType(InputType.TYPE_CLASS_TEXT)
		this.editorView!.setVerticalScrollBarEnabled(true)
		this.editorView!.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS)
		this.editorView!.setScrollContainer(true)
		this.setTouchScrollListener()
		this.adjustPositionHelper?.setCursorBottomOffsetResolver((elementHeight: number, availableHeight: number): number => {
			return this.resolveCursorBottomOffset(elementHeight, availableHeight)
		})
		this.addTextWatcher()
		this.setFocusChangeListener()
		this.setEditorActionListener()
		this.element.bindAndroidView(this.editorView!)
		this.observeTextareaHeight()
		this.ensureKeyboardLayoutObserver()
	}

	private observeTextareaHeight() {
		const editText = this.editorView
		if (editText == null) return
		const self = this
		this.heightChangeListener = new (class implements View.OnLayoutChangeListener {
			override onLayoutChange(v: View, left: Int, top: Int, right: Int, bottom: Int, oldLeft: Int, oldTop: Int, oldRight: Int, oldBottom: Int) {
				if (bottom - top <= 0 || bottom - top == oldBottom - oldTop) return
				self.ensureCursorVisibleAfterLayout(true)
			}
		})
		editText.addOnLayoutChangeListener(this.heightChangeListener!)
	}

	/**
	 * 重新激活选区控制器。
	 * TextView 在样式变更（font-size/color 等）时会调用 nullLayouts()，此时 prepareCursorControllers()
	 * 因 layout 为空而禁用选区控制器，本应由 onLayout 重新激活；但 textarea 高度多为 CSS 固定值，
	 * 布局尺寸不变不会触发 onLayout，控制器会一直禁用，导致长按无法选中文字。
	 * 通过切换 cursorVisible 可触发 prepareCursorControllers() 重新激活。
	 */
	private rearmSelectionController() {
		const editText = this.editorView
		if (editText == null || this.destroyed) return
		if (editText.getLayout() == null) return
		editText.setCursorVisible(false)
		editText.setCursorVisible(true)
	}

	private setTouchScrollListener() {
		if (this.editorView == null) return
		const self = this
		this.editorView!.setOnTouchListener(new (class implements View.OnTouchListener {
			override onTouch(v: View, event: MotionEvent): Boolean {
				const action = event.getActionMasked()
				if (action == MotionEvent.ACTION_DOWN) {
					// 保险：聚焦后若又发生样式变更（会置空 layout 并禁用选区控制器），
					// 在每次按下时重新激活一次，确保长按可以选中文字。
					self.rearmSelectionController()
				}
				if (action == MotionEvent.ACTION_DOWN || action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
					UniAndroidEditorTouchCache.recordNativeTouch(self.element)
				}
				const parent = v.getParent()
				const canScroll = self.isTextareaContentScrollable()
				if (canScroll) {
					switch (action) {
						case MotionEvent.ACTION_DOWN:
						case MotionEvent.ACTION_MOVE:
							parent?.requestDisallowInterceptTouchEvent(true)
							break
						case MotionEvent.ACTION_UP:
						case MotionEvent.ACTION_CANCEL:
							parent?.requestDisallowInterceptTouchEvent(false)
							break
					}
				} else if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
					parent?.requestDisallowInterceptTouchEvent(false)
				}
				return false
			}
		}))
	}

	private isTextareaContentScrollable(): boolean {
		if (this.editorView == null) return false
		return this.calculateContentHeight() > this.resolveTextareaHeight() + 1
	}

	private addTextWatcher() {
		if (this.editorView == null) return
		const self = this
		this.editorView!.addTextChangedListener(new (class implements TextWatcher {
			override beforeTextChanged(s: CharSequence, start: Int, count: Int, after: Int) {
				if (self.autoHeight && self.editorView != null) self.editorView!.cursorScrollDeferred = true
			}
			override onTextChanged(s: CharSequence, start: Int, before: Int, count: Int) {}
			override afterTextChanged(s: Editable) {
				if (s == null) return
				let text = s.toString()
				if (self.maxLength >= 0 && text.length > self.maxLength) {
					text = text.substring(0, self.maxLength)
					self.editorView?.setText(text)
					self.editorView?.setSelection(text.length)
					return
				}
				const cursor = self.editorView?.getSelectionStart() ?? 0
				self.dispatchInput(text, cursor, false)
				self.ensureCursorVisibleAfterLayout()
				self.refreshTextareaHeightForTextLayoutChange()
			}
		}))
	}

	private setFocusChangeListener() {
		if (this.editorView == null) return

		const self = this
		this.editorView!.setOnFocusChangeListener(new (class implements View.OnFocusChangeListener {
			override onFocusChange(v: View, hasFocus: boolean) {
				if (self.destroyed || self.editorView == null) {
					return
				}
				if (hasFocus) {
					self.isFocusing = true
					// 修复长按无法选中文字（多行且高度固定时）：
					// 组件同步样式（font-size/color 等）会触发 TextView 的 nullLayouts()，此时
					// prepareCursorControllers() 因 layout 为空而禁用选区控制器；控制器本应在 onLayout
					// 里重新激活，但 textarea 高度多为 CSS 固定值，布局尺寸不变不会触发 onLayout，
					// 控制器就会一直处于禁用状态，表现为长按不选中文字、无系统菜单。
					// 这里在获得焦点时主动触发一次 prepareCursorControllers 重新激活。
					self.rearmSelectionController()
					self.applyCursorColorIfNeeded()
					self.beginEditValue = self.editorView?.getText()?.toString() ?? ''
					self.trace('focus hasFocus=true keyboardHeight=' + self.keyboardHeight + ' adjustPosition=' + self.adjustPosition + ' cursorSpacing=' + self.cursorSpacing)
					self.ensureKeyboardLayoutObserver()
					self.keyboardManager?.setFocusedClient(self)
					self.keyboardHeight = self.keyboardManager?.getKeyboardHeight() ?? self.keyboardHeight
					self.adjustPositionHelper?.prepareForEditing(self.keyboardHeight)
					if (!self.adjustPosition) {
						self.adjustPositionHelper?.resetElementPosition()
					}
					self.dispatchFocusWhenReady()
					if (self.keyboardHeight > 0 && self.adjustPosition) {
						self.trace('focus invokingAdjust keyboardHeight=' + self.keyboardHeight + ' cursorSpacing=' + self.cursorSpacing)
						self.adjustPositionHelper?.adjustForKeyboardHeight(self.keyboardHeight, self.cursorSpacing)
						self.trace('focus invokedAdjust keyboardHeight=' + self.keyboardHeight + ' cursorSpacing=' + self.cursorSpacing)
					}
				} else {
					self.isFocusing = false
					self.pendingFocusDispatch = false
					const currentValue = self.editorView?.getText()?.toString() ?? ''
					const cursor = self.editorView?.getSelectionStart() ?? 0
					self.trace('focus hasFocus=false keyboardHeight=' + self.keyboardHeight + ' adjustPosition=' + self.adjustPosition + ' cursorSpacing=' + self.cursorSpacing + ' cursor=' + cursor)
					self.keyboardManager?.notifyBlur(self)
					// 不在这里立即复位：交给键盘收起动画按进度回落（点屏外收起时才能和键盘同步），
					// 复位由键盘高度归 0 的分支或动画结束时的 finalize 完成
					self.dispatchBlur(currentValue, cursor)
					if (self.beginEditValue != currentValue) {
						self.dispatchChange(currentValue)
					}
					self.beginEditValue = ''
				}
			}
		}))
	}

	private setEditorActionListener() {
		if (this.editorView == null) return

		const self = this
		this.editorView!.setOnEditorActionListener(new (class implements TextView.OnEditorActionListener {
			override onEditorAction(v: TextView, actionId: Int, event: KeyEvent | null): Boolean {
				if (actionId == EditorInfo.IME_ACTION_DONE ||
					actionId == EditorInfo.IME_ACTION_GO ||
					actionId == EditorInfo.IME_ACTION_SEARCH ||
					actionId == EditorInfo.IME_ACTION_SEND ||
					actionId == EditorInfo.IME_ACTION_NEXT) {
					self.dispatchConfirm(self.editorView?.getText()?.toString() ?? '')
					if (!self.confirmHold) {
						self.hideKeyboard()
					}
					return true
				}
				return false
			}
		}))
	}

	protected override prepareSoftInput(editor: EditText): boolean {
		const rect = new Rect()
		editor.getDrawingRect(rect)
		editor.requestRectangleOnScreen(rect, true)
		return true
	}

	private dispatchFocusWhenReady() {
		if (this.destroyed || this.editorView == null) {
			return
		}
		if (!this.isFocusing) {
			return
		}
		if (this.keyboardHeight > 0) {
			this.pendingFocusDispatch = false
			this.dispatchFocus(this.keyboardHeight, this.editorView?.getText()?.toString() ?? '')
			return
		}
		this.pendingFocusDispatch = true
		const self = this
		const editText = this.editorView
		if (editText == null) return
		editText.postDelayed(class implements Runnable {
			override run() {
				const currentEditText = self.editorView
				if (self.destroyed || currentEditText == null || !self.pendingFocusDispatch || !self.isFocusing) {
					return
				}
				self.pendingFocusDispatch = false
				self.dispatchFocus(self.keyboardHeight, currentEditText.getText()?.toString() ?? '')
			}
		}, 180)
	}

	override getValue(): string { return super.getValue() }

	override getEditText(): EditText | null { return super.getEditText() }

	updateValue(value: string) {
		if (this.editorView == null) return
		const currentText = this.editorView!.getText()?.toString() ?? ''
		if (currentText == value) return
		const selectionStart = this.editorView!.getSelectionStart()
		const selectionEnd = this.editorView!.getSelectionEnd()
		this.editorView!.setText(value)
		if (selectionStart >= 0 && selectionEnd >= 0) {
			const length = this.editorView!.getText()?.length ?? 0
			const start = Math.min(Math.max(0, selectionStart), length).toInt()
			const end = Math.min(Math.max(0, selectionEnd), length).toInt()
			this.editorView!.setSelection(start, end)
		}
		this.refreshTextareaHeightForTextLayoutChange()
	}

	updateDisabled(value: any) {
		if (this.editorView == null) return
		const disabled = toBoolean(value)
		this.editorView!.setEnabled(!disabled)
		this.editorView!.setFocusable(!disabled)
		this.editorView!.setFocusableInTouchMode(!disabled)
	}

	updateMaxLength(value: number) {
		this.maxLength = value
		if (this.editorView == null) return
		if (value >= 0) {
			this.editorView!.setFilters(arrayOf(new InputFilter.LengthFilter(value.toInt())))
		} else {
			this.editorView!.setFilters(arrayOf<InputFilter>())
		}
	}

	override updateCursorSpacing(value: number) { super.updateCursorSpacing(value) }

	override updateCursorColor(value: string) { super.updateCursorColor(value) }

	override updateSelectionHandleColor(value: string) { super.updateSelectionHandleColor(value) }

	override updateSelectionColor(value: string) { super.updateSelectionColor(value) }

	override updateAutoFocus(value: any) { super.updateAutoFocus(value) }

	override updateFocus(value: any) { super.updateFocus(value) }

	updateConfirmType(value: string) {
		if (this.editorView == null) return
		const imeOptions = CONFIRM_TYPES.get(value)
		if (imeOptions != null) {
			this.editorView!.setImeOptions(imeOptions)
		} else {
			this.editorView!.setImeOptions(EditorInfo.IME_ACTION_NONE)
		}
	}

	override updateConfirmHold(value: any) { super.updateConfirmHold(value) }

	override beginUpdateBatch() { super.beginUpdateBatch() }

	endUpdateBatch() {
		this.isBatchUpdating = false
		if (this.pendingBatchTypefaceApply) {
			this.pendingBatchTypefaceApply = false
			this.pendingBatchHeightRefresh = false
			this.applyTypeface()
			return
		}
		if (this.pendingBatchHeightRefresh) {
			this.pendingBatchHeightRefresh = false
			this.refreshTextareaHeightForTextLayoutChange()
		}
	}

	updateAutoHeight(value: any) {
		this.hasReceivedAutoHeightProp = true
		this.autoHeight = toBoolean(value)
		this.trace('updateAutoHeight autoHeight=' + this.autoHeight)
		if (this.editorView != null) {
			this.editorView!.setVerticalScrollBarEnabled(!this.autoHeight || this.maxHeight >= 0)
		}
		this.refreshTextareaHeightForTextLayoutChange()
	}

	updateMinHeight(value: string) {
		const height = parsePixelStyleValue(value)
		this.minHeight = height == null ? -1 : height
		this.refreshTextareaHeightForTextLayoutChange()
	}

	updateMaxHeight(value: string) {
		const height = parsePixelStyleValue(value)
		this.maxHeight = height == null ? -1 : height
		if (this.editorView != null) {
			this.editorView!.setVerticalScrollBarEnabled(!this.autoHeight || this.maxHeight >= 0)
		}
		this.refreshTextareaHeightForTextLayoutChange()
	}

	override updateCursor(value: number) { super.updateCursor(value) }

	override updateSelectionStart(value: number) { super.updateSelectionStart(value) }

	override updateSelectionEnd(value: number) { super.updateSelectionEnd(value) }

	override updateAdjustPosition(value: any) { super.updateAdjustPosition(value) }

	override updateHoldKeyboard(value: any) { super.updateHoldKeyboard(value) }

	updateFontSize(value: string | null) {
		if (this.editorView == null) return
		const fontSize = value == null || value == '' ? '16px' : value
		if (this.fontSizeStyleValue == fontSize) return
		try {
			const size = parseFloat(fontSize)
			if (isNaN(size)) {
				console.error('Invalid font size value: ' + value)
				return
			}
			const nativeSize = convertAndroidLogicalToNativePx(size, this.resolveNativeWindowHeight(), this.getKeyboardLogicalWindowHeight())
			this.fontSizeStyleValue = fontSize
			this.editorView!.setTextSize(TypedValue.COMPLEX_UNIT_PX, nativeSize.toFloat())
			this.applyLineHeight()
			this.refreshTextareaHeightForTextLayoutChange()
		} catch (e: Exception) {
			console.error('Invalid font size value: ' + value)
		}
	}

	override updateColor(value: string | null) { super.updateColor(value) }

	updateLineHeight(value: string | null) {
		const style = value == null || value == '' || value == 'normal' ? null : value
		if (this.lineHeightStyleValue == style) return
		const lineHeight = style == null ? 0 : parseFloat(style)
		if (!Number.isFinite(lineHeight)) return
		this.lineHeightStyleValue = style
		this.lineHeight = lineHeight
		this.applyLineHeight()
		this.refreshTextareaHeightForTextLayoutChange()
	}

	updateLetterSpacing(value: string | null) {
		if (this.letterSpacingStyleValue == value) return
		if (this.editorView == null || value == null || value == '') {
			this.letterSpacingStyleValue = value
			this.letterSpacing = 0
			if (this.editorView != null) {
				this.editorView!.setLetterSpacing(0.0.toFloat())
				this.refreshTextareaHeightForTextLayoutChange()
			}
			return
		}
		try {
			let spacing: number = 0
			if (value.endsWith('em')) {
				const textSize = this.editorView!.getTextSize()
				spacing = parseFloat(value.substring(0, value.length - 2)) * textSize
			} else if (value.endsWith('px')) {
				spacing = parseFloat(value.substring(0, value.length - 2))
				spacing = convertAndroidLogicalToNativePx(spacing, this.resolveNativeWindowHeight(), this.getKeyboardLogicalWindowHeight())
			} else {
				spacing = parseFloat(value)
				spacing = convertAndroidLogicalToNativePx(spacing, this.resolveNativeWindowHeight(), this.getKeyboardLogicalWindowHeight())
			}
			if (isNaN(spacing)) {
				console.error('Invalid letter spacing value: ' + value)
				return
			}
			this.letterSpacingStyleValue = value
			this.letterSpacing = spacing
			const textSize = this.editorView!.getTextSize()
			if (textSize > 0) {
				this.editorView!.setLetterSpacing((spacing / textSize).toFloat())
			}
			this.refreshTextareaHeightForTextLayoutChange()
		} catch (e: Exception) {
			console.error('Invalid letter spacing value: ' + value)
		}
	}

	updateFontWeight(value: string | null) {
		if (this.editorView == null) return
		if (this.fontWeightStyleValue == value) return
		this.fontWeightStyleValue = value
		this.applyTypeface()
	}

	updateFontStyle(value: string | null) {
		if (this.editorView == null) return
		if (this.fontStyleStyleValue == value) return
		this.fontStyleStyleValue = value
		this.applyTypeface()
	}

	updateFontFamily(value: string | null) {
		if (this.editorView == null) return
		if (this.fontFamilyStyleValue == value) return
		this.fontFamilyStyleValue = value
		this.applyTypeface()
	}

	private applyTypeface() {
		if (this.editorView == null) return
		if (this.isBatchUpdating) {
			this.pendingBatchTypefaceApply = true
			return
		}

		try {
			const typeface = resolveAndroidTypeface(this.fontFamilyStyleValue, this.fontWeightStyleValue, this.fontStyleStyleValue)
			this.editorView!.setTypeface(typeface)
			this.applyLineHeight()
			this.refreshTextareaHeightForTextLayoutChange()
		} catch (e: Exception) {
			console.error('Invalid font style: ' + this.fontFamilyStyleValue)
		}
	}

	updateTextAlign(value: string | null) {
		if (this.editorView == null) return
		this.textAlignValue = value == 'left' || value == 'center' || value == 'right' ? value : null
		this.applyTextareaTextDirection()
	}

	updateDirection(value: string | null) {
		if (this.editorView == null) return
		this.directionValue = value == 'rtl' ? 'rtl' : 'ltr'
		this.applyTextareaTextDirection()
	}

	private applyTextareaTextDirection() {
		if (this.editorView == null) return
		const isRtl = this.directionValue == 'rtl'
		this.editorView!.setLayoutDirection(isRtl ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR)
		this.editorView!.setTextDirection(isRtl ? View.TEXT_DIRECTION_FIRST_STRONG_RTL : View.TEXT_DIRECTION_FIRST_STRONG_LTR)
		let horizontalGravity = isRtl ? Gravity.RIGHT : Gravity.LEFT
		if (this.textAlignValue == 'center') {
			horizontalGravity = Gravity.CENTER_HORIZONTAL
		} else if (this.textAlignValue == 'left') {
			horizontalGravity = Gravity.LEFT
		} else if (this.textAlignValue == 'right') {
			horizontalGravity = Gravity.RIGHT
		}
		this.editorView!.setGravity(Gravity.TOP | horizontalGravity)
	}

	override cacheEditorTouchEnd(clientX: number, clientY: number) { super.cacheEditorTouchEnd(clientX, clientY) }

	override handlePageTouchEndFocus() { super.handlePageTouchEndFocus() }

	destroy() {
		this.destroyed = true
		this.pendingFocusDispatch = false
		const editText = this.editorView
		if (editText != null) {
			if (this.heightChangeListener != null) editText.removeOnLayoutChangeListener(this.heightChangeListener!)
			if (this.heightAdjustRunnable != null) editText.removeCallbacks(this.heightAdjustRunnable!)
			editText.setOnFocusChangeListener(null)
			editText.setOnEditorActionListener(null)
			editText.setOnTouchListener(null)
		}
		this.heightChangeListener = null
		this.heightAdjustRunnable = null
		if (this.heightLayoutCallbackId != null) {
			this.element.uniPage.offLayoutChange(this.heightLayoutCallbackId!)
			this.heightLayoutCallbackId = null
		}
		this.keyboardManager?.unregisterClient(this)
		this.keyboardManager = null
		this.adjustPositionHelper?.destroy()
		this.adjustPositionHelper = null
		removeAndroidEditorFocusSink(this.blurFocusSink)
		this.blurFocusSink = null
		let parentElement = this.element.parentElement
		while (parentElement != null) {
			if (parentElement instanceof UniTextareaElement) {
				if (parentElement.textareaView?.get() === this) {
					parentElement.textareaView = null
				}
				break
			}
			parentElement = parentElement.parentElement
		}
		this.rootView = null
		this.editorView = null
		UTSAndroid.destroyInstance(this)
	}

	protected override applySelectionRequest() {
		this.pendingSelectionApply = false
		if (this.editorView == null) {
			this.clearSelectionRequest()
			return
		}
		const text = this.editorView!.getText()
		if (text == null) {
			this.clearSelectionRequest()
			return
		}
		const length = text.length
		if (this.pendingSelectionStart >= 0 && this.pendingSelectionEnd >= 0) {
			if (this.pendingSelectionStart <= this.pendingSelectionEnd) {
				const start = Math.min(Math.max(0, this.pendingSelectionStart), length).toInt()
				const end = Math.min(Math.max(0, this.pendingSelectionEnd), length).toInt()
				this.editorView!.setSelection(start, end)
			}
			this.clearSelectionRequest()
			return
		}
		if (this.pendingSelectionStart >= 0) {
			this.applyCursorPosition(this.pendingSelectionStart)
			this.clearSelectionRequest()
			return
		}
		if (this.pendingSelectionEnd >= 0) {
			this.applyCursorPosition(this.pendingSelectionEnd)
			this.clearSelectionRequest()
			return
		}
		if (this.pendingCursorPosition >= 0) {
			this.applyCursorPosition(this.pendingCursorPosition)
		} else if (this.pendingCursorPosition == -1) {
			this.editorView!.setSelection(length.toInt())
		}
		this.clearSelectionRequest()
	}

	private applyCursorPosition(value: number) {
		if (this.editorView == null) return
		const text = this.editorView!.getText()
		if (text == null) return
		const position = Math.min(Math.max(0, value), text.length).toInt()
		this.editorView!.setSelection(position)
	}

	private applyLineHeight() {
		const editText = this.editorView
		if (editText == null) return
		const fontSize = editText.getTextSize()
		const metrics = editText.getPaint().getFontMetricsInt()
		const naturalHeight = metrics.descent - metrics.ascent
		const style = this.lineHeightStyleValue
		// 默认行高允许负间距，显式正行高以自然行高为下限。
		let extraSpacing: number = fontSize - naturalHeight
		if (style != null && this.lineHeight > 0) {
			const targetHeight = style.endsWith('em')
				? this.lineHeight * fontSize
				: convertAndroidLogicalToNativePx(this.lineHeight, this.resolveNativeWindowHeight(), this.getKeyboardLogicalWindowHeight())
			extraSpacing = Math.max(0, targetHeight - naturalHeight)
		}
		editText.setLineSpacing(extraSpacing.toFloat(), 1.0.toFloat())
	}

	private calculateContentHeight(): number {
		const editText = this.editorView
		const nativeMeasureWidth = editText?.getWidth() ?? editText?.getMeasuredWidth() ?? 0
		const nativeContentHeight = this.calculateContentNativeHeightForMeasureWidth(nativeMeasureWidth)
		const logicalContentHeight = convertAndroidNativePxToLogicalPx(
			nativeContentHeight,
			this.resolveNativeWindowHeight(),
			this.getKeyboardLogicalWindowHeight()
		)
		return Math.max(0, logicalContentHeight)
	}

	private calculateContentNativeHeightForMeasureWidth(nativeMeasureWidth: number): number {
		const editText = this.editorView
		if (editText == null) {
			return 0
		}
		if (nativeMeasureWidth > 0) {
			const widthSpec = View.MeasureSpec.makeMeasureSpec(nativeMeasureWidth.toInt(), View.MeasureSpec.EXACTLY)
			const heightSpec = View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED)
			editText.measure(widthSpec, heightSpec)
			if (editText.getMeasuredHeight() > 0) {
				return editText.getMeasuredHeight()
			}
		}
		let nativeTextHeight: number = 0
		const layout = editText.getLayout()
		if (layout != null && layout.getLineCount() > 0) {
			nativeTextHeight = layout.getLineTop(layout.getLineCount())
			if (editText.getCompoundPaddingTop() == 0 && editText.getCompoundPaddingBottom() == 0 && this.autoHeight) {
				nativeTextHeight = layout.getLineTop((layout.getLineCount() - 1).toInt()) + Math.max(editText.getLineHeight(), editText.getTextSize())
			}
		} else if (editText.getMeasuredHeight() > 0 && nativeMeasureWidth > 0) {
			nativeTextHeight = editText.getMeasuredHeight() - editText.getCompoundPaddingTop() - editText.getCompoundPaddingBottom()
		} else {
			const lineCount = Math.max(1, editText.getLineCount())
			const nativeLineHeight = Math.max(editText.getLineHeight(), editText.getTextSize())
			nativeTextHeight = lineCount * nativeLineHeight
		}
		const nativeContentHeight = Math.max(0, nativeTextHeight)
			+ editText.getCompoundPaddingTop()
			+ editText.getCompoundPaddingBottom()
		return Math.max(0, nativeContentHeight)
	}

	private resolveClampedAutoHeight(contentHeight: number): number {
		let height = contentHeight
		if (this.minHeight >= 0 && height < this.minHeight) {
			height = this.minHeight
		}
		if (this.maxHeight >= 0 && height > this.maxHeight) {
			height = this.maxHeight
		}
		return height
	}

	private resolveTextareaHeight(): number {
		const editText = this.editorView
		let nativeHeight = editText?.getHeight() ?? 0
		if (nativeHeight <= 0) {
			nativeHeight = editText?.getMeasuredHeight() ?? 0
		}
		if (nativeHeight > 0) {
			const actual = convertAndroidNativePxToLogicalPx(
				nativeHeight,
				this.resolveNativeWindowHeight(),
				this.getKeyboardLogicalWindowHeight()
			)
			// flex 可将 auto-height 的可视高度限制在内容高度以内。
			return this.autoHeight ? Math.min(actual, this.resolveClampedAutoHeight(this.calculateContentHeight())) : actual
		}
		return this.autoHeight ? this.resolveClampedAutoHeight(this.calculateContentHeight()) : 0
	}

	private resolveMeasuredTextareaHeight(res: UniNativeMeasureSpecification): number {
		const heightMode = res.heightMode.toString()
		// auto-height 时高度只由内容（及 min/max-height）决定，不接受父容器的测量约束：
		// 否则内容会被父容器压回去（如 scroll-view 场景），父容器拿不到溢出高度、无法滚动。
		if (heightMode == 'Exactly' && !this.autoHeight) {
			return Math.max(0, res.height)
		}
		if (!this.autoHeight) {
			return 0
		}
		let height = this.calculateContentNativeHeightForMeasureWidth(res.width)
		if (height <= 0) {
			height = this.calculateContentNativeHeightForMeasureWidth(0)
		}
		const nativeWindowHeight = this.resolveNativeWindowHeight()
		const logicalWindowHeight = this.getKeyboardLogicalWindowHeight()
		if (this.minHeight >= 0) {
			const nativeMinHeight = convertAndroidLogicalToNativePx(this.minHeight, nativeWindowHeight, logicalWindowHeight)
			if (height < nativeMinHeight) {
				height = nativeMinHeight
			}
		}
		if (this.maxHeight >= 0) {
			const nativeMaxHeight = convertAndroidLogicalToNativePx(this.maxHeight, nativeWindowHeight, logicalWindowHeight)
			if (height > nativeMaxHeight) {
				height = nativeMaxHeight
			}
		}
		return Math.max(0, height)
	}

	private invalidateTextareaMeasure() {
		this.element.setDirty()
		const editText = this.editorView
		if (editText == null) return
		editText.requestLayout()
		editText.invalidate()
	}

	private ensureCursorVisibleAfterLayout(layoutReady: boolean = false) {
		const editText = this.editorView
		if (this.destroyed || editText == null) return
		if (!this.autoHeight && this.heightAdjustRunnable != null) editText.removeCallbacks(this.heightAdjustRunnable!)
		const self = this
		const helper = this.adjustPositionHelper
		const generation = helper?.getSessionGeneration() ?? -1
		this.heightAdjustRunnable = new (class implements Runnable {
			override run() {
				if (self.destroyed || self.editorView !== editText || self.heightAdjustRunnable !== this) return
				self.heightAdjustRunnable = null
				self.scrollCursorIntoView()
				if (self.isFocusing && self.adjustPosition && self.keyboardHeight > 0) {
					helper?.adjustForKeyboardHeight(self.keyboardHeight, self.cursorSpacing, generation, false)
				}
				if (self.heightAdjustRunnable == null) editText.cursorScrollDeferred = false
			}
		})
		if (this.autoHeight) {
			editText.cursorScrollDeferred = true
			const afterLayout = () => {
				editText.postOnAnimation(new (class implements Runnable {
					override run() {
						self.heightAdjustRunnable?.run()
					}
				}))
			}
			if (layoutReady) {
				afterLayout()
			} else if (this.heightLayoutCallbackId == null) {
				this.heightLayoutCallbackId = this.element.uniPage.onLayoutChange((result) => {
					if (self.heightLayoutCallbackId != null) self.element.uniPage.offLayoutChange(self.heightLayoutCallbackId!)
					self.heightLayoutCallbackId = null
					afterLayout()
				})
			}
		} else {
			editText.post(this.heightAdjustRunnable!)
		}
	}

	private scrollCursorIntoView() {
		const editText = this.editorView
		if (this.destroyed || editText == null) return
		if (this.autoHeight && !this.isTextareaContentScrollable()) {
			editText.scrollTo(editText.getScrollX(), 0)
			return
		}
		const layout = editText.getLayout()
		if (layout == null) return
		const selectionEnd = editText.getSelectionEnd()
		const textLength = editText.getText()?.length ?? 0
		const offset = Math.min(Math.max(0, selectionEnd >= 0 ? selectionEnd : textLength), textLength).toInt()
		const line = layout.getLineForOffset(offset)
		const lineTop = layout.getLineTop(line)
		const lineBottom = layout.getLineBottom(line)
		const viewportHeight = editText.getHeight()
			- editText.getCompoundPaddingTop()
			- editText.getCompoundPaddingBottom()
		if (viewportHeight <= 0) return
		let scrollY = editText.getScrollY()
		if (lineBottom - scrollY > viewportHeight) {
			scrollY = lineBottom - viewportHeight
		} else if (lineTop < scrollY) {
			scrollY = lineTop
		}
		const maxScrollY = Math.max(0, layout.getHeight() - viewportHeight)
		scrollY = Math.min(Math.max(0, scrollY), maxScrollY).toInt()
		if (scrollY != editText.getScrollY()) {
			editText.scrollTo(editText.getScrollX(), scrollY)
		}
	}

	private refreshTextareaHeightForTextLayoutChange() {
		if (this.isBatchUpdating) {
			this.pendingBatchHeightRefresh = true
			return
		}
		if (!this.hasReceivedAutoHeightProp) {
			return
		}
		this.updateTextareaHeight()
		this.dispatchLineChange()
	}

	private resetTextareaScrollIfContentFits(height: number) {
		if (!this.autoHeight || this.editorView == null) return
		const contentHeight = this.calculateContentHeight()
		if (contentHeight <= height + 1) {
			this.editorView!.scrollTo(0, 0)
		}
	}

	private updateTextareaHeight() {
		const height = this.resolveTextareaHeight()
		const lineCount = this.editorView?.getLineCount() ?? -1
		const nativeLineHeight = this.editorView?.getLineHeight() ?? -1
		this.trace(
			'updateTextareaHeight resolved=' + height
				+ ' autoHeight=' + this.autoHeight
				+ ' lineCount=' + lineCount
				+ ' nativeLineHeight=' + nativeLineHeight
		)
		this.invalidateTextareaMeasure()
		this.resetTextareaScrollIfContentFits(height)
	}

	private dispatchInput(value: string, cursor: number, composing: boolean) {
		const detail = new UTSJSONObject()
		detail.set('value', value)
		detail.set('cursor', cursor)
		detail.set('composing', composing)
		const event = new UniNativeViewEvent('input', detail)
		this.element.dispatchEvent(event)
	}

	private dispatchLineChange() {
		if (this.editorView == null) return
		const lineCount = this.editorView!.getLineCount()
		const contentHeight = this.calculateContentHeight()
		this.trace('dispatchLineChange lineCount=' + lineCount + ' height=' + contentHeight)
		const detail = new UTSJSONObject()
		detail.set('lineCount', lineCount)
		detail.set('height', contentHeight)
		const event = new UniNativeViewEvent('linechange', detail)
		this.element.dispatchEvent(event)
	}
}
