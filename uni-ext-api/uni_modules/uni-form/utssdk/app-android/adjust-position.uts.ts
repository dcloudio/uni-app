import { EditText } from 'android.widget'
import { View } from 'android.view'
import DecelerateInterpolator from 'android.view.animation.DecelerateInterpolator'
import ViewGroup from 'android.view.ViewGroup'
import { Rect } from 'android.graphics'
import { Build } from 'android.os'
import ScrollingView from 'androidx.core.view.ScrollingView'
import ValueHelper from 'uts.sdk.modules.uniForm.ValueHelper'
import IntArray from 'kotlin.IntArray'
import {
	convertAndroidLogicalToNativePx
} from './keyboard-manager.uts'

/**
 * 键盘上推时"让出空间"的过渡时长（毫秒）。
 * 系统 IME 动画约 250ms；若同帧内瞬间平移到位，会出现「内容先跳、键盘再滑上来」的割裂感，
 * 这里让位移和键盘一起滑动，观感更贴合。
 */
const ANDROID_KEYBOARD_ADJUST_ANIMATION_DURATION: Long = 250

/**
 * 带动画地平移页面 body。
 * @param fromY 起始平移量：调用方在测量前会先复位，所以要显式传入复位前的值，避免先闪一下再动
 * @param toY 目标平移量
 */
function animateAndroidAdjustPageBody(view: View | null, fromY: number, toY: number) {
	if (view == null) return
	view.animate().cancel()
	if (Math.abs(fromY - toY) < 0.5) {
		view.setTranslationY(toY.toFloat())
		return
	}
	view.setTranslationY(fromY.toFloat())
	view.animate()
		.translationY(toY.toFloat())
		.setDuration(ANDROID_KEYBOARD_ADJUST_ANIMATION_DURATION)
		.setInterpolator(new DecelerateInterpolator())
		.start()
}

class UniAndroidAdjustPositionParentSnapshot {
	index: number = -1
	y: number = 0
	height: number = 0
	scrollTop: number = 0
	scrollLeft: number = 0
	scrollHeight: number = 0
}

class UniAndroidAdjustPositionParentPlan {
	index: number = -1
	scrollTop: number = 0
}

class UniAndroidAdjustPositionPlan {
	shouldAdjust: boolean = false
	parentPlans: UniAndroidAdjustPositionParentPlan[] = []
	rootTranslateY: number = 0
}

type UniAndroidCursorBottomOffsetResolver = (elementHeight: number, availableHeight: number) => number

export function logAndroidInputAdjust(message: string) {
}

export function logAndroidTextareaAdjust(message: string) {
}

function summarizeAndroidParentSnapshots(parents: UniAndroidAdjustPositionParentSnapshot[]): string {
	if (parents.length == 0) {
		return '[]'
	}
	let summary = ''
	for (let i = 0; i < parents.length; i++) {
		const parent = parents[i]
		if (i > 0) {
			summary += ';'
		}
		summary += '#' + parent.index
			+ '(y=' + parent.y
			+ ',h=' + parent.height
			+ ',top=' + parent.scrollTop
			+ ',scrollH=' + parent.scrollHeight
			+ ')'
	}
	return summary
}

function summarizeAndroidParentPlans(parentPlans: UniAndroidAdjustPositionParentPlan[]): string {
	if (parentPlans.length == 0) {
		return '[]'
	}
	let summary = ''
	for (let i = 0; i < parentPlans.length; i++) {
		const parentPlan = parentPlans[i]
		if (i > 0) {
			summary += ';'
		}
		summary += '#' + parentPlan.index + '=>top=' + parentPlan.scrollTop
	}
	return summary
}

function createAndroidAdjustPositionPlan(
	windowHeight: number,
	keyboardHeight: number,
	elementY: number,
	targetBottomOffset: number,
	cursorSpacing: number,
	parents: UniAndroidAdjustPositionParentSnapshot[],
	allowRootTranslate: boolean,
	allowRootTranslateAfterParentScroll: boolean,
	maxAdjustDistance: number
): UniAndroidAdjustPositionPlan {
	const plan = new UniAndroidAdjustPositionPlan()
	const targetBottomY = elementY + targetBottomOffset
	let needMoreScrollDistance = keyboardHeight + cursorSpacing - (windowHeight - targetBottomY)
	if (maxAdjustDistance >= 0) {
		needMoreScrollDistance = Math.min(needMoreScrollDistance, maxAdjustDistance)
	}
	if (needMoreScrollDistance <= 0) {
		return plan
	}

	plan.shouldAdjust = true

	if (parents.length > 0) {
		const lastParent = parents[parents.length - 1]
		if (windowHeight - lastParent.y - targetBottomOffset >= keyboardHeight || targetBottomOffset > Math.max(0, windowHeight - keyboardHeight)) {
			let currentY = elementY
			for (let i = 0; i < parents.length && needMoreScrollDistance > 0; i++) {
				const parent = parents[i]
				// 内层不能把输入框滚出自己的上沿，剩余距离交给外层。超高输入框只需露出编辑行。
				const topLimit = currentY - parent.y + Math.max(0, targetBottomOffset - parent.height)
				const range = parent.scrollHeight - parent.scrollTop - parent.height
				const distance = Math.min(needMoreScrollDistance, Math.min(range, topLimit))
				if (distance <= 0) continue
				const parentPlan = new UniAndroidAdjustPositionParentPlan()
				parentPlan.index = parent.index
				parentPlan.scrollTop = parent.scrollTop + distance
				plan.parentPlans.push(parentPlan)
				currentY -= distance
				needMoreScrollDistance -= distance
			}
		}
	}

	const changedScrollParents = plan.parentPlans.length > 0
	const hasScrollParents = parents.length > 0
	if (needMoreScrollDistance > 0 && allowRootTranslate) {
		if (!hasScrollParents || !changedScrollParents || allowRootTranslateAfterParentScroll) {
			plan.rootTranslateY = needMoreScrollDistance
		}
	}

	return plan
}

