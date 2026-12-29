import { View, ViewTreeObserver, WindowInsets, WindowInsetsAnimation } from 'android.view'
import { Rect } from 'android.graphics'
import { Build } from 'android.os'

function resolveAndroidBottomNavigationInset(rootView: View): Int {
	if (Build.VERSION.SDK_INT < 23) {
		return 0
	}
	const insets = rootView.getRootWindowInsets()
	if (insets == null) {
		return 0
	}
	if (Build.VERSION.SDK_INT >= 30) {
		return insets.getInsets(WindowInsets.Type.navigationBars()).bottom
	}
	return insets.getStableInsetBottom()
}

function resolveAndroidRawKeyboardHeight(rootView: View, visibleRect: Rect): number {
	const rootHeight = rootView.getHeight()
	if (rootHeight <= 0) {
		return 0
	}
	let rawKeyboardHeight = rootHeight - visibleRect.bottom
	const bottomNavigationInset = resolveAndroidBottomNavigationInset(rootView)
	const navigationMode = UTSAndroid.getNavigationMode()
	if (navigationMode != 'gestureIndicator' && bottomNavigationInset > 0 && rawKeyboardHeight > bottomNavigationInset) {
		rawKeyboardHeight = rawKeyboardHeight - bottomNavigationInset
	}
	if (rawKeyboardHeight < 0) {
		rawKeyboardHeight = 0
	}
	if (rawKeyboardHeight < 100) {
		return 0
	}
	return rawKeyboardHeight
}

function resolveAndroidKeyboardHeightInPage(rawKeyboardHeight: number, rootHeight: number, logicalWindowHeight: number): number {
	if (rawKeyboardHeight <= 0) {
		return 0
	}
	if (rootHeight <= 0 || logicalWindowHeight <= 0) {
		return rawKeyboardHeight
	}
	return rawKeyboardHeight * logicalWindowHeight / rootHeight
}

function resolveAndroidLogicalToNativeScale(nativeWindowHeight: number, logicalWindowHeight: number): number {
	if (nativeWindowHeight <= 0 || logicalWindowHeight <= 0) {
		return 1
	}
	return nativeWindowHeight / logicalWindowHeight
}

export function convertAndroidLogicalToNativePx(logicalValue: number, nativeWindowHeight: number, logicalWindowHeight: number): number {
	return logicalValue * resolveAndroidLogicalToNativeScale(nativeWindowHeight, logicalWindowHeight)
}

export function convertAndroidNativePxToLogicalPx(nativeValue: number, nativeWindowHeight: number, logicalWindowHeight: number): number {
	const scale = resolveAndroidLogicalToNativeScale(nativeWindowHeight, logicalWindowHeight)
	if (scale <= 0) {
		return nativeValue
	}
	return nativeValue / scale
}

export interface UniAndroidKeyboardClient {
	getKeyboardLogicalWindowHeight(): number
	onKeyboardHeightChangedFromManager(height: number, duration: number): void
	/** API 30+：系统 IME 动画即将开始，进入"由系统动画驱动位移"模式 */
	onKeyboardAnimationBegin(): void
	/** API 30+：系统 IME 动画进度，0 = 未让开，1 = 完全让开 */
	onKeyboardAnimationProgress(progress: number): void
	/** API 30+：IME 动画结束。hidden 表示键盘已收起（需要复位），否则只是弹出动画结束（保留让开状态） */
	onKeyboardAnimationEnd(hidden: boolean): void
}

/**
 * API 30+：系统 IME 动画回调。
 * 键盘动画的时长与缓动曲线完全由系统给出（getInterpolatedFraction），
 * 用它驱动"让出空间"的位移，才能真正和键盘贴合。
 */
class UniAndroidImeAnimationCallback extends WindowInsetsAnimation.Callback {
	private active: boolean = false
	private currentAnimation: WindowInsetsAnimation | null = null
	private hiding: boolean = false
	private onBegin: () => void
	private onProgressHandler: (progress: number) => void
	private onEndHandler: (hidden: boolean) => void
	private isKeyboardShown: () => boolean

	constructor(
		onBegin: () => void,
		onProgressHandler: (progress: number) => void,
		onEndHandler: (hidden: boolean) => void,
		isKeyboardShown: () => boolean
	) {
		super(WindowInsetsAnimation.Callback.DISPATCH_MODE_CONTINUE_ON_SUBTREE)
		this.onBegin = onBegin
		this.onProgressHandler = onProgressHandler
		this.onEndHandler = onEndHandler
		this.isKeyboardShown = isKeyboardShown
	}

	override onPrepare(animation: WindowInsetsAnimation) {
		if ((animation.getTypeMask() & WindowInsets.Type.ime()) == 0) {
			return
		}
		// 键盘已经弹起时，说明这次是"收起"动画，进度方向相反
		this.hiding = this.isKeyboardShown()
		this.currentAnimation = animation
		this.active = true
		this.onBegin()
	}

