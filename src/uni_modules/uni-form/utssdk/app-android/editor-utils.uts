import { EditText, TextView } from 'android.widget'
import { View } from 'android.view'
import ViewGroup from 'android.view.ViewGroup'
import { EditorInfo } from 'android.view.inputmethod'
import { Typeface } from 'android.graphics'
import { GradientDrawable, Drawable } from 'android.graphics.drawable'
import { Build } from 'android.os'
import WeakReference from 'java.lang.ref.WeakReference'

export function toBoolean(value: any): boolean {
	if (typeof value == 'boolean') {
		return value
	}
	if (typeof value == 'string') {
		return value == 'true'
	}
	if (typeof value == 'number') {
		return value != 0
	}
	return value != null
}

export function parsePixelStyleValue(value?: string): number | null {
	if (value == null) {
		return null
	}
	const normalizedValue = value.trim()
	if (normalizedValue == '') {
		return null
	}
	if (normalizedValue.endsWith('px')) {
		const pixelValue = parseFloat(normalizedValue)
		return isNaN(pixelValue) ? null : pixelValue
	}
	const numberValue = parseFloat(normalizedValue)
	return isNaN(numberValue) ? null : numberValue
}

function resolveAndroidEditorFocusSinkContainer(editText: EditText): ViewGroup | null {
	const parent = editText.getParent()
	if (parent instanceof ViewGroup) {
		return parent as ViewGroup
	}
	const rootView = editText.getRootView()
	if (rootView instanceof ViewGroup) {
		return rootView as ViewGroup
	}
	return null
}

function requestAndroidEditorFocusSink(editText: EditText, currentSink: View | null): View | null {
	let focusSink = currentSink
	if (focusSink == null || focusSink.getParent() == null) {
		const container = resolveAndroidEditorFocusSinkContainer(editText)
		if (container == null) {
			return null
		}
		focusSink = new View(editText.getContext())
		focusSink!.setFocusable(true)
		focusSink!.setFocusableInTouchMode(true)
		focusSink!.setAlpha(0.0.toFloat())
		container.addView(focusSink, new ViewGroup.LayoutParams(1, 1))
	}
	focusSink!.setFocusable(true)
	focusSink!.setFocusableInTouchMode(true)
	focusSink!.requestFocus()
	return focusSink
}

export function blurAndroidEditor(editText: EditText, currentSink: View | null): View | null {
	const focusSink = requestAndroidEditorFocusSink(editText, currentSink)
	editText.clearFocus()
	return focusSink
}

export function removeAndroidEditorFocusSink(focusSink: View | null) {
	if (focusSink == null) return
	const parent = focusSink.getParent()
	if (parent instanceof ViewGroup) {
		(parent as ViewGroup).removeView(focusSink)
	}
}

export function isAndroidCurrentFocusView(element: UniNativeViewElement, view: View | null): boolean {
	if (view == null) {
		return false
	}
	const activity = element.getAndroidActivity()
	if (activity == null) {
		return view.isFocused()
	}
	const currentFocus = activity.getCurrentFocus()
	if (currentFocus == null) {
		return view.isFocused()
	}
	return currentFocus === view
}

export class UniAndroidEditorTouchCache {
	private static touchElement: WeakReference<UniNativeViewElement> | null = null
	private static touchClientX: number = -1
	private static touchClientY: number = -1
	private static touchAt: number = 0
	private static cacheDuration: number = 300

	static recordTouchEnd(element: UniNativeViewElement, clientX: number, clientY: number) {
		UniAndroidEditorTouchCache.touchElement = new WeakReference(element)
		UniAndroidEditorTouchCache.touchClientX = clientX
		UniAndroidEditorTouchCache.touchClientY = clientY
		UniAndroidEditorTouchCache.touchAt = Date.now()
	}

	static recordNativeTouch(element: UniNativeViewElement) {
		UniAndroidEditorTouchCache.touchElement = new WeakReference(element)
		UniAndroidEditorTouchCache.touchClientX = -1
		UniAndroidEditorTouchCache.touchClientY = -1
		UniAndroidEditorTouchCache.touchAt = Date.now()
	}

	static isRecentTouchInsideElement(element: UniNativeViewElement): boolean {
		if (UniAndroidEditorTouchCache.touchAt <= 0) {
			return false
		}
		const age = Date.now() - UniAndroidEditorTouchCache.touchAt
		if (age > UniAndroidEditorTouchCache.cacheDuration) {
			UniAndroidEditorTouchCache.clear()
			return false
		}
		const touchElement = UniAndroidEditorTouchCache.touchElement?.get()
		if (touchElement == null) {
			UniAndroidEditorTouchCache.clear()
			return false
		}
		if (touchElement !== element) {
			return false
		}
		if (UniAndroidEditorTouchCache.touchClientX < 0 || UniAndroidEditorTouchCache.touchClientY < 0) {
			UniAndroidEditorTouchCache.clear()
			return true
		}
		const rect = element.getBoundingClientRect()
		const x = UniAndroidEditorTouchCache.touchClientX
		const y = UniAndroidEditorTouchCache.touchClientY
		const inside = x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height
		if (inside) {
			UniAndroidEditorTouchCache.clear()
		}
		return inside
	}

