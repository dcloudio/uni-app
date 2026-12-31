import { View } from 'android.view'
import { toBoolean } from './editor-utils.uts'
import WeakReference from 'java.lang.ref.WeakReference'
import { NativeInputView } from './input.uts'
import { NativeTextareaView } from './textarea.uts'

export { NativeInputView } from './input.uts'
export { NativeTextareaView } from './textarea.uts'

// Android UTS 编译器从入口文件收集元素注册信息。仅转导出会导致 config.json 缺少 components。
/**
 * 输入框 DOM 元素类
 * 用于支持表单集成和 value 属性操作
 */
export class UniInputElement extends UniViewElementImpl {
	private _value: string = ''
	inputView: WeakReference<NativeInputView> | null = null

	override tagName: string = 'INPUT'
	override nodeName: string = 'INPUT'

	constructor() {
	    super()
	}

	get value(): string {
		return this.inputView?.get()?.getValue() ?? this._value
	}

	set value(value: string) {
		if (this._value == value) {
			return
		}
		this._value = value
		super.setAnyAttribute('value', value = value)
		this.inputView?.get()?.updateValue(value)
	}

	get name(): string {
		return this.getAttribute('name') ?? ''
	}

	set name(value: string) {
		this.setAttribute('name', value)
	}

	get type(): string {
		return this.getAttribute('type') ?? 'text'
	}

	set type(value: string) {
		this.setAttribute('type', value)
		this.inputView?.get()?.updateType(value)
	}

	get disabled(): boolean {
		return toBoolean(this.getAnyAttribute('disabled') ?? false)
	}

	set disabled(value: boolean) {
		this.setAnyAttribute('disabled', value = value)
		this.inputView?.get()?.updateDisabled(value)
	}

	get autofocus(): boolean {
		return toBoolean(this.getAnyAttribute('autoFocus') ?? false)
	}

	set autofocus(value: boolean) {
		this.setAnyAttribute('autoFocus', value = value)
	}

	override getAttribute(key: string): string | null {
		if (key == 'value') {
			return (super.getAnyAttribute(key) as string | null) ?? this._value
		}
		return super.getAttribute(key)
	}

	override getAnyAttribute(key: string): any | null {
		if (key == 'value') {
			return super.getAnyAttribute(key) ?? this._value
		}
		return super.getAnyAttribute(key)
	}

	override setAttribute(key: string, value: string) {
		if (key == 'value') {
			this.value = value
			return
		}
		super.setAttribute(key, value)
	}

	override focus() {
		this.setAnyAttribute('focus', value = true)
		this.inputView?.get()?.updateFocus(true)
	}

	override blur() {
		this.setAnyAttribute('focus', value = false)
		this.inputView?.get()?.updateFocus(false)
	}

	override getAndroidView<T extends View>(): T | null {
		const inputView = this.inputView?.get()
		if (inputView == null) {
			return null
		}
		return inputView.getEditText() as T | null
	}

}

export class UniTextareaElement extends UniViewElementImpl {
	private _value: string = ''
	textareaView: WeakReference<NativeTextareaView> | null = null

	override tagName: string = 'TEXTAREA'
	override nodeName: string = 'TEXTAREA'

	constructor() {
		super()
	}

	get value(): string {
		return this.textareaView?.get()?.getValue() ?? this._value
	}

	set value(value: string) {
		if (this._value == value) {
			return
		}
		this._value = value
		super.setAnyAttribute('value', value = value)
		this.textareaView?.get()?.updateValue(value)
	}

	get name(): string {
		return this.getAttribute('name') ?? ''
	}

	set name(value: string) {
		this.setAttribute('name', value)
	}

	get disabled(): boolean {
		return toBoolean(this.getAnyAttribute('disabled') ?? false)
	}

	set disabled(value: boolean) {
		this.setAnyAttribute('disabled', value = value)
		this.textareaView?.get()?.updateDisabled(value)
	}

	get autofocus(): boolean {
		return toBoolean(this.getAnyAttribute('autoFocus') ?? false)
	}

	set autofocus(value: boolean) {
		this.setAnyAttribute('autoFocus', value = value)
	}

	override getAttribute(key: string): string | null {
		if (key == 'value') {
			return (super.getAnyAttribute(key) as string | null) ?? this._value
		}
		return super.getAttribute(key)
	}

	override getAnyAttribute(key: string): any | null {
		if (key == 'value') {
			return super.getAnyAttribute(key) ?? this._value
		}
		return super.getAnyAttribute(key)
	}

	override setAttribute(key: string, value: string) {
		if (key == 'value') {
			this.value = value
			return
		}
		super.setAttribute(key, value)
	}

	override focus() {
		this.setAnyAttribute('focus', value = true)
		this.textareaView?.get()?.updateFocus(true)
	}

	override blur() {
		this.setAnyAttribute('focus', value = false)
		this.textareaView?.get()?.updateFocus(false)
	}

	override getAndroidView<T extends View>(): T | null {
		const textareaView = this.textareaView?.get()
		if (textareaView == null) {
			return null
		}
		return textareaView.getEditText() as T | null
	}
}
