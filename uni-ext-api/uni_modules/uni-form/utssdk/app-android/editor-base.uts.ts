import { EditText } from 'android.widget'
import { View } from 'android.view'
import { InputMethodManager } from 'android.view.inputmethod'
import { Context } from 'android.content'
import { Color } from 'android.graphics'
import { GradientDrawable } from 'android.graphics.drawable'
import {
	toBoolean,
	blurAndroidEditor,
	isAndroidCurrentFocusView,
	UniAndroidEditorTouchCache,
	parseAndroidColorValue,
	applyAndroidCursorDrawable,
	applyAndroidSelectionHandleColor
} from './editor-utils.uts'
import { UniAndroidKeyboardClient, UniAndroidKeyboardManager } from './keyboard-manager.uts'
import { UniAndroidAdjustPositionHelper } from './adjust-position.uts'

// 每个编辑器持有独立状态，键盘管理器和避让会话由 input、textarea 共享。
export abstract class NativeEditorBase<T extends EditText> implements UniAndroidKeyboardClient {
	/** 原生视图元素 */
	protected element: UniNativeViewElement
	/** 原生 EditText 控件 */
	protected editorView: T | null = null
	/** 是否正在聚焦 */
	protected isFocusing: boolean = false
	/** 点击键盘确认按钮时保持键盘 */
	protected confirmHold: boolean = false
	/** 点击编辑器外部时保持键盘 */
	private holdKeyboard: boolean = false
	/** 是否自动调整位置 */
	protected adjustPosition: boolean = true
	/** 键盘高度 */
	protected keyboardHeight: number = 0
	/** 根视图 */
	protected rootView: View | null = null
	/** 光标与键盘距离 */
	protected cursorSpacing: number = 0
	/** 待应用的光标起始位置 */
	protected pendingSelectionStart: number = -1
	/** 待应用的光标结束位置 */
	protected pendingSelectionEnd: number = -1
	/** 待应用的 cursor 位置，-2 表示无请求，-1 表示末尾 */
	protected pendingCursorPosition: number = -2
	/** 是否已调度光标请求 */
	protected pendingSelectionApply: boolean = false
	/** 是否正在批量更新样式 */
	protected isBatchUpdating: boolean = false
	/** 批量更新结束后是否需要同步高度 */
	protected pendingBatchHeightRefresh: boolean = false
	protected pendingBatchTypefaceApply: boolean = false
	/** 光标默认颜色 */
	protected defaultCursorColor: string = '#3393E2'
	/** 光标颜色 */
	protected cursorColorValue: string = ''
	protected defaultSelectionColor: Int = 0
	/** 光标 drawable */
	protected cursorDrawable: GradientDrawable | null = null
	/** 页面偏移辅助 */
	protected adjustPositionHelper: UniAndroidAdjustPositionHelper | null = null
	protected keyboardManager: UniAndroidKeyboardManager | null = null
	protected pendingFocusDispatch: boolean = false
	protected focusRequestRevision: number = 0
	protected blurFocusSink: View | null = null
	protected destroyed: boolean = false

	constructor(element: UniNativeViewElement) {
		this.element = element
	}

	protected abstract trace(message: string): void
	protected abstract applySelectionRequest(): void
	protected abstract prepareSoftInput(editor: EditText): boolean

	getKeyboardLogicalWindowHeight(): number {
		return this.element.uniPage.height
	}

	onKeyboardAnimationBegin() {
		this.adjustPositionHelper?.setSystemAnimationActive(true)
	}

	onKeyboardAnimationProgress(progress: number) {
		this.adjustPositionHelper?.setSystemAnimationProgress(progress)
	}

	onKeyboardAnimationEnd(hidden: boolean) {
		if (hidden) {
			this.adjustPositionHelper?.finalizeSystemAnimation()
			return
		}
		// 弹出动画结束：结束"驱动中"状态，但保留让开位移
		this.adjustPositionHelper?.setSystemAnimationActive(false)
	}

