// #ifdef WEB
export type PickerPopover = {
    top: number
    left: number
    width: number
    height: number
}

const POPUP_WIDTH = 300
const POPUP_EDGE = 8
const POPUP_GAP = 4

export function getPickerPopupStyle(
    popover: PickerPopover | null,
    windowWidth: number,
    windowHeight: number,
    contentHeight: number,
    matchTriggerWidth: boolean
) {
    const availableWidth = Math.max(0, windowWidth - POPUP_EDGE * 2)
    const availableHeight = Math.max(0, windowHeight - POPUP_EDGE * 2)
    const preferredWidth = matchTriggerWidth && popover != null && popover.width > 0 ? popover.width : POPUP_WIDTH
    const width = Math.min(preferredWidth, availableWidth)
    let height = Math.min(Math.max(0, contentHeight), availableHeight)
    let left = (windowWidth - width) / 2
    let top = (windowHeight - height) / 2

    if (popover != null) {
        left = Math.max(POPUP_EDGE, Math.min(windowWidth - width - POPUP_EDGE, popover.left))
        const aboveBottom = popover.top - POPUP_GAP
        const belowTop = popover.top + popover.height + POPUP_GAP
        const spaceAbove = Math.max(0, aboveBottom - POPUP_EDGE)
        const spaceBelow = Math.max(0, windowHeight - belowTop - POPUP_EDGE)
        const above = spaceBelow < height && spaceAbove > spaceBelow
        height = Math.min(height, above ? spaceAbove : spaceBelow)
        top = above ? aboveBottom - height : belowTop
        top = Math.max(POPUP_EDGE, Math.min(windowHeight - height - POPUP_EDGE, top))
    }

    return {
        content: {
            left: `${left}px`,
            top: `${top}px`,
            right: 'auto',
            bottom: 'auto',
            width: `${width}px`,
            height: `${height}px`
        }
    }
}
// #endif
