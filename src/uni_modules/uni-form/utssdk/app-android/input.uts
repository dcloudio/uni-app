import { UniInputElement } from './index.uts'
import { EditText, TextView } from 'android.widget'
import {
	InputType,
	TextWatcher,
	InputFilter,
	Editable,
	TextPaint
} from 'android.text'
import PasswordTransformationMethod from 'android.text.method.PasswordTransformationMethod'
import HideReturnsTransformationMethod from 'android.text.method.HideReturnsTransformationMethod'
import {
	View,
	Gravity,
	KeyEvent,
	ViewTreeObserver,
	MotionEvent
} from 'android.view'
import { EditorInfo } from 'android.view.inputmethod'
import { Color, Rect, Paint } from 'android.graphics'
import { Build } from 'android.os'
import { TypedValue } from 'android.util'
import WeakReference from 'java.lang.ref.WeakReference'
import {
	toBoolean,
	removeAndroidEditorFocusSink,
	UniAndroidEditorTouchCache,
	resolveAndroidTypeface,
	createAndroidCursorDrawable,
	applyAndroidCursorDrawable,
	CONFIRM_TYPES
} from './editor-utils.uts'
import { convertAndroidLogicalToNativePx } from './keyboard-manager.uts'
import { logAndroidInputAdjust, resolveInputBoxRect, UniAndroidAdjustPositionHelper } from './adjust-position.uts'
import { NativeEditorBase } from './editor-base.uts'

/**
 * 输入类型映射
 */
const INPUT_TYPES: Map<string, Int> = new Map([
	['text', InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_NORMAL],
	['number', InputType.TYPE_CLASS_NUMBER],
	['digit', InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL],
	['tel', InputType.TYPE_CLASS_PHONE],
	['email', InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS],
	['url', InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI],
	['password', InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD],
	['safe-password', InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD],
])

/**
 * Android 端原生输入框视图实现
 */
export class NativeInputView extends NativeEditorBase<EditText> {
	/** 最大输入长度 */
	private maxLength: number = -1
	/** 开始编辑时的值，用于判断是否触发 change 事件 */
	private beginEditValue: string = ""
	/** 是否为密码类型 */
	private isPassword: boolean = false
	/** 当前输入类型 */
	private currentType: string = 'text'
	/** 当前文字水平对齐方式 */
	private textAlignValue: string | null = null
	private directionValue: string = 'ltr'
	private initialFontSize: string | null = null
	private initialColor: string | null = null
	private initialLetterSpacing: string | null = null
	private initialFontWeight: string | null = null
	private initialFontStyle: string | null = null
	private initialFontFamily: string | null = null
	private initialTextAlign: string | null = null
	private initialDirection: string | null = null
	private fontWeightStyleValue: string | null = null
	private fontStyleStyleValue: string | null = null
	private fontFamilyStyleValue: string | null = null
	/** 是否已调度 input scroll 同步 */
	private pendingInputTextScroll: boolean = false
	private hasInputMeasureCallback: boolean = false
	private firstFramePreDrawBlockCount: number = 0
	private lastMeasuredInputHeight: number = -1

	constructor(
		element: UniNativeViewElement,
		initialFontSize: string | null,
		initialColor: string | null,
		initialLetterSpacing: string | null,
		initialFontWeight: string | null,
		initialFontStyle: string | null,
		initialFontFamily: string | null,
		initialTextAlign: string | null,
		initialDirection: string | null,
		initialValue: string,
		initialType: string,
		initialDisabled: any,
		initialSelectionStart: number,
		initialSelectionEnd: number,
		initialAutoFocus: any,
		initialFocus: any,
		initialCursor: number,
		initialConfirmType: string,
		initialConfirmHold: any,
		initialAdjustPosition: any,
		initialHoldKeyboard: any,
		initialPassword: any,
		initialMaxLength: number,
		initialCursorColor: string,
		initialCursorSpacing: number
	) {
		super(element)
		this.initialFontSize = initialFontSize
		this.initialColor = initialColor
		this.initialLetterSpacing = initialLetterSpacing
		this.initialFontWeight = initialFontWeight
		this.initialFontStyle = initialFontStyle
		this.initialFontFamily = initialFontFamily
		this.initialTextAlign = initialTextAlign
		this.initialDirection = initialDirection
		let parentElement = this.element.parentElement
		while (parentElement != null) {
			if (parentElement instanceof UniInputElement) {
				parentElement.inputView = new WeakReference(this)
				break
			}
			parentElement = parentElement.parentElement
		}
		this.adjustPositionHelper = new UniAndroidAdjustPositionHelper(this.element, (elementHeight: number, availableHeight: number): number => {
			return Math.max(0, elementHeight)
		})
		this.adjustPositionHelper?.setAllowRootTranslateAfterParentScroll(true)

		this.bindView()
		this.applyInitialInputProps(
			initialValue,
			initialType,
			initialDisabled,
			initialSelectionStart,
			initialSelectionEnd,
			initialAutoFocus,
			initialFocus,
			initialCursor,
			initialConfirmType,
			initialConfirmHold,
			initialAdjustPosition,
			initialHoldKeyboard,
			initialPassword,
			initialMaxLength,
			initialCursorColor,
			initialCursorSpacing
		)
	}