	onKeyboardHeightChangedFromManager(height: number, duration: number) {
		this.keyboardHeight = height
		const helper = this.adjustPositionHelper
		if (height > 0) helper?.keyboardHeightBecamePositive()
		const sessionGeneration = helper?.getSessionGeneration() ?? -1
		if (this.pendingFocusDispatch && height > 0) {
			this.pendingFocusDispatch = false
			this.dispatchFocus(height, this.editorView?.getText()?.toString() ?? "")
		}
		this.dispatchKeyboardHeightChange(height, duration)
		if (height <= 0) {
			helper?.resetSessionPosition(sessionGeneration)
			// 兜底：万一系统没有回调收起动画（动画被取消等），超时后强制复位，避免页面卡在让开位置
			const self = this
			setTimeout(() => {
				if (self.keyboardHeight <= 0) {
					helper?.forceResetSessionPosition(sessionGeneration)
				}
			}, 800)
			return
		}
		if (this.adjustPosition && this.isFocusing) {
			this.trace('keyboardManager invokingAdjust keyboardHeight=' + height + ' cursorSpacing=' + this.cursorSpacing)
			helper?.adjustForKeyboardHeight(height, this.cursorSpacing, sessionGeneration)
			this.trace('keyboardManager invokedAdjust keyboardHeight=' + height + ' cursorSpacing=' + this.cursorSpacing)
		}
	}

	protected resolveNativeWindowHeight(): number {
		if (this.rootView != null) {
			return this.rootView!.getHeight()
		}
		const activity = this.element.getAndroidActivity()
		if (activity == null) {
			return 0
		}
		const decorView = activity.getWindow().getDecorView()
		return decorView?.getHeight() ?? 0
	}

	/**
	 * 隐藏键盘
	 */
	protected hideKeyboard() {
		if (this.editorView == null) return

		const activity = this.element.getAndroidActivity()
		if (activity == null) return

		const imm = activity.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
		const editText = this.editorView
		if (editText == null) return
		editText.postDelayed(class implements Runnable {
			override run() {
				imm.hideSoftInputFromWindow(editText.getWindowToken(), 0)
			}
		}, 16)
	}

	/**
	 * 显示键盘
	 */
	protected showKeyboard() {
		if (this.editorView == null) return
		const activity = this.element.getAndroidActivity()
		if (activity == null) return

		const imm = activity.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
		const self = this
		const editText = this.editorView
		if (editText == null) return
		this.focusRequestRevision += 1
		const requestRevision = this.focusRequestRevision
		editText.postDelayed(class implements Runnable {
			override run() {
				const currentEditText = self.editorView
				if (self.destroyed || currentEditText == null || requestRevision != self.focusRequestRevision) return
				const helper = self.adjustPositionHelper
				if (helper == null || !helper.requestEditorFocus(currentEditText, self.keyboardHeight, self.adjustPosition, self.cursorSpacing)) return
				if (self.destroyed || requestRevision != self.focusRequestRevision || !currentEditText.isFocused()) return
				if (!self.prepareSoftInput(currentEditText) || self.destroyed) return
				imm.showSoftInput(currentEditText, InputMethodManager.SHOW_IMPLICIT)
			}
		}, 50)
	}

	protected ensureKeyboardLayoutObserver() {
		const rootView = this.resolveKeyboardObserverRootView()
		if (rootView == null) {
			this.trace('ensureKeyboardLayoutObserver skip reason=noRootView')
			return
		}
		if (this.keyboardManager != null && this.keyboardManager!.isObservingRootView(rootView)) {
			return
		}
		this.rootView = rootView
		this.keyboardManager = UniAndroidKeyboardManager.acquire(rootView, this)
		this.keyboardHeight = this.keyboardManager.getKeyboardHeight()
		this.trace('ensureKeyboardLayoutObserver attached rootHeight=' + rootView.getHeight())
	}