function isScrollAbleTagName(tagName: string): boolean {
	const normalizedTagName = tagName.toUpperCase()
	return normalizedTagName == 'SCROLL-VIEW'
		|| normalizedTagName == 'SCROLLVIEW'
		|| normalizedTagName.indexOf('SCROLL-VIEW') >= 0
		|| normalizedTagName.indexOf('SCROLLVIEW') >= 0
		|| normalizedTagName == 'LIST-VIEW'
		|| normalizedTagName == 'LISTVIEW'
		|| normalizedTagName.indexOf('LIST-VIEW') >= 0
		|| normalizedTagName.indexOf('LISTVIEW') >= 0
		|| normalizedTagName == 'WEB-VIEW'
		|| normalizedTagName == 'WEBVIEW'
		|| normalizedTagName.indexOf('WEB-VIEW') >= 0
		|| normalizedTagName.indexOf('WEBVIEW') >= 0
}

/**
 * 是否为输入框组件自身的根节点（padding/边框所在的盒子）。
 * input 的 native view 只是 EditText 本体（padding 已被清空为 0），
 * 用户设置的 padding/边框都落在组件根节点这一层，因此"上推到边框底部"需要用它。
 */
function isInputBoxTagName(tagName: string): boolean {
	const normalizedTagName = tagName.toUpperCase()
	return normalizedTagName == 'INPUT' || normalizedTagName == 'TEXTAREA'
}

/**
 * 求输入框的"可视盒"（含 padding/边框的盒子）：
 * 只走到输入框组件自身的根节点为止，找不到更大的盒子就返回输入框自身矩形。
 * 不能一路向上取"更大的祖先"，否则会取到 v-for 包裹层、页面容器等布局节点，
 * 使目标矩形失真（露出整块页面 / 上推量算错）。
 * 上推（resolveAdjustTargetRect）与系统滚动（revealFocusedInput）共用同一判定。
 */
export function resolveInputBoxRect(element: UniNativeViewElement, elementRect: DOMRect): DOMRect {
	let currentElement = element.parentElement
	while (currentElement != null) {
		if (isInputBoxTagName(currentElement.tagName)) {
			const boxRect = currentElement.getBoundingClientRect()
			if (boxRect.height > elementRect.height) {
				return boxRect
			}
			return elementRect
		}
		if (isScrollAbleTagName(currentElement.tagName)) {
			break
		}
		currentElement = currentElement.parentElement
	}
	return elementRect
}

type UniAndroidAdjustPositionParentRestore = {
	scrollLeft: number
	scrollTop: number
	expectedScrollLeft: number
	expectedScrollTop: number
	pendingScrollLeft: number | null
	pendingScrollTop: number | null
}

export class UniAndroidAdjustPositionHelper {
	private static activeHelper: UniAndroidAdjustPositionHelper | null = null
	private sessionGeneration: number = 0
	private animationSessionGeneration: number = -1
	private pendingSessionReset: boolean = false
	private static sessionPageBodyView: View | null = null
	private static sessionPageBodyOriginTranslationY: number = 0
	/** 恢复值为原生像素，expected/pending 为实际位置/待生效目标的逻辑坐标。 */
	private static sessionParentRestores: Map<UniElement, UniAndroidAdjustPositionParentRestore> = new Map()
	private element: UniNativeViewElement
	private resolveCursorBottomOffset: UniAndroidCursorBottomOffsetResolver = (elementHeight: number, availableHeight: number): number => {
		return Math.max(0, elementHeight)
	}
	private allowRootTranslateAfterParentScroll: boolean = false
	private traceCategory: string = ''
	private adjustDistanceReduction: number = 0
	private scrollAbleParents: UniElement[] = []
	private resetPosition: () => void = () => {}
	/** 本次调整前页面 body 的实际平移量（测量前会先复位，用它作为动画起点，避免闪动） */
	private pageBodyStartTranslationY: number = 0
	/** API 30+：是否由系统 IME 动画驱动位移（此时不使用固定时长过渡） */
	private systemAnimationActive: boolean = false
	/** 系统动画进度：0 = 未让开，1 = 完全让开 */
	private systemAnimationProgress: number = 1
	/** 会话中"完全让开"时的页面 body 位移（负数，向上） */
	private pageBodyShownTranslationY: number = 0

	constructor(element: UniNativeViewElement, resolveCursorBottomOffset: UniAndroidCursorBottomOffsetResolver) {
		this.element = element
		this.resolveCursorBottomOffset = resolveCursorBottomOffset
	}

	setCursorBottomOffsetResolver(resolveCursorBottomOffset: UniAndroidCursorBottomOffsetResolver) {
		this.resolveCursorBottomOffset = resolveCursorBottomOffset
	}