	private applyInitialInputProps(
		value: string,
		type: string,
		disabled: any,
		selectionStart: number,
		selectionEnd: number,
		autoFocus: any,
		focus: any,
		cursor: number,
		confirmType: string,
		confirmHold: any,
		adjustPosition: any,
		holdKeyboard: any,
		password: any,
		maxLength: number,
		cursorColor: string,
		cursorSpacing: number
	) {
		this.beginUpdateBatch()
		this.updateValue(value)
		this.updateType(type)
		this.updateDisabled(disabled)
		this.updateSelectionStart(selectionStart)
		this.updateSelectionEnd(selectionEnd)
		this.updateAutoFocus(autoFocus)
		this.updateFocus(focus)
		this.updateCursor(cursor)
		this.updateConfirmType(confirmType)
		this.updateConfirmHold(confirmHold)
		this.updateAdjustPosition(adjustPosition)
		this.updateHoldKeyboard(holdKeyboard)
		this.updatePassword(password)
		this.updateMaxLength(maxLength)
		this.updateCursorColor(cursorColor)
		this.updateCursorSpacing(cursorSpacing)
		this.endUpdateBatch()
	}

	private ensureInputMeasureCallback() {
		if (this.hasInputMeasureCallback) return
		this.hasInputMeasureCallback = true
		this.element.setMeasureCallback((res: UniNativeMeasureSpecification): UniNativeMeasureSize => {
			const result = this.resolveMeasuredInputHeight(res)
			this.lastMeasuredInputHeight = result
			return UniNativeMeasureSize(res.width, result.toFloat())
		})
	}

	protected override trace(message: string) {
		logAndroidInputAdjust('native ' + message)
	}

	private isInsideListView(): boolean {
		let parentElement = this.element.parentElement
		while (parentElement != null) {
			const tagName = parentElement.tagName.toUpperCase()
			if (tagName == 'LIST-VIEW' || tagName == 'LISTVIEW' || tagName.indexOf('LIST-VIEW') >= 0 || tagName.indexOf('LISTVIEW') >= 0) {
				return true
			}
			parentElement = parentElement.parentElement
		}
		return false
	}

	// UTS 桥接只导出当前类声明的方法，显式转发以保留组件 API。
	override getKeyboardLogicalWindowHeight(): number { return super.getKeyboardLogicalWindowHeight() }

	override onKeyboardAnimationBegin() { super.onKeyboardAnimationBegin() }

	override onKeyboardAnimationProgress(progress: number) { super.onKeyboardAnimationProgress(progress) }

	override onKeyboardAnimationEnd(hidden: boolean) { super.onKeyboardAnimationEnd(hidden) }

	override onKeyboardHeightChangedFromManager(height: number, duration: number) { super.onKeyboardHeightChangedFromManager(height, duration) }