	override onProgress(insets: WindowInsets, runningAnimations: MutableList<WindowInsetsAnimation>): WindowInsets {
		if (!this.active) {
			return insets
		}
		let fraction = 1.0
		let foundAnimation = false
		for (let i = 0; i < runningAnimations.size; i++) {
			const runningAnimation = runningAnimations[i.toInt()]
			if (runningAnimation === this.currentAnimation) {
				fraction = runningAnimation.getInterpolatedFraction()
				foundAnimation = true
				break
			}
		}
		if (!foundAnimation) return insets
		this.onProgressHandler(this.hiding ? 1 - fraction : fraction)
		return insets
	}

	override onEnd(animation: WindowInsetsAnimation) {
		if (animation !== this.currentAnimation) {
			return
		}
		const hiding = this.hiding
		this.active = false
		this.currentAnimation = null
		if (hiding) {
			this.onProgressHandler(0)
			this.onEndHandler(true)
			return
		}
		this.onProgressHandler(1)
		this.onEndHandler(false)
	}
}

export class UniAndroidKeyboardManager {
	private static sharedManager: UniAndroidKeyboardManager | null = null
	private rootView: View
	private globalLayoutListener: ViewTreeObserver.OnGlobalLayoutListener | null = null
	private clients: UniAndroidKeyboardClient[] = []
	private activeClient: UniAndroidKeyboardClient | null = null
	private pendingBlurClient: UniAndroidKeyboardClient | null = null
	private animationClient: UniAndroidKeyboardClient | null = null
	private keyboardHeight: number = 0
	private lastRawKeyboardHeight: number = -1
	private lastDispatchedKeyboardHeight: number = 0
	private pendingKeyboardHeight: number = 0
	private keyboardShowRunnable: Runnable | null = null
	private keyboardHideRunnable: Runnable | null = null
	private destroyed: boolean = false
	/** API 30+：系统 IME 动画回调，用于让内容位移与键盘动画完全同步 */
	private insetsAnimationCallback: WindowInsetsAnimation.Callback | null = null

	private constructor(rootView: View) {
		this.rootView = rootView
		this.observeKeyboardLayout()
		this.observeImeAnimation()
	}

	static acquire(rootView: View, client: UniAndroidKeyboardClient): UniAndroidKeyboardManager {
		const sharedManager = UniAndroidKeyboardManager.sharedManager
		if (sharedManager != null && sharedManager.rootView === rootView) {
			sharedManager.registerClient(client)
			return sharedManager
		}
		if (sharedManager != null) {
			sharedManager.destroy()
		}
		const manager = new UniAndroidKeyboardManager(rootView)
		UniAndroidKeyboardManager.sharedManager = manager
		manager.registerClient(client)
		return manager
	}

	getKeyboardHeight(): number {
		return this.keyboardHeight
	}

	isObservingRootView(rootView: View): boolean {
		return !this.destroyed && this.rootView === rootView
	}

	setFocusedClient(client: UniAndroidKeyboardClient) {
		this.registerClient(client)
		this.activeClient = client
		this.pendingBlurClient = null
	}

	notifyBlur(client: UniAndroidKeyboardClient) {
		if (this.activeClient === client) {
			this.activeClient = null
			if (this.keyboardHeight > 0) {
				this.pendingBlurClient = client
			} else {
				this.pendingBlurClient = null
			}
			return
		}
		if (this.pendingBlurClient === client && this.keyboardHeight <= 0) {
			this.pendingBlurClient = null
		}
	}

	unregisterClient(client: UniAndroidKeyboardClient) {
		if (this.animationClient === client) {
			this.animationClient = null
		}
		for (let i = this.clients.length - 1; i >= 0; i--) {
			if (this.clients[i] === client) {
				this.clients.splice(i, 1)
			}
		}
		if (this.activeClient === client) {
			this.activeClient = null
		}
		if (this.pendingBlurClient === client) {
			this.pendingBlurClient = null
		}
		if (this.clients.length == 0) {
			this.destroy()
		}
	}

	private registerClient(client: UniAndroidKeyboardClient) {
		for (let i = 0; i < this.clients.length; i++) {
			if (this.clients[i] === client) {
				return
			}
		}
		this.clients.push(client)
	}