	setAdjustDistanceReduction(value: number) {
		this.adjustDistanceReduction = Math.max(0, value)
	}

	/** API 30+：进入"由系统 IME 动画驱动位移"模式 */
	setSystemAnimationActive(value: boolean) {
		if (!this.ownsSession() || (!value && this.animationSessionGeneration != this.sessionGeneration)) {
			return
		}
		this.systemAnimationActive = value
		if (value) {
			this.pendingSessionReset = false
			this.animationSessionGeneration = this.sessionGeneration
			this.systemAnimationProgress = 0
		}
	}

	/** API 30+：按系统动画进度应用位移（0 = 未让开，1 = 完全让开） */
	setSystemAnimationProgress(progress: number) {
		if (!this.ownsSession() || this.animationSessionGeneration != this.sessionGeneration) {
			return
		}
		this.systemAnimationProgress = progress
		if (!this.systemAnimationActive) {
			return
		}
		const view = UniAndroidAdjustPositionHelper.sessionPageBodyView
		if (view == null) {
			return
		}
		view.animate().cancel()
		view.setTranslationY((UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY + this.pageBodyShownTranslationY * progress).toFloat())
	}

	/** API 30+：收起动画结束，复位会话状态 */
	finalizeSystemAnimation() {
		if (!this.ownsSession() || this.animationSessionGeneration != this.sessionGeneration) {
			return
		}
		this.clearLocalResetPosition()
		this.clearSharedSessionState()
	}

	setAllowRootTranslateAfterParentScroll(value: boolean) {
		this.allowRootTranslateAfterParentScroll = value
	}

	setTraceCategory(value: string) {
		this.traceCategory = value
	}

	private trace(message: string) {
		const tagName = this.element.tagName
		if (this.traceCategory == 'textarea') {
			logAndroidTextareaAdjust('helper tag=' + tagName + ' ' + message)
			return
		}
		logAndroidInputAdjust('helper tag=' + tagName + ' ' + message)
	}

	private visibleBodyBottomPx(sessionPageBodyView: View): number {
		const location = new IntArray(2)
		const visibleRect = new Rect()
		sessionPageBodyView.getLocationOnScreen(location)
		sessionPageBodyView.getWindowVisibleDisplayFrame(visibleRect)
		let bodyScreenTop = location[1]
		if (Build.VERSION.SDK_INT >= 30) {
			const activity = this.element.getAndroidActivity()
			const rootView = sessionPageBodyView.getRootView()
			if (activity != null && rootView === activity.getWindow().getDecorView()) {
				rootView.getLocationOnScreen(location)
				const windowBounds = activity.getWindowManager().getCurrentWindowMetrics().getBounds()
				bodyScreenTop = bodyScreenTop - location[1] + windowBounds.top
			}
		}
		// DOMRect 相对 BODY；用同一屏幕坐标系求键盘遮住的 BODY 高度。
		return visibleRect.bottom - bodyScreenTop
	}

	private cursorOffsetInBox(boundingClientRect: DOMRect, availableHeight: number): number {
		const resolvedCursorBottomOffset = this.resolveCursorBottomOffset(boundingClientRect.height, availableHeight)
		const maxCursorBottomOffset = Math.max(0, boundingClientRect.height)
		return maxCursorBottomOffset > 0
			? Math.min(Math.max(0, resolvedCursorBottomOffset), maxCursorBottomOffset)
			: Math.max(0, resolvedCursorBottomOffset)
	}

	private effectiveSpacing(requested: number, available: number, offset: number): number {
		return Math.min(Math.max(0, requested), Math.max(0, available - offset))
	}

	// 重复聚焦时先在当前坐标系检查，避免复位后又滚回相同位置。
	private needsFocusAdjustment(body: View, cursorSpacing: number): boolean {
		if (this.isDialogPageWindow(body)) {
			return true
		}
		const target = this.resolveAdjustTargetRect(this.element.getBoundingClientRect())
		// visibleBottom 已包含 BODY 上推量，计算可用高度时还原到平移前。
		const visibleBottom = this.visibleBodyBottomPx(body)
		const shift = body.getTranslationY() - UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY
		const available = ValueHelper.value2dip(Math.max(0, Math.min(body.getHeight(), visibleBottom + shift)))
		const offset = this.cursorOffsetInBox(target, available)
		const spacing = this.effectiveSpacing(cursorSpacing, available, offset)
		const scale = ValueHelper.value2px(1)
		return target.y * scale + shift < -1 || (target.y + offset + spacing) * scale > visibleBottom + 1
	}

	private isDialogPageWindow(body: View): boolean {
		const activity = this.element.getAndroidActivity()
		if (activity == null) return false
		const decorView = activity.getWindow().getDecorView()
		return body.getRootView() !== decorView
	}

	private requestingFocus: boolean = false

	requestEditorFocus(editor: EditText, keyboardHeight: number, adjustPosition: boolean, cursorSpacing: number): boolean {
		if (editor.isFocused()) {
			// 重复调用 focus() 不会再次触发焦点回调。
			const body = this.resolvePageBodyView()
			if (!this.ownsSession() || body == null) return false
			this.revealForFocus()
			// 在完整视口内仍可能被键盘挡住，避让不能依赖父容器是否滚动。
			if (adjustPosition && keyboardHeight > 0 && this.needsFocusAdjustment(body, cursorSpacing)) {
				this.adjustForKeyboardHeight(keyboardHeight, cursorSpacing)
			}
			return true
		}
		this.requestingFocus = true
		try {
			return editor.requestFocus()
		} finally {
			this.requestingFocus = false
		}
	}