	/**
	 * 绑定原生视图
	 */
	private bindView() {
		const activity = this.element.getAndroidActivity()
		if (activity == null) return

		this.editorView = new EditText(activity)
		this.defaultSelectionColor = this.editorView!.getHighlightColor()
		this.editorView!.setBackgroundColor(Color.TRANSPARENT)
		this.cursorDrawable = createAndroidCursorDrawable(this.editorView!, Color.parseColor(this.defaultCursorColor))
		applyAndroidCursorDrawable(this.editorView!, this.cursorDrawable!, Color.parseColor(this.defaultCursorColor))
		this.editorView!.setTextColor(Color.BLACK)
		this.editorView!.setGravity(Gravity.CENTER_VERTICAL)
		this.editorView!.setPadding(0, 0, 0, 0)
		this.editorView!.setIncludeFontPadding(false)

		// 设置单行模式
		this.editorView!.setMaxLines(1)
		// input 必须保持 Android 单行输入语义，不能通过关闭横向滚动来规避布局问题。
		this.syncInputSingleLineState()
		this.applyInitialTextStyleBeforeBind()
		this.ensureInputMeasureCallback()

		// 添加文本变化监听
		this.addTextWatcher()

		// 原生 EditText 触摸是“点在当前编辑器内”的最可靠信号，避免全屏后页面 touchEnd 误触发 blur。
		this.setTouchListener()
		this.setInputScrollListener()

		// 设置焦点变化监听
		this.setFocusChangeListener()

		// 设置键盘动作监听
		this.setEditorActionListener()

		// 绑定原生视图
		this.element.bindAndroidView(this.editorView!)
		this.installFirstFrameHeightGuard()
		this.ensureKeyboardLayoutObserver()
	}

	private installFirstFrameHeightGuard() {
		const editText = this.editorView
		if (editText == null) return

		const self = this
		editText.getViewTreeObserver().addOnPreDrawListener(new (class implements ViewTreeObserver.OnPreDrawListener {
			override onPreDraw(): Boolean {
				const expectedHeight = self.lastMeasuredInputHeight > 0 ? self.lastMeasuredInputHeight : self.resolveInputSingleLineNativeHeight()
				let actualHeight = editText.getHeight()
				const parent = editText.getParent()
				if (parent instanceof View) {
					const parentHeight = (parent as View).getHeight()
					if (actualHeight <= 0 || parentHeight < actualHeight) {
						actualHeight = parentHeight
					}
				}

				if (expectedHeight > 0 && actualHeight < expectedHeight && self.firstFramePreDrawBlockCount < 3) {
					self.firstFramePreDrawBlockCount++
					self.invalidateInputMeasure()
					return false
				}

				editText.getViewTreeObserver().removeOnPreDrawListener(this)
				return true
			}
		}))
	}

	private applyInitialTextStyleBeforeBind() {
		if (this.editorView == null) return

		this.updateFontSize(this.initialFontSize)
		this.updateColor(this.initialColor)
		this.updateLetterSpacing(this.initialLetterSpacing)
		this.fontWeightStyleValue = this.initialFontWeight
		this.fontStyleStyleValue = this.initialFontStyle
		this.fontFamilyStyleValue = this.initialFontFamily
		this.applyTypeface()
		this.updateTextAlign(this.initialTextAlign)
		this.updateDirection(this.initialDirection)
	}

	private setTouchListener() {
		if (this.editorView == null) return
		const self = this
		this.editorView!.setOnTouchListener(new (class implements View.OnTouchListener {
			override onTouch(v: View, event: MotionEvent): Boolean {
				const action = event.getActionMasked()
				if (action == MotionEvent.ACTION_DOWN || action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
					UniAndroidEditorTouchCache.recordNativeTouch(self.element)
				}
				return false
			}
		}))
	}

	private setInputScrollListener() {
		if (this.editorView == null || Build.VERSION.SDK_INT < 23) return
		const self = this
		this.editorView!.setOnScrollChangeListener(new (class implements View.OnScrollChangeListener {
			override onScrollChange(v: View, scrollX: Int, scrollY: Int, oldScrollX: Int, oldScrollY: Int) {
				if (v instanceof EditText) {
					const editText = v as EditText
					const targetScrollY = self.resolveInputVerticalScrollY(editText)
					if (scrollY != targetScrollY) {
						editText.setScrollY(targetScrollY)
					}
				}
			}
		}))
	}