	private observeKeyboardLayout() {
		const self = this
		this.keyboardShowRunnable = new (class implements Runnable {
			override run() {
				self.keyboardHeight = self.pendingKeyboardHeight
				if (self.keyboardHeight <= 0) {
					return
				}
				if (self.lastDispatchedKeyboardHeight == self.keyboardHeight) {
					return
				}
				self.lastDispatchedKeyboardHeight = self.keyboardHeight
				self.dispatchKeyboardHeightChanged(self.keyboardHeight, 0)
			}
		})
		this.keyboardHideRunnable = new (class implements Runnable {
			override run() {
				self.pendingKeyboardHeight = 0
				self.keyboardHeight = 0
				if (self.lastDispatchedKeyboardHeight <= 0) {
					return
				}
				self.lastDispatchedKeyboardHeight = 0
				self.dispatchKeyboardHeightChanged(0, 0)
			}
		})
		this.globalLayoutListener = new (class implements ViewTreeObserver.OnGlobalLayoutListener {
			override onGlobalLayout() {
				const visibleRect = new Rect()
				self.rootView.getWindowVisibleDisplayFrame(visibleRect)
				const rootHeight = self.rootView.getHeight()
				const rawKeyboardHeight = resolveAndroidRawKeyboardHeight(self.rootView, visibleRect)
				if (rawKeyboardHeight == self.lastRawKeyboardHeight) {
					return
				}
				self.lastRawKeyboardHeight = rawKeyboardHeight
				self.pendingKeyboardHeight = resolveAndroidKeyboardHeightInPage(rawKeyboardHeight, rootHeight, self.resolveLogicalWindowHeight())
				const shouldShowKeyboard = rootHeight > 0 && rawKeyboardHeight > rootHeight / 5
				if (shouldShowKeyboard) {
					if (self.keyboardHideRunnable != null) {
						self.rootView.removeCallbacks(self.keyboardHideRunnable!)
					}
					if (self.keyboardShowRunnable != null) {
						self.rootView.removeCallbacks(self.keyboardShowRunnable!)
						self.rootView.post(self.keyboardShowRunnable!)
					}
				} else {
					if (self.keyboardShowRunnable != null) {
						self.rootView.removeCallbacks(self.keyboardShowRunnable!)
					}
					if (self.keyboardHideRunnable != null) {
						self.rootView.removeCallbacks(self.keyboardHideRunnable!)
						self.rootView.post(self.keyboardHideRunnable!)
					}
				}
			}
		})
		this.rootView.getViewTreeObserver().addOnGlobalLayoutListener(this.globalLayoutListener!)
	}

	/**
	 * API 30+：接入系统 IME 动画回调。
	 * 键盘动画的时长与缓动曲线完全由系统给出（getDurationMillis / getInterpolatedFraction），
	 * 用它驱动"让出空间"的位移，才能真正和键盘贴合；低于 API 30 没有这个能力，走固定时长兜底。
	 */
	private observeImeAnimation() {
		if (Build.VERSION.SDK_INT < 30) {
			return
		}
		const self = this
		this.insetsAnimationCallback = new UniAndroidImeAnimationCallback(
			(): void => { self.dispatchKeyboardAnimationBegin() },
			(progress: number): void => { self.dispatchKeyboardAnimationProgress(progress) },
			(hidden: boolean): void => { self.dispatchKeyboardAnimationEnd(hidden) },
			(): boolean => { return self.keyboardHeight > 0 }
		)
		this.rootView.setWindowInsetsAnimationCallback(this.insetsAnimationCallback!)
	}

	private dispatchKeyboardAnimationBegin() {
		this.animationClient = this.activeClient ?? this.pendingBlurClient
		this.animationClient?.onKeyboardAnimationBegin()
	}

	private dispatchKeyboardAnimationProgress(progress: number) {
		this.animationClient?.onKeyboardAnimationProgress(progress)
	}

	private dispatchKeyboardAnimationEnd(hidden: boolean) {
		const client = this.animationClient
		this.animationClient = null
		client?.onKeyboardAnimationEnd(hidden)
	}

	private dispatchKeyboardHeightChanged(height: number, duration: number) {
		if (this.activeClient != null) {
			this.activeClient.onKeyboardHeightChangedFromManager(height, duration)
			return
		}
		if (height <= 0 && this.pendingBlurClient != null) {
			const blurClient = this.pendingBlurClient
			this.pendingBlurClient = null
			blurClient.onKeyboardHeightChangedFromManager(0, duration)
		}
	}

	private resolveLogicalWindowHeight(): number {
		if (this.clients.length == 0) {
			return 0
		}
		return this.clients[0].getKeyboardLogicalWindowHeight()
	}

	private destroy() {
		this.destroyed = true
		if (this.insetsAnimationCallback != null) {
			this.rootView.setWindowInsetsAnimationCallback(null)
			this.insetsAnimationCallback = null
		}
		if (this.globalLayoutListener != null) {
			this.rootView.getViewTreeObserver().removeOnGlobalLayoutListener(this.globalLayoutListener!)
		}
		if (this.keyboardShowRunnable != null) {
			this.rootView.removeCallbacks(this.keyboardShowRunnable!)
		}
		if (this.keyboardHideRunnable != null) {
			this.rootView.removeCallbacks(this.keyboardHideRunnable!)
		}
		this.clients.length = 0
		this.activeClient = null
		this.pendingBlurClient = null
		this.animationClient = null
		this.keyboardHeight = 0
		this.lastRawKeyboardHeight = -1
		this.lastDispatchedKeyboardHeight = 0
		this.pendingKeyboardHeight = 0
		this.globalLayoutListener = null
		this.keyboardShowRunnable = null
		this.keyboardHideRunnable = null
		if (UniAndroidKeyboardManager.sharedManager === this) {
			UniAndroidKeyboardManager.sharedManager = null
		}
	}
}