	prepareForEditing(keyboardHeight: number) {
		const previousHelper = UniAndroidAdjustPositionHelper.activeHelper
		const pageBodyView = this.resolvePageBodyView()
		if (previousHelper != null) {
			if (UniAndroidAdjustPositionHelper.sessionPageBodyView !== pageBodyView) {
				// 跨页时必须由旧负责人恢复旧页面，再交接所有权。
				previousHelper.forceResetSessionPosition(previousHelper.sessionGeneration)
			} else if (previousHelper !== this) {
				// 同页保留已有父级滚动，作为新输入的测量基线。
				this.pageBodyShownTranslationY = previousHelper.pageBodyShownTranslationY
				previousHelper.clearLocalResetPosition()
			}
			previousHelper.systemAnimationActive = false
		}
		UniAndroidAdjustPositionHelper.activeHelper = this
		this.sessionGeneration += 1
		this.pendingSessionReset = false
		this.systemAnimationActive = false
		pageBodyView?.animate().cancel()
		this.captureSessionPageBodyIfNeeded()
		if (keyboardHeight <= 0) {
			// 旧动画与超时已失去归属，由新负责人完成收尾并保留编辑所有权。
			this.resetSessionPosition()
		}
		// requestFocus 同步触发焦点回调。先滚进视口，再按已有键盘高度避让。
		if (this.requestingFocus && pageBodyView != null) this.revealForFocus()
	}

	getSessionGeneration(): number {
		return this.sessionGeneration
	}

	private ownsSession(): boolean {
		return UniAndroidAdjustPositionHelper.activeHelper === this
	}

	keyboardHeightBecamePositive() {
		if (!this.ownsSession()) return
		this.sessionGeneration += 1
		if (this.pendingSessionReset) {
			this.systemAnimationActive = false
		} else if (this.systemAnimationActive) {
			// 正在弹出的动画仍属本次编辑；旧收起动画则不得续用。
			this.animationSessionGeneration = this.sessionGeneration
		}
		this.pendingSessionReset = false
	}

