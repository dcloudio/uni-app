import { window } from "@kit.ArkUI";
import type {UniInputFileOptions} from "./index"

// TextDirection is not declared by compile SDKs earlier than API 22.
const TEXT_DIRECTION_LTR = 0
const TEXT_DIRECTION_RTL = 1

export interface UniTextareaOptions extends UniInputFileOptions {
	controller: TextAreaController
	lineHeight?: string
	autoHeight?: boolean
	height: number | string
	padding?: UniTextareaPadding
}

export interface UniTextareaPadding {
	top: string
	right: string
	bottom: string
	left: string
}

class TextareaDirectionModifier implements AttributeModifier<TextAreaAttribute> {
	private direction?: string

	constructor(direction?: string) {
		this.direction = direction
	}

	applyNormalAttribute(instance: TextAreaAttribute): void {
		const dynamicInstance: ESObject = instance
		if (typeof dynamicInstance.textDirection == 'function') {
			dynamicInstance.textDirection(
				this.direction == 'rtl' ? TEXT_DIRECTION_RTL : TEXT_DIRECTION_LTR
			)
		}
	}
}

@Builder
export function TextareaBuilder(options: UniTextareaOptions) {
	TextArea({ text: options.value, placeholder: options.placeholder, controller: options.controller })
		.width('100%')
		.height(options.height)
		.key(options.key)
		.padding(options.padding ?? 0)
		.borderRadius(0)
		.backgroundColor(Color.Transparent)
		.enterKeyType(options.enterKeyType)
		.focusable(options.enabled !== false)
		.hitTestBehavior(options.enabled === false ? HitTestMode.None : HitTestMode.Default)
		.copyOption(options.enabled === false ? CopyOptions.None : CopyOptions.LocalDevice)
		.maxLength(options.maxLength)
		.caretStyle({ color: options.caretColor })
		.selectedBackgroundColor(options.selectedBackgroundColor)
		.barState(options.autoHeight ? BarState.Off : BarState.Auto)
		.fontSize(options.fontSize)
		.fontColor(options.color)
		.lineHeight(options.lineHeight)
		.letterSpacing(options.letterSpacing)
		.fontWeight(options.fontWeight)
		.fontFamily(options.fontFamily)
		.fontStyle(options.fontStyle)
		.textAlign(options.textAlign)
		.attributeModifier(new TextareaDirectionModifier(options.textDirection))
		.onFocus(() => {
			options.handleFocus?.()
		})
		.onBlur(() => {
			options.handleBlur?.()
		})
		.onPaste((_: string, event: PasteEvent) => {
			if (options.enabled === false) event.preventDefault?.()
		})
		.onChange((value: string, previewText: PreviewText, opt: TextChangeOptions) => {
			options.dispatchInput?.(value, opt?.rangeAfter?.end)
		})
		.onAppear(() => {
			options.handleMountedFocus?.()
		})
		.onSubmit((_: EnterKeyType, event: SubmitEvent) => {
			if (options.confirmHold) {
				event.keepEditableState()
			}
			options.dispatchConfirm?.(event.text)
		})
}