	private static clear() {
		UniAndroidEditorTouchCache.touchElement = null
		UniAndroidEditorTouchCache.touchClientX = -1
		UniAndroidEditorTouchCache.touchClientY = -1
		UniAndroidEditorTouchCache.touchAt = 0
	}
}

export function parseAndroidColorValue(value: string): Int | null {
	const normalizedValue = value.trim()
	if (normalizedValue == '') {
		return null
	}
	try {
		return UTSAndroid.colorWithString(normalizedValue)
	} catch (e: Exception) {
		return null
	}
}

export function resolveAndroidTypeface(fontFamily: string | null, fontWeight: string | null, fontStyle: string | null): Typeface {
	let style = Typeface.NORMAL
	switch (fontWeight) {
		case 'bold':
		case '700':
		case '800':
		case '900':
			style = style | Typeface.BOLD
			break
	}
	if (fontStyle == 'italic') {
		style = style | Typeface.ITALIC
	}

	const baseTypeface = fontFamily != null && fontFamily != '' ? UTSAndroid.getFontFamily(fontFamily) : null
	return baseTypeface != null
		? Typeface.create(baseTypeface, style)
		: Typeface.defaultFromStyle(style)
}

export function createAndroidCursorDrawable(editText: EditText, color: Int): GradientDrawable {
	const density = editText.getResources().getDisplayMetrics().density
	const cursorWidth = Math.max(1, Math.round(2 * density))
	const cursorDrawable = new GradientDrawable()
	cursorDrawable.setShape(GradientDrawable.RECTANGLE)
	cursorDrawable.setSize(cursorWidth.toInt(), -1)
	cursorDrawable.setColor(color)
	return cursorDrawable
}

export function applyAndroidCursorDrawable(editText: EditText, cursorDrawable: GradientDrawable, color: Int) {
	cursorDrawable.setColor(color)
	if (Build.VERSION.SDK_INT >= 29) {
		editText.setTextCursorDrawable(cursorDrawable)
	} else {
		try {
			const textViewClass = Class.forName('android.widget.TextView')
			const mEditor = textViewClass.getDeclaredField('mEditor')
			mEditor.setAccessible(true)
			const editor = mEditor.get(editText)
			try {
				const drawableForCursor = editor.javaClass.getDeclaredField('mDrawableForCursor')
				drawableForCursor.setAccessible(true)
				drawableForCursor.set(editor, cursorDrawable)
			} catch (e: Exception) {
				try {
					const cursorDrawables = editor.javaClass.getDeclaredField('mCursorDrawable')
					cursorDrawables.setAccessible(true)
					const drawables = arrayOfNulls<Drawable>(2)
					drawables[0] = cursorDrawable
					drawables[1] = cursorDrawable
					cursorDrawables.set(editor, drawables)
				} catch (ignored: Exception) {
					// Cursor drawable is a private implementation detail on old Android versions.
				}
			}
		} catch (ignored: Exception) {
			// Keep the default cursor when the private cursor field is unavailable.
		}
	}
}

export function applyAndroidSelectionHandleColor(editText: EditText, color: Int) {
	if (Build.VERSION.SDK_INT < 29) return
	try {
		const centerHandle = editText.getTextSelectHandle()
		if (centerHandle != null) {
			centerHandle.mutate().setTint(color)
			editText.setTextSelectHandle(centerHandle)
		}
		const leftHandle = editText.getTextSelectHandleLeft()
		if (leftHandle != null) {
			leftHandle.mutate().setTint(color)
			editText.setTextSelectHandleLeft(leftHandle)
		}
		const rightHandle = editText.getTextSelectHandleRight()
		if (rightHandle != null) {
			rightHandle.mutate().setTint(color)
			editText.setTextSelectHandleRight(rightHandle)
		}
	} catch (e: Exception) {
		// Keep the system handle when the platform does not expose a tintable drawable.
	}
}

/**
 * 确认按钮类型映射
 */
export const CONFIRM_TYPES: Map<string, Int> = new Map([
	['return', EditorInfo.IME_FLAG_NO_ENTER_ACTION],
	['send', EditorInfo.IME_ACTION_SEND],
	['search', EditorInfo.IME_ACTION_SEARCH],
	['next', EditorInfo.IME_ACTION_NEXT],
	['go', EditorInfo.IME_ACTION_GO],
	['done', EditorInfo.IME_ACTION_DONE],
])