	adjustForKeyboardHeight(keyboardHeight: number, cursorSpacing: number, sessionGeneration: number = this.sessionGeneration, animated: boolean = true) {
		if (!this.ownsSession() || sessionGeneration != this.sessionGeneration) return
		this.captureSessionPageBodyIfNeeded()
		// 测量前会先把平移复位，这里先记住复位前的实际位置，作为本次过渡动画的起点
		const sessionPageBodyView = UniAndroidAdjustPositionHelper.sessionPageBodyView
		this.pageBodyStartTranslationY = sessionPageBodyView != null ? sessionPageBodyView.getTranslationY() : 0.0
		this.resetElementPosition(false)
		this.restoreSessionPageBodyTranslation()
		this.pageBodyShownTranslationY = 0
		if (keyboardHeight <= 0) {
			return
		}

		const logicalWindowHeight = this.element.uniPage.height
		const pageBodyTop = this.element.uniPage.pageBody.top
		const pageBodyBottom = this.element.uniPage.pageBody.bottom
		const pageBodyHeight = this.element.uniPage.pageBody.height
		let adjustWindowHeight: number = pageBodyHeight
		let adjustKeyboardHeight: number = keyboardHeight
		if (sessionPageBodyView != null) {
			const nativeBodyHeight = sessionPageBodyView.getHeight()
			const visibleHeight = Math.max(0, Math.min(nativeBodyHeight, this.visibleBodyBottomPx(sessionPageBodyView)))
			adjustWindowHeight = ValueHelper.value2dip(nativeBodyHeight)
			if (this.isDialogPageWindow(sessionPageBodyView)) {
				adjustKeyboardHeight = keyboardHeight
			} else {
				adjustKeyboardHeight = ValueHelper.value2dip(nativeBodyHeight - visibleHeight)
			}
		}
		const elementRect = this.element.getBoundingClientRect()
		const boundingClientRect = this.resolveAdjustTargetRect(elementRect)
		const availableHeight = Math.max(0, adjustWindowHeight - adjustKeyboardHeight)
		const cursorBottomOffset = this.cursorOffsetInBox(boundingClientRect, availableHeight)
		const effectiveCursorSpacing = this.effectiveSpacing(cursorSpacing, availableHeight, cursorBottomOffset)
		const spacingWouldExposePageBottom = effectiveCursorSpacing > 0
			&& boundingClientRect.y + cursorBottomOffset + effectiveCursorSpacing > adjustWindowHeight
		this.collectScrollAbleParents(this.scrollAbleParents, cursorBottomOffset > availableHeight || spacingWouldExposePageBottom)
		const elementBottom = boundingClientRect.y + boundingClientRect.height
		const allowRootTranslate = boundingClientRect.height > 0 && boundingClientRect.y < adjustWindowHeight && elementBottom > 0
		const nativeWindowHeight = this.resolveNativeWindowHeight()
		const logicalToNativeScale = ValueHelper.value2px(1)
		const rectYPx = convertAndroidLogicalToNativePx(boundingClientRect.y, nativeWindowHeight, logicalWindowHeight)
		const rectHeightPx = convertAndroidLogicalToNativePx(boundingClientRect.height, nativeWindowHeight, logicalWindowHeight)
		const keyboardHeightPx = convertAndroidLogicalToNativePx(keyboardHeight, nativeWindowHeight, logicalWindowHeight)
		const cursorBottomOffsetPx = convertAndroidLogicalToNativePx(cursorBottomOffset, nativeWindowHeight, logicalWindowHeight)
		const cursorSpacingPx = convertAndroidLogicalToNativePx(effectiveCursorSpacing, nativeWindowHeight, logicalWindowHeight)
		const allowRootTranslateNative = rectHeightPx > 0 && rectYPx < nativeWindowHeight && rectYPx + rectHeightPx > 0
		const parentSnapshots: UniAndroidAdjustPositionParentSnapshot[] = []
		for (let i = 0; i < this.scrollAbleParents.length; i++) {
			const parentElement = this.scrollAbleParents[i]
			const parentRect = parentElement.getBoundingClientRect()
			const snapshot = new UniAndroidAdjustPositionParentSnapshot()
			snapshot.index = i
			snapshot.y = parentRect.y
			snapshot.height = parentRect.height
			snapshot.scrollTop = parentElement.scrollTop
			snapshot.scrollLeft = parentElement.scrollLeft
			snapshot.scrollHeight = parentElement.scrollHeight
			parentSnapshots.push(snapshot)
		}
		// 高输入框无法完整容纳时，允许盒顶越界以保证当前编辑行可见。
		const maxAdjustDistance = Math.max(0, boundingClientRect.y + Math.max(0, cursorBottomOffset - availableHeight))
		const plan = createAndroidAdjustPositionPlan(
			adjustWindowHeight,
			adjustKeyboardHeight,
			boundingClientRect.y,
			cursorBottomOffset,
			effectiveCursorSpacing,
			parentSnapshots,
			allowRootTranslate,
			this.allowRootTranslateAfterParentScroll,
			maxAdjustDistance
		)
		const restorePlan = createAndroidAdjustPositionPlan(
			adjustWindowHeight,
			0,
			boundingClientRect.y,
			cursorBottomOffset,
			0,
			parentSnapshots,
			false,
			false,
			maxAdjustDistance
		)
		let remainingReduction = this.adjustDistanceReduction
		if (remainingReduction > 0 && plan.shouldAdjust) {
			for (let i = plan.parentPlans.length - 1; i >= 0 && remainingReduction > 0; i--) {
				const parentPlan = plan.parentPlans[i]
				const parentSnapshot = parentSnapshots[parentPlan.index]
				const originalDelta = Math.max(0, parentPlan.scrollTop - parentSnapshot.scrollTop)
				const reducedDelta = Math.max(0, originalDelta - remainingReduction)
				remainingReduction -= (originalDelta - reducedDelta)
				parentPlan.scrollTop = parentSnapshot.scrollTop + reducedDelta
			}
			if (remainingReduction > 0 && plan.rootTranslateY > 0) {
				const reducedRootTranslateY = Math.max(0, plan.rootTranslateY - remainingReduction)
				remainingReduction -= (plan.rootTranslateY - reducedRootTranslateY)
				plan.rootTranslateY = reducedRootTranslateY
			}
		}
		this.trace(
			'adjust logicalWindowHeight=' + logicalWindowHeight
				+ ' pageBodyTop=' + pageBodyTop
				+ ' pageBodyBottom=' + pageBodyBottom
				+ ' pageBodyHeight=' + pageBodyHeight
				+ ' adjustWindowHeight=' + adjustWindowHeight
				+ ' keyboardHeight=' + keyboardHeight
				+ ' elementRectY=' + elementRect.y
				+ ' elementRectHeight=' + elementRect.height
				+ ' rectY=' + boundingClientRect.y
				+ ' rectHeight=' + boundingClientRect.height
				+ ' cursorBottomOffset=' + cursorBottomOffset
				+ ' cursorSpacing=' + effectiveCursorSpacing
				+ ' allowRootTranslate=' + allowRootTranslate
				+ ' nativeWindowHeight=' + nativeWindowHeight
				+ ' rectYPx=' + rectYPx
				+ ' rectHeightPx=' + rectHeightPx
				+ ' keyboardHeightPx=' + keyboardHeightPx
				+ ' cursorBottomOffsetPx=' + cursorBottomOffsetPx
				+ ' cursorSpacingPx=' + cursorSpacingPx
				+ ' allowRootTranslateNative=' + allowRootTranslateNative
				+ ' maxAdjustDistance=' + maxAdjustDistance
				+ ' adjustDistanceReduction=' + this.adjustDistanceReduction
				+ ' remainingReduction=' + remainingReduction
				+ ' parents=' + summarizeAndroidParentSnapshots(parentSnapshots)
				+ ' plans=' + summarizeAndroidParentPlans(plan.parentPlans)
				+ ' restorePlans=' + summarizeAndroidParentPlans(restorePlan.parentPlans)
				+ ' rootTranslateY=' + plan.rootTranslateY
				+ ' shouldAdjust=' + plan.shouldAdjust
		)
		if (!plan.shouldAdjust) {
			return
		}

		for (let i = 0; i < plan.parentPlans.length; i++) {
			const parentPlan = plan.parentPlans[i]
			const parentElement = this.scrollAbleParents[parentPlan.index]
			const nativeScrollLeft = parentElement.scrollLeft * logicalToNativeScale
			const nativeScrollTop = parentPlan.scrollTop * logicalToNativeScale
			let restore = UniAndroidAdjustPositionHelper.sessionParentRestores.get(parentElement)
			const externallyScrolled = restore != null && !this.matchesExpectedParentScroll(parentElement, restore)
			if (restore == null || externallyScrolled) {
				const parentSnapshot = parentSnapshots[parentPlan.index]
				restore = {
					scrollLeft: parentSnapshot.scrollLeft * logicalToNativeScale,
					scrollTop: (externallyScrolled ? parentSnapshot.scrollTop : this.resolveRestoreScrollTop(parentPlan.index, parentSnapshot, restorePlan)) * logicalToNativeScale,
					expectedScrollLeft: parentSnapshot.scrollLeft,
					expectedScrollTop: parentSnapshot.scrollTop,
					pendingScrollLeft: null,
					pendingScrollTop: null
				}
				UniAndroidAdjustPositionHelper.sessionParentRestores.set(parentElement, restore)
			}
			this.trace('applyParentScroll index=' + parentPlan.index + ' logicalTop=' + parentPlan.scrollTop + ' nativeTop=' + nativeScrollTop)
			if (restore != null) {
				this.scrollParentTo(parentElement, restore, nativeScrollLeft, nativeScrollTop)
			}
		}
		const adjustedElementRect = this.element.getBoundingClientRect()
		const adjustedTargetRect = this.resolveAdjustTargetRect(adjustedElementRect)
		let adjustedParents = ''
		for (let i = 0; i < this.scrollAbleParents.length; i++) {
			const parentElement = this.scrollAbleParents[i]
			if (i > 0) {
				adjustedParents += ';'
			}
			adjustedParents += '#' + i + '(top=' + parentElement.scrollTop + ',left=' + parentElement.scrollLeft + ')'
		}
		this.trace('postAdjust elementRectY=' + adjustedElementRect.y + ' elementRectHeight=' + adjustedElementRect.height + ' targetRectY=' + adjustedTargetRect.y + ' targetRectHeight=' + adjustedTargetRect.height + ' parents=' + adjustedParents)

		if (plan.rootTranslateY > 0) {
			const pageBodyView = UniAndroidAdjustPositionHelper.sessionPageBodyView
			const rootTranslateYPx = plan.rootTranslateY * logicalToNativeScale
			const targetTranslationY = -rootTranslateYPx
			this.pageBodyShownTranslationY = targetTranslationY
			if (this.systemAnimationActive) {
				// 由系统 IME 动画驱动：按当前进度落位，后续每帧由 setSystemAnimationProgress 推进
				pageBodyView?.animate().cancel()
				pageBodyView?.setTranslationY((UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY + targetTranslationY * this.systemAnimationProgress).toFloat())
			} else if (animated) {
				animateAndroidAdjustPageBody(pageBodyView, this.pageBodyStartTranslationY, UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY + targetTranslationY)
			} else {
				pageBodyView?.animate().cancel()
				pageBodyView?.setTranslationY((UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY + targetTranslationY).toFloat())
			}
			this.trace('applyPageBodyTranslation logical=' + plan.rootTranslateY + ' native=' + rootTranslateYPx)
		}
		this.resetPosition = () => {
			for (let i = 0; i < plan.parentPlans.length; i++) {
				const parentPlan = plan.parentPlans[i]
				const parentElement = this.scrollAbleParents[parentPlan.index]
				const restore = UniAndroidAdjustPositionHelper.sessionParentRestores.get(parentElement)
				if (restore == null) continue
				if (!this.matchesExpectedParentScroll(parentElement, restore)) {
					// 外部滚动接管了当前位置，本地旧闭包也不得回滚它。
					restore.expectedScrollLeft = parentElement.scrollLeft
					restore.expectedScrollTop = parentElement.scrollTop
					restore.scrollLeft = restore.expectedScrollLeft * logicalToNativeScale
					restore.scrollTop = restore.expectedScrollTop * logicalToNativeScale
					restore.pendingScrollLeft = null
					restore.pendingScrollTop = null
					continue
				}
				const parentSnapshot = parentSnapshots[parentPlan.index]
				const restoreScrollTop = this.resolveRestoreScrollTop(parentPlan.index, parentSnapshot, restorePlan)
				this.scrollParentTo(parentElement, restore, parentSnapshot.scrollLeft * logicalToNativeScale, restoreScrollTop * logicalToNativeScale)
			}
		}
	}

