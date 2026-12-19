// CalendarPicker内部几何计算；不是公开API。
export function canFitCalendarPair(contentWidth : number, mouse : boolean) : boolean {
	return contentWidth >= (mouse ? 252 : 280) * 2 + 16
}

export function getCalendarPopupPlacement(below : number, above : number, contentHeight : number, cap : number) : { above : boolean, maxHeight : number } {
	const target = Math.min(contentHeight, cap)
	const useAbove = below < target && (above >= target || above > below)
	return { above: useAbove, maxHeight: Math.max(1, Math.min(cap, useAbove ? above : below)) }
}