	private resolveInputVerticalScrollY(editText: EditText): Int {
		const layout = editText.getLayout()
		if (layout == null) return 0
		const viewportHeight = editText.getHeight()
			- editText.getCompoundPaddingTop()
			- editText.getCompoundPaddingBottom()
		if (viewportHeight <= 0) return 0
		return Math.max(0, layout.getHeight() - viewportHeight).toInt()
	}

	private syncInputSingleLineState() {
		if (this.editorView == null) return

		const selectionStart = this.editorView!.getSelectionStart()
		const selectionEnd = this.editorView!.getSelectionEnd()
		this.editorView!.setSingleLine(true)
		this.editorView!.setMaxLines(1)
		this.editorView!.setHorizontallyScrolling(true)
		this.applyPasswordTransformationIfNeeded()
		if (selectionStart >= 0 && selectionEnd >= 0) {
			const length = this.editorView!.getText()?.length ?? 0
			const start = Math.min(Math.max(0, selectionStart), length).toInt()
			const end = Math.min(Math.max(0, selectionEnd), length).toInt()
			this.editorView!.setSelection(start, end)
		}
		this.syncInputTextScrollIfNeeded()
	}

	private isPasswordInputMode(): boolean {
		return this.isPassword || this.currentType == 'password' || this.currentType == 'safe-password'
	}

	private applyPasswordTransformationIfNeeded() {
		if (this.editorView == null) return

		if (this.isPasswordInputMode()) {
			this.editorView!.setTransformationMethod(PasswordTransformationMethod.getInstance())
		} else {
			this.editorView!.setTransformationMethod(HideReturnsTransformationMethod.getInstance())
		}
	}

	private shouldSyncInputTextScroll(): boolean {
		return this.textAlignValue == 'center' || this.textAlignValue == 'right'
	}

	private syncInputTextScrollIfNeeded() {
		if (this.directionValue == 'rtl') return
		if (this.shouldSyncInputTextScroll()) {
			this.scheduleInputTextScrollSync()
			return
		}
		this.syncLeftInputCursorScroll()
	}

	private syncLeftInputCursorScroll() {
		const editText = this.editorView
		if (this.destroyed || editText == null || this.resolveInputHorizontalGravity() != Gravity.LEFT) return
		const layout = editText.getLayout()
		if (layout == null) return
		const hspace = editText.getWidth() - editText.getCompoundPaddingLeft() - editText.getCompoundPaddingRight()
		if (hspace <= 0) return
		const textLength = editText.getText()?.length ?? 0
		let selection = editText.getSelectionEnd()
		if (selection < 0) {
			selection = editText.getSelectionStart()
		}
		if (selection < 0) {
			selection = textLength
		}
		const offset = Math.min(Math.max(0, selection), textLength).toInt()
		const line = layout.getLineForOffset(offset)
		const lineRight = Math.ceil(layout.getLineRight(line))
		const cursorX = layout.getPrimaryHorizontal(offset)
		let targetScrollX: number = editText.getScrollX()
		if (cursorX - targetScrollX > hspace) {
			targetScrollX = cursorX - hspace
		} else if (cursorX < targetScrollX) {
			targetScrollX = cursorX
		}
		const maxScrollX = Math.max(0, lineRight - hspace)
		targetScrollX = Math.min(Math.max(0, targetScrollX), maxScrollX)
		const nextScrollX = targetScrollX.toInt()
		if (nextScrollX != editText.getScrollX()) {
			editText.scrollTo(nextScrollX, 0)
		}
	}

	private scheduleInputTextScrollSync() {
		const editText = this.editorView
		if (editText == null || this.pendingInputTextScroll) return

		this.pendingInputTextScroll = true
		const self = this
		editText.post(class implements Runnable {
			override run() {
				self.pendingInputTextScroll = false
				self.applyInputTextScroll()
			}
		})
	}