	private scrollParentTo(parent: UniElement, restore: UniAndroidAdjustPositionParentRestore, scrollLeft: number, scrollTop: number) {
		const previousLeft = parent.scrollLeft
		const previousTop = parent.scrollTop
		parent.scrollTo(scrollLeft, scrollTop, 0)
		restore.expectedScrollLeft = parent.scrollLeft
		restore.expectedScrollTop = parent.scrollTop
		const targetLeft = ValueHelper.value2dip(scrollLeft.toInt())
		const targetTop = ValueHelper.value2dip(scrollTop.toInt())
		const pending = restore.expectedScrollLeft == previousLeft && restore.expectedScrollTop == previousTop
			&& (restore.expectedScrollLeft != targetLeft || restore.expectedScrollTop != targetTop)
		restore.pendingScrollLeft = pending ? targetLeft : null
		restore.pendingScrollTop = pending ? targetTop : null
	}

	private matchesExpectedParentScroll(parent: UniElement, restore: UniAndroidAdjustPositionParentRestore): boolean {
		const scrollLeft = parent.scrollLeft
		const scrollTop = parent.scrollTop
		if (scrollLeft == restore.expectedScrollLeft && scrollTop == restore.expectedScrollTop) return true
		const pendingLeft = restore.pendingScrollLeft
		const pendingTop = restore.pendingScrollTop
		if (pendingLeft == null || pendingTop == null) return false
		if (scrollLeft == pendingLeft && scrollTop == pendingTop) {
			restore.expectedScrollLeft = scrollLeft
			restore.expectedScrollTop = scrollTop
			restore.pendingScrollLeft = null
			restore.pendingScrollTop = null
			return true
		}
		let scrollView = parent.getAndroidView<View>()
		if (scrollView instanceof ViewGroup && !(scrollView instanceof ScrollingView)) {
			const container = scrollView as ViewGroup
			scrollView = null
			for (let index = 0; index < container.getChildCount(); index++) {
				const child = container.getChildAt(index.toInt())
				if (!(child instanceof ScrollingView)) continue
				const scrollingChild = child as ScrollingView
				if (ValueHelper.value2dip(scrollingChild.computeHorizontalScrollRange()) == parent.scrollWidth
					&& ValueHelper.value2dip(scrollingChild.computeVerticalScrollRange()) == parent.scrollHeight) {
					scrollView = child
					break
				}
			}
		}
		if (scrollView == null || !(scrollView instanceof ScrollingView)) return false
		const scrollingView = scrollView as ScrollingView
		const nativeView = scrollView as View
		const viewportWidth = nativeView.getWidth() - nativeView.getPaddingLeft() - nativeView.getPaddingRight()
		const viewportHeight = nativeView.getHeight() - nativeView.getPaddingTop() - nativeView.getPaddingBottom()
		const maxScrollLeft = ValueHelper.value2dip(Math.max(0, scrollingView.computeHorizontalScrollRange() - viewportWidth))
		const maxScrollTop = ValueHelper.value2dip(Math.max(0, scrollingView.computeVerticalScrollRange() - viewportHeight))
		const clampedLeft = Math.max(0, Math.min(pendingLeft, maxScrollLeft))
		const clampedTop = Math.max(0, Math.min(pendingTop, maxScrollTop))
		return scrollLeft == clampedLeft && scrollTop == clampedTop
	}

