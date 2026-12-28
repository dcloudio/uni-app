// 候选项和空状态均占一行，列表内留白和边框另计。
const optionHeight = 32
const contentPadding = 8

export function getComboboxContentHeight(optionCount : number) : number {
	return Math.max(1, optionCount) * optionHeight + contentPadding
}

export function getComboboxPopupHeight(optionCount : number, borderHeight : number) : number {
	return Math.min(200 + contentPadding, getComboboxContentHeight(optionCount)) + Math.max(0, borderHeight)
}

export type ComboboxPopupPlacement = {
	top : number,
	height : number
}

export function getComboboxPopupPlacement(anchorTop : number, anchorBottom : number, viewportHeight : number, expectedHeight : number) : ComboboxPopupPlacement {
	const height = Math.max(0, viewportHeight)
	const edge = Math.min(8, height / 2)
	const viewportBottom = Math.max(edge, height - edge)
	const belowTop = Math.max(edge, Math.min(anchorBottom + 4, viewportBottom))
	const aboveBottom = Math.max(edge, Math.min(anchorTop - 4, viewportBottom))
	const belowSpace = viewportBottom - belowTop
	const aboveSpace = aboveBottom - edge
	const above = belowSpace < expectedHeight && aboveSpace > belowSpace
	const popupHeight = Math.max(0, Math.min(expectedHeight, above ? aboveSpace : belowSpace))
	return { top: above ? aboveBottom - popupHeight : belowTop, height: popupHeight }
}