	private applyInputTextScroll() {
		const editText = this.editorView
		if (this.destroyed || editText == null || this.directionValue == 'rtl' || !this.shouldSyncInputTextScroll()) return
		const layout = editText.getLayout()
		if (layout == null) return

		const textLength = editText.getText()?.length ?? 0
		let selection = editText.getSelectionStart()
		if (selection < 0) {
			selection = textLength
		}
		const offset: Int = Math.min(Math.max(0, selection), textLength).toInt()
		const line: Int = layout.getLineForOffset(offset)
		const left = Math.floor(layout.getLineLeft(line))
		const right = Math.ceil(layout.getLineRight(line))
		const textWidth = right - left
		const hspace = editText.getWidth() - editText.getCompoundPaddingLeft() - editText.getCompoundPaddingRight()
		if (hspace <= 0) return

		let targetScrollX: number = editText.getScrollX()
		const gravity = editText.getGravity() & Gravity.HORIZONTAL_GRAVITY_MASK
		if (textWidth <= hspace) {
			if (gravity == Gravity.CENTER_HORIZONTAL) {
				targetScrollX = left - (hspace - textWidth) / 2.0
			} else if (gravity == Gravity.RIGHT) {
				targetScrollX = right - hspace
			} else {
				targetScrollX = left
			}
		} else {
			const cursorX = layout.getPrimaryHorizontal(offset)
			const minScrollX = left
			const maxScrollX = right - hspace
			targetScrollX = cursorX - hspace + 4
			if (targetScrollX < minScrollX) {
				targetScrollX = minScrollX
			} else if (targetScrollX > maxScrollX) {
				targetScrollX = maxScrollX
			}
		}
		const nextScrollX = targetScrollX.toInt()
		if (nextScrollX != editText.getScrollX()) {
			editText.scrollTo(nextScrollX, 0)
		}
	}

	/**
	 * 添加文本变化监听器
	 */
	private addTextWatcher() {
		if (this.editorView == null) return
		const self = this
		this.editorView!.addTextChangedListener(new (class implements TextWatcher {
			override beforeTextChanged(s: CharSequence, start: Int, count: Int, after: Int) {}

			override onTextChanged(s: CharSequence, start: Int, before: Int, count: Int) {}

			override afterTextChanged(s: Editable) {
				if (s == null) return

				let text = s.toString()

				// 处理最大长度限制
				if (self.maxLength >= 0 && text.length > self.maxLength) {
					text = text.substring(0, self.maxLength)
					self.editorView?.setText(text)
					self.editorView?.setSelection(text.length)
					return
				}

				// 获取光标位置
				const cursor = self.editorView?.getSelectionStart() ?? 0

				self.syncInputTextScrollIfNeeded()
				// 派发 input 事件
				self.dispatchInput(text, cursor)
			}
		}))
	}