	private resolveRestoreScrollTop(parentIndex: number, parentSnapshot: UniAndroidAdjustPositionParentSnapshot, restorePlan: UniAndroidAdjustPositionPlan): number {
		for (let i = 0; i < restorePlan.parentPlans.length; i++) {
			const restoreParentPlan = restorePlan.parentPlans[i]
			if (restoreParentPlan.index == parentIndex) {
				return restoreParentPlan.scrollTop
			}
		}
		return parentSnapshot.scrollTop
	}

	resetElementPosition(endAdjustment: boolean = true) {
		if (!this.ownsSession()) return
		if (endAdjustment) {
			// 禁用避让必须结束动画目标；测量前的临时复位仍保留系统动画。
			this.pageBodyShownTranslationY = 0
			this.systemAnimationActive = false
			this.systemAnimationProgress = 0
			this.animationSessionGeneration = -1
		}
		this.resetPosition()
		this.clearLocalResetPosition()
		const view = UniAndroidAdjustPositionHelper.sessionPageBodyView
		if (this.systemAnimationActive) {
			view?.animate().cancel()
			view?.setTranslationY((UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY + this.pageBodyShownTranslationY * this.systemAnimationProgress).toFloat())
		} else {
			animateAndroidAdjustPageBody(view, view?.getTranslationY() ?? 0.0, UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY)
		}
	}

	/** 兜底强制复位：忽略"驱动中"状态 */
	forceResetSessionPosition(sessionGeneration: number) {
		if (!this.ownsSession() || sessionGeneration != this.sessionGeneration) return
		this.systemAnimationActive = false
		this.resetSessionPosition()
	}

	resetSessionPosition(sessionGeneration: number = this.sessionGeneration) {
		if (!this.ownsSession() || sessionGeneration != this.sessionGeneration) return
		this.pendingSessionReset = true
		this.clearLocalResetPosition()
		if (this.systemAnimationActive) {
			// 收起动画由系统驱动：这里只清掉本地复位回调，等动画结束（finalizeSystemAnimation）再真正复位
			return
		}
		this.clearSharedSessionState()
	}

	destroy() {
		this.systemAnimationActive = false
		this.resetSessionPosition()
		if (this.ownsSession()) {
			UniAndroidAdjustPositionHelper.activeHelper = null
		}
		this.sessionGeneration += 1
		this.clearLocalResetPosition()
		this.scrollAbleParents.length = 0
	}

	private clearLocalResetPosition() {
		this.resetPosition = () => {}
	}