	private resolveKeyboardObserverRootView(): View | null {
		const activity = this.element.getAndroidActivity()
		if (activity != null) {
			const decorView = activity.getWindow().getDecorView()
			if (decorView != null) {
				this.trace('resolveKeyboardObserverRootView source=decor height=' + decorView.getHeight())
				return decorView
			}
		}
		if (this.editorView == null) {
			return null
		}
		const fallbackRootView = this.editorView!.getRootView()
		if (fallbackRootView != null) {
			this.trace('resolveKeyboardObserverRootView source=editTextRoot height=' + fallbackRootView.getHeight())
		}
		return fallbackRootView
	}

	getValue(): string {
		return this.editorView?.getText()?.toString() ?? ''
	}

	getEditText(): EditText | null {
		return this.editorView
	}

	updateCursorSpacing(value: number) {
		this.cursorSpacing = value
		this.trace('updateCursorSpacing cursorSpacing=' + this.cursorSpacing + ' keyboardHeight=' + this.keyboardHeight + ' isFocusing=' + this.isFocusing + ' adjustPosition=' + this.adjustPosition)
		if (this.keyboardHeight > 0 && this.adjustPosition && this.isFocusing) {
			this.adjustPositionHelper?.adjustForKeyboardHeight(this.keyboardHeight, this.cursorSpacing)
		}
	}

	/**
	 * 更新光标颜色
	 */
	protected applyCursorColorIfNeeded() {
		if (this.editorView == null || this.cursorDrawable == null) return
		const colorString = this.cursorColorValue != '' ? this.cursorColorValue : this.defaultCursorColor
		const color = parseAndroidColorValue(colorString)
		if (color == null) {
			console.error("Invalid color value: " + colorString)
			return
		}
		applyAndroidCursorDrawable(this.editorView!, this.cursorDrawable!, color)
	}

	updateCursorColor(value: string) {
		this.cursorColorValue = value
		if (this.editorView == null) return
		this.applyCursorColorIfNeeded()
	}

	updateSelectionHandleColor(value: string) {
		if (this.editorView == null) return
		const color = parseAndroidColorValue(value)
		if (color != null) {
			applyAndroidSelectionHandleColor(this.editorView!, color)
		}
	}

	updateSelectionColor(value: string) {
		this.editorView?.setHighlightColor(parseAndroidColorValue(value) ?? this.defaultSelectionColor)
	}

	/**
	 * 更新是否自动获取焦点
	 */
	updateAutoFocus(value: any) {
		if (toBoolean(value) && this.editorView != null) {
			this.showKeyboard()
		}
	}

	/**
	 * 更新是否获取焦点
	 */
	updateFocus(value: any) {
		if (this.editorView == null) return
		const shouldFocus = toBoolean(value)
		if (shouldFocus) {
			this.showKeyboard()
			return
		}
		if (!this.isFocusing && !this.editorView!.isFocused()) {
			return
		}
		this.focusRequestRevision += 1
		this.blurFocusSink = blurAndroidEditor(this.editorView!, this.blurFocusSink)
		this.hideKeyboard()
	}

	/**
	 * 更新点击确认按钮后是否保持键盘
	 */
	updateConfirmHold(value: any) {
		this.confirmHold = toBoolean(value)
	}

	/**
	 * 更新光标位置
	 */
	updateCursor(value: number) {
		this.pendingCursorPosition = value
		this.scheduleApplySelectionRequest()
	}

	/**
	 * 更新光标起始位置
	 */
	updateSelectionStart(value: number) {
		this.pendingSelectionStart = value
		if (value >= 0) {
			this.scheduleApplySelectionRequest()
		}
	}

	/**
	 * 更新光标结束位置
	 */
	updateSelectionEnd(value: number) {
		this.pendingSelectionEnd = value
		if (value >= 0) {
			this.scheduleApplySelectionRequest()
		}
	}

	private scheduleApplySelectionRequest() {
		if (this.editorView == null || this.pendingSelectionApply) return
		this.pendingSelectionApply = true
		const self = this
		this.editorView!.post(class implements Runnable {
			override run() {
				self.applySelectionRequest()
			}
		})
	}