	/**
	 * 设置焦点变化监听器
	 */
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
					self.applyCursorColorIfNeeded()
					self.beginEditValue = self.editorView?.getText()?.toString() ?? ""
					self.trace('focus hasFocus=true keyboardHeight=' + self.keyboardHeight + ' adjustPosition=' + self.adjustPosition + ' cursorSpacing=' + self.cursorSpacing)
					self.ensureKeyboardLayoutObserver()
					self.keyboardManager?.setFocusedClient(self)
					self.keyboardHeight = self.keyboardManager?.getKeyboardHeight() ?? self.keyboardHeight
					self.adjustPositionHelper?.prepareForEditing(self.keyboardHeight)
					if (!self.adjustPosition) {
						self.adjustPositionHelper?.resetElementPosition()
					}
					if (!self.isInsideListView()) {
						self.revealFocusedInput()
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
					const currentValue = self.editorView?.getText()?.toString() ?? ""
					const cursor = self.editorView?.getSelectionStart() ?? 0
					self.trace('focus hasFocus=false keyboardHeight=' + self.keyboardHeight + ' adjustPosition=' + self.adjustPosition + ' cursorSpacing=' + self.cursorSpacing + ' cursor=' + cursor)
					self.keyboardManager?.notifyBlur(self)
					// 不在这里立即复位：交给键盘收起动画按进度回落（点屏外收起时才能和键盘同步），
					// 复位由键盘高度归 0 的分支或动画结束时的 finalize 完成

					// 触发 blur 事件
					self.dispatchBlur(currentValue, cursor)

					// 触发 change 事件
					if (self.beginEditValue != currentValue) {
						self.dispatchChange(currentValue)
					}
					self.beginEditValue = ""
				}
			}
		}))
	}

	/**
	 * 设置键盘动作监听器
	 */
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

					// 派发 confirm 事件
					self.dispatchConfirm(self.editorView?.getText()?.toString() ?? "")

					// 如果不是 confirmHold，则收起键盘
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
		if (!this.isInsideListView()) this.revealFocusedInput()
		return this.currentType != 'none'
	}

	private dispatchFocusWhenReady() {
		if (this.destroyed || this.editorView == null) {
			return
		}
		if (!this.isFocusing) {
			return
		}
		if (this.currentType == 'none' || this.keyboardHeight > 0) {
			this.pendingFocusDispatch = false
			this.dispatchFocus(this.keyboardHeight, this.editorView?.getText()?.toString() ?? "")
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
				self.dispatchFocus(self.keyboardHeight, currentEditText.getText()?.toString() ?? "")
			}
		}, 180)
	}

	private revealFocusedInput() {
		if (this.editorView == null) return
		const rect = new Rect()
		this.editorView!.getDrawingRect(rect)
		const elementRect = this.element.getBoundingClientRect()
		const inputRect = resolveInputBoxRect(this.element, elementRect)
		const nativeWindowHeight = this.resolveNativeWindowHeight()
		const logicalWindowHeight = this.getKeyboardLogicalWindowHeight()
		const extraTop = elementRect.y - inputRect.y
		const extraBottom = inputRect.y + inputRect.height - (elementRect.y + elementRect.height)
		if (extraTop > 0) {
			rect.top -= Math.ceil(convertAndroidLogicalToNativePx(extraTop, nativeWindowHeight, logicalWindowHeight)).toInt()
		}
		if (extraBottom > 0) {
			rect.bottom += Math.ceil(convertAndroidLogicalToNativePx(extraBottom, nativeWindowHeight, logicalWindowHeight)).toInt()
		}
		this.editorView!.requestRectangleOnScreen(rect, true)
	}

	override getValue(): string { return super.getValue() }

	override getEditText(): EditText | null { return super.getEditText() }

	/**
	 * 更新输入值
	 */
	updateValue(value: string) {
		if (this.editorView == null) return

		const currentText = this.editorView!.getText()?.toString() ?? ""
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
		this.syncInputTextScrollIfNeeded()
	}

	/**
	 * 更新是否禁用
	 */
	updateDisabled(value: any) {
		if (this.editorView == null) return
		this.editorView!.setEnabled(!toBoolean(value))
	}

	/**
	 * 更新输入类型
	 */
	updateType(value: string) {
		if (this.editorView == null) return

		this.currentType = value
		if (Build.VERSION.SDK_INT >= 21) {
			this.editorView!.setShowSoftInputOnFocus(value != 'none')
		}
		const inputType = this.isPasswordInputMode()
			? InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD
			: (INPUT_TYPES.get(value) ?? InputType.TYPE_CLASS_TEXT)
		this.editorView!.setInputType(inputType)
		this.syncInputSingleLineState()
		this.applyCursorColorIfNeeded()
	}

	/**
	 * 更新是否为密码类型
	 */
	updatePassword(value: any) {
		if (this.editorView == null) return

		this.isPassword = toBoolean(value)
		this.updateType(this.currentType)
	}

	/**
	 * 更新最大输入长度
	 */
	updateMaxLength(value: number) {
		this.maxLength = value
		if (this.editorView == null) return

		if (value >= 0) {
			// 设置输入过滤器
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

	/**
	 * 更新键盘确认按钮类型
	 */
	updateConfirmType(value: string) {
		if (this.editorView == null) return

		const imeOptions = CONFIRM_TYPES.get(value)
		if (imeOptions != null) {
			this.editorView!.setImeOptions(imeOptions)
		} else {
			this.editorView!.setImeOptions(EditorInfo.IME_ACTION_DONE)
		}
	}

	override updateConfirmHold(value: any) { super.updateConfirmHold(value) }

	override updateCursor(value: number) { super.updateCursor(value) }

	override updateSelectionStart(value: number) { super.updateSelectionStart(value) }

	override updateSelectionEnd(value: number) { super.updateSelectionEnd(value) }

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
				this.syncInputTextScrollIfNeeded()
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
			this.syncInputTextScrollIfNeeded()
		}
		this.clearSelectionRequest()
	}

	private applyCursorPosition(value: number) {
		if (this.editorView == null) return
		const text = this.editorView!.getText()
		if (text == null) return
		const position = Math.min(Math.max(0, value), text.length).toInt()
		this.editorView!.setSelection(position)
		this.syncInputTextScrollIfNeeded()
	}

	private resolveInputSingleLineNativeHeight(): number {
		const editText = this.editorView
		if (editText == null) {
			return 0
		}

		const paint = new TextPaint(Paint.ANTI_ALIAS_FLAG)
		paint.density = editText.getResources().getDisplayMetrics().density
		paint.setTextSize(editText.getTextSize())
		paint.setTypeface(editText.getTypeface())
		const fontHeight = Math.max(0, paint.getFontMetricsInt(null))
		const result = fontHeight
			+ editText.getCompoundPaddingTop()
			+ editText.getCompoundPaddingBottom()
		return result
	}

	private resolveMeasuredInputHeight(res: UniNativeMeasureSpecification): number {
		const heightMode = res.heightMode.toString()
		if (heightMode == 'Exactly') {
			return Math.max(0, res.height)
		}
		let height = this.resolveInputSingleLineNativeHeight()
		if (heightMode == 'AtMost' && res.height >= 0) {
			height = Math.min(height, res.height)
		}
		return Math.max(0, height)
	}

	private invalidateInputMeasure() {
		this.element.setDirty()
		const editText = this.editorView
		if (editText == null) return
		editText.requestLayout()
		editText.invalidate()
	}

	private refreshInputHeightForStyleChange() {
		if (this.isBatchUpdating) {
			this.pendingBatchHeightRefresh = true
			return
		}
		this.invalidateInputMeasure()
	}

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
			this.invalidateInputMeasure()
		}
	}

	override updateAdjustPosition(value: any) { super.updateAdjustPosition(value) }

	override updateHoldKeyboard(value: any) { super.updateHoldKeyboard(value) }

	/**
	 * 更新字体大小
	 */
	updateFontSize(value: string | null) {
		if (this.editorView == null || value == null || value == "") return

		try {
			// 解析字体大小，支持 px 单位
			let size: number = 14
			if (value.endsWith("px")) {
				const numStr = value.substring(0, value.length - 2)
				size = parseFloat(numStr)
			} else {
				size = parseFloat(value)
			}
			if (isNaN(size)) {
				console.error('Invalid font size value: ' + value)
				return
			}
			const nativeSize = convertAndroidLogicalToNativePx(size, this.resolveNativeWindowHeight(), this.getKeyboardLogicalWindowHeight())
			this.editorView!.setTextSize(TypedValue.COMPLEX_UNIT_PX, nativeSize.toFloat())
			this.editorView!.requestLayout()
			this.editorView!.invalidate()
			this.refreshInputHeightForStyleChange()
			this.syncInputTextScrollIfNeeded()
		} catch (e: Exception) {
			console.error("Invalid font size value: " + value)
		}
	}

	override updateColor(value: string | null) { super.updateColor(value) }

	/**
	 * 更新行高
	 * Android EditText 单行模式暂不支持
	 */
	updateLineHeight(value: string | null) {
		// Android EditText 单行模式暂不支持行高设置
	}

	/**
	 * 更新字间距
	 * Android 暂不支持
	 */
	updateLetterSpacing(value: string | null) {
		if (this.editorView == null || value == null || value == "") return

		try {
			let spacing: number = 0
			if (value.endsWith("px")) {
				const numStr = value.substring(0, value.length - 2)
				spacing = parseFloat(numStr)
			} else if (value.endsWith("em")) {
				spacing = parseFloat(value.substring(0, value.length - 2)) * this.editorView!.getTextSize()
			} else {
				spacing = parseFloat(value)
				spacing = convertAndroidLogicalToNativePx(spacing, this.resolveNativeWindowHeight(), this.getKeyboardLogicalWindowHeight())
			}
			if (isNaN(spacing)) {
				console.error('Invalid letter spacing value: ' + value)
				return
			}
			if (value.endsWith("px")) {
				spacing = convertAndroidLogicalToNativePx(spacing, this.resolveNativeWindowHeight(), this.getKeyboardLogicalWindowHeight())
			}
			this.editorView!.setLetterSpacing((spacing / this.editorView!.getTextSize()).toFloat())
			this.editorView!.requestLayout()
			this.editorView!.invalidate()
			this.refreshInputHeightForStyleChange()
		} catch (e: Exception) {
			console.error("Invalid letter spacing value: " + value)
		}
	}

	/**
	 * 更新字体粗细
	 */
	updateFontWeight(value: string | null) {
		if (this.editorView == null || this.fontWeightStyleValue == value) return
		this.fontWeightStyleValue = value
		this.applyTypeface()
	}

	/**
	 * 更新字体样式
	 */
	updateFontStyle(value: string | null) {
		if (this.editorView == null || this.fontStyleStyleValue == value) return
		this.fontStyleStyleValue = value
		this.applyTypeface()
	}

	/**
	 * 更新字体名称
	 */
	updateFontFamily(value: string | null) {
		if (this.editorView == null || this.fontFamilyStyleValue == value) return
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
			this.editorView!.requestLayout()
			this.editorView!.invalidate()
			this.refreshInputHeightForStyleChange()
		} catch (e: Exception) {
			console.error('Invalid font style: ' + this.fontFamilyStyleValue)
		}
	}

	/**
	 * 更新文字对齐方式
	 */
	updateTextAlign(value: string | null) {
		if (this.editorView == null) return
		this.textAlignValue = value == 'left' || value == 'center' || value == 'right' ? value : null
		this.applyInputTextDirection()
	}

	updateDirection(value: string | null) {
		if (this.editorView == null) return
		this.directionValue = value == 'rtl' ? 'rtl' : 'ltr'
		this.applyInputTextDirection()
	}

	private resolveInputHorizontalGravity(): Int {
		if (this.textAlignValue == 'center') return Gravity.CENTER_HORIZONTAL
		if (this.textAlignValue == 'left') return Gravity.LEFT
		if (this.textAlignValue == 'right') return Gravity.RIGHT
		return this.directionValue == 'rtl' ? Gravity.RIGHT : Gravity.LEFT
	}

	private applyInputTextDirection() {
		if (this.editorView == null) return
		const isRtl = this.directionValue == 'rtl'
		this.editorView!.setLayoutDirection(isRtl ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR)
		this.editorView!.setTextDirection(isRtl ? View.TEXT_DIRECTION_FIRST_STRONG_RTL : View.TEXT_DIRECTION_FIRST_STRONG_LTR)
		const horizontalGravity = this.resolveInputHorizontalGravity()
		this.editorView!.setGravity(Gravity.CENTER_VERTICAL | horizontalGravity)
		if (!isRtl && horizontalGravity == Gravity.LEFT) {
			this.editorView!.scrollTo(0, 0)
		}
		this.syncInputSingleLineState()
	}

	/**
	 * 派发输入事件
	 */
	private dispatchInput(value: string, cursor: number) {
		const detail = new UTSJSONObject()
		detail.set("value", value)
		detail.set("cursor", cursor)
		const event = new UniNativeViewEvent("input", detail)
		this.element.dispatchEvent(event)
	}

	override cacheEditorTouchEnd(clientX: number, clientY: number) { super.cacheEditorTouchEnd(clientX, clientY) }

	override handlePageTouchEndFocus() { super.handlePageTouchEndFocus() }

	/**
	 * 销毁资源
	 */
	destroy() {
		this.destroyed = true
		this.pendingFocusDispatch = false
		const editText = this.editorView
		if (editText != null) {
			editText.setOnFocusChangeListener(null)
			editText.setOnEditorActionListener(null)
			editText.setOnTouchListener(null)
		}
		this.keyboardManager?.unregisterClient(this)
		this.keyboardManager = null
		this.adjustPositionHelper?.destroy()
		this.adjustPositionHelper = null
		removeAndroidEditorFocusSink(this.blurFocusSink)
		this.blurFocusSink = null
		let parentElement = this.element.parentElement
		while (parentElement != null) {
			if (parentElement instanceof UniInputElement) {
				if (parentElement.inputView?.get() === this) {
					parentElement.inputView = null
				}
				break
			}
			parentElement = parentElement.parentElement
		}
		this.rootView = null
		this.editorView = null
		UTSAndroid.destroyInstance(this)
	}
}