	private captureSessionPageBodyIfNeeded() {
		if (!this.ownsSession()) return
		const pageBodyView = this.resolvePageBodyView()
		if (UniAndroidAdjustPositionHelper.sessionPageBodyView != null
			&& UniAndroidAdjustPositionHelper.sessionPageBodyView !== pageBodyView) {
			this.clearSharedSessionState()
		}
		if (UniAndroidAdjustPositionHelper.sessionPageBodyView != null) {
			return
		}
		UniAndroidAdjustPositionHelper.sessionPageBodyView = pageBodyView
		UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY = pageBodyView?.getTranslationY() ?? 0
	}

	private resolveAdjustTargetRect(elementRect: DOMRect): DOMRect {
		const boxRect = resolveInputBoxRect(this.element, elementRect)
		if (boxRect.height > elementRect.height) {
			this.trace(
				'resolveAdjustTargetRect tag=' + this.element.tagName
					+ ' elementY=' + elementRect.y
					+ ' elementHeight=' + elementRect.height
					+ ' boxY=' + boxRect.y
					+ ' boxHeight=' + boxRect.height
			)
		}
		return boxRect
	}

	private resolveNativeWindowHeight(): number {
		const activity = this.element.getAndroidActivity()
		if (activity == null) {
			return 0
		}
		const decorView = activity.getWindow().getDecorView()
		return decorView?.getHeight() ?? 0
	}

	private restoreSessionPageBodyTranslation() {
		if (!this.ownsSession()) return
		if (UniAndroidAdjustPositionHelper.sessionPageBodyView == null) {
			return
		}
		UniAndroidAdjustPositionHelper.sessionPageBodyView!.animate().cancel()
		UniAndroidAdjustPositionHelper.sessionPageBodyView!.setTranslationY(
			UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY.toFloat()
		)
	}

	private clearSharedSessionState() {
		if (!this.ownsSession()) return
		// 只恢复仍处于 helper 最后写入位置的父级，保留用户或业务接管的滚动。
		UniAndroidAdjustPositionHelper.sessionParentRestores.forEach((restore: UniAndroidAdjustPositionParentRestore, parent: UniElement) => {
			if (this.matchesExpectedParentScroll(parent, restore)) {
				parent.scrollTo(restore.scrollLeft, restore.scrollTop, 0)
			}
		})
		UniAndroidAdjustPositionHelper.sessionParentRestores.clear()
		this.restoreSessionPageBodyTranslation()
		UniAndroidAdjustPositionHelper.sessionPageBodyView = null
		UniAndroidAdjustPositionHelper.sessionPageBodyOriginTranslationY = 0
		// 清理位移资源不释放编辑所有权；只有焦点接管或销毁才能更换负责人。
		this.sessionGeneration += 1
		this.pageBodyShownTranslationY = 0
		this.pendingSessionReset = false
		this.systemAnimationActive = false
		this.systemAnimationProgress = 0
		this.animationSessionGeneration = -1
	}

	private resolvePageBodyView(): View | null {
		let currentElement: UniElement | null = this.element
		// 回收池里的 list-item 也可能没有父节点，只有真正的 BODY 才能参与页面平移。
		while (currentElement != null) {
			if (currentElement.tagName == 'BODY') {
				return currentElement.getAndroidView<View>()
			}
			currentElement = currentElement.parentElement
		}
		return null
	}

	// 主动聚焦的滚动不计入收键盘时需要恢复的位移。
	private revealForFocus(): void {
		const parents: UniElement[] = []
		this.collectScrollAbleParents(parents, true)
		const scale = ValueHelper.value2px(1)
		for (let i = 0; i < parents.length; i++) {
			const parent = parents[i]
			const viewport = parent.getBoundingClientRect()
			// 内层滚动后，外层需要使用更新后的视觉位置。
			const target = this.resolveAdjustTargetRect(this.element.getBoundingClientRect())
			if (viewport.height <= 0 || target.height <= 0) continue
			const top = target.y - viewport.y
			const bottom = top + target.height - viewport.height
			let delta: number = 0
			if (top < 0 && bottom < 0) {
				delta = Math.max(top, bottom)
			} else if (top > 0 && bottom > 0) {
				delta = Math.min(top, bottom)
			}
			if (delta == 0) continue
			const maxTop = Math.max(0, parent.scrollHeight - viewport.height)
			const nextTop = Math.max(0, Math.min(parent.scrollTop + delta, maxTop))
			if (nextTop == parent.scrollTop) continue
			parent.scrollTo(parent.scrollLeft * scale, nextTop * scale, 0)
		}
	}

	private collectScrollAbleParents(parents: UniElement[], includePage: boolean) {
		parents.length = 0

		let currentParent = this.element.parentElement
		while (currentParent != null) {
			if (isScrollAbleTagName(currentParent.tagName) || (includePage && currentParent.tagName.toUpperCase() == 'PAGE')) {
				// fixed 重挂后，逻辑上的外层滚动容器不能再移动当前输入框。
				const parentView = currentParent.getAndroidView<View>()
				let nativeParent = this.element.getAndroidView<View>()?.getParent()
				while (nativeParent instanceof View) {
					if (nativeParent === parentView) {
						parents.push(currentParent)
						break
					}
					nativeParent = (nativeParent as View).getParent()
				}
			}
			currentParent = currentParent.parentElement
		}
	}
}