	protected clearSelectionRequest() {
		this.pendingSelectionStart = -1
		this.pendingSelectionEnd = -1
		this.pendingCursorPosition = -2
		this.pendingSelectionApply = false
	}

	beginUpdateBatch() {
		this.isBatchUpdating = true
		this.pendingBatchHeightRefresh = false
		this.pendingBatchTypefaceApply = false
	}

	/**
	 * 更新是否自动调整位置
	 */
	updateAdjustPosition(value: any) {
		this.adjustPosition = toBoolean(value)
		this.trace('updateAdjustPosition adjustPosition=' + this.adjustPosition + ' keyboardHeight=' + this.keyboardHeight + ' isFocusing=' + this.isFocusing + ' cursorSpacing=' + this.cursorSpacing)
		if (this.adjustPosition && this.keyboardHeight > 0 && this.isFocusing) {
			this.adjustPositionHelper?.adjustForKeyboardHeight(this.keyboardHeight, this.cursorSpacing)
		} else if (!this.adjustPosition) {
			this.adjustPositionHelper?.resetElementPosition()
		}
	}

	/**
	 * 更新是否保持键盘
	 */
	updateHoldKeyboard(value: any) {
		this.holdKeyboard = toBoolean(value)
	}

	/**
	 * 更新文字颜色
	 */
	updateColor(value: string | null) {
		if (this.editorView == null) return
		if (value == null || value == "") {
			this.editorView!.setTextColor(Color.BLACK)
			return
		}
		const color = parseAndroidColorValue(value)
		if (color == null) {
			console.error("Invalid color value: " + value)
			return
		}
		this.editorView!.setTextColor(color)
	}

	/**
	 * 派发焦点事件
	 */
	protected dispatchFocus(height: number, value: string) {
		const detail = new UTSJSONObject()
		detail.set("height", height)
		detail.set("value", value)
		const event = new UniNativeViewEvent("focus", detail)
		this.element.dispatchEvent(event)
	}

	/**
	 * 派发失焦事件
	 */
	protected dispatchBlur(value: string, cursor: number) {
		const detail = new UTSJSONObject()
		detail.set("value", value)
		detail.set("cursor", cursor)
		const event = new UniNativeViewEvent("blur", detail)
		this.element.dispatchEvent(event)
	}

	/**
	 * 派发变化事件
	 */
	protected dispatchChange(value: string) {
		const detail = new UTSJSONObject()
		detail.set("value", value)
		const event = new UniNativeViewEvent("change", detail)
		this.element.dispatchEvent(event)
	}

	/**
	 * 派发确认事件
	 */
	protected dispatchConfirm(value: string) {
		const detail = new UTSJSONObject()
		detail.set("value", value)
		const event = new UniNativeViewEvent("confirm", detail)
		this.element.dispatchEvent(event)
	}

	protected dispatchKeyboardHeightChange(height: number, duration: number) {
		const detail = new UTSJSONObject()
		detail.set("height", height)
		detail.set("duration", duration)
		const event = new UniNativeViewEvent("keyboardheightchange", detail)
		this.element.dispatchEvent(event)
	}

	cacheEditorTouchEnd(clientX: number, clientY: number) {
		UniAndroidEditorTouchCache.recordTouchEnd(this.element, clientX, clientY)
	}

	/**
	 * 处理页面触摸结束时的焦点处理
	 */
	handlePageTouchEndFocus() {
		const editText = this.editorView
		if (editText == null) return
		if (!this.isFocusing && !editText.isFocused()) return
		const isCurrentFocus = isAndroidCurrentFocusView(this.element, editText)
		if (UniAndroidEditorTouchCache.isRecentTouchInsideElement(this.element)) {
			return
		}
		if (!this.holdKeyboard && isCurrentFocus) {
			this.focusRequestRevision += 1
			this.blurFocusSink = blurAndroidEditor(editText, this.blurFocusSink)
			this.hideKeyboard()
		}
	}
}
