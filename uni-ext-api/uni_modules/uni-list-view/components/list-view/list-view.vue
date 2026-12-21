<!-- #ifndef WEB -->
<template>
    <scroll-view :ref="recycleListCpp.setElement" :scroll-top="props.scrollTop" :show-scrollbar="props.showScrollbar"
        :scroll-with-animation="props.scrollWithAnimation" :type="props.type" :bounces="props.bounces"
        :android-overscroll="props.androidOverscroll" :upper-threshold="props.upperThreshold"
        :lower-threshold="props.lowerThreshold"
        :refresher-enabled="props.refresherEnabled" :refresher-threshold="props.refresherThreshold"
        :refresher-max-drag-distance="props.refresherMaxDragDistance" :refresher-background="props.refresherBackground"
        :refresher-triggered="props.refresherTriggered" :associative-container="props.associativeContainer"
        :enable-back-to-top="props.enableBackToTop" :refresher-default-style="_refresherDefaultStyle"
        :android-scrollbar-draggable="props.androidScrollbarDraggable" :android-refresher-color="_androidRefresherColor"
        :initial-scroll-bottom="_initialScrollBottom satisfies boolean" change:initial-scroll-bottom="recycleListCpp.setInitialScrollBottom" 
        :scroll-anchoring="_scrollAnchoring satisfies boolean" change:scroll-anchoring="recycleListCpp.setScrollAnchoring" 
        :list-view-id="listViewId satisfies number" change:list-view-id="recycleListCpp.setListViewId" 
        :scroll-into-view-key="scrollIntoViewKey satisfies string" change:scroll-into-view-key="recycleListCpp.setScrollIntoViewKey" 
        :scroll-into-view-id="scrollIntoViewId satisfies string" change:scroll-into-view-id="recycleListCpp.setScrollIntoViewId">
        <view :ref="recycleListCpp.setListHeaderElement">
            <slot name="header"></slot>
        </view>
        <view>
            <view style="width: 1px;" :ref="recycleListCpp.setPlaceholderElement"></view>
            <slot></slot>
        </view>
        <view>
            <slot name="footer"></slot>
        </view>
        <slot name="refresher"></slot>
    </scroll-view>
</template>
<script module="recycleListCpp" lang="cpp" class-name="RecycleList" src="../../cppsdk/recycle_list.h"
    namespace="recycle_list"></script>
<script setup>
import { generateUniqueId, NATIVE_CHANNEL_ACTIONS, useNativeChannelFn } from '../../common/utils'
import { UniListViewElement } from '../../common/element'
import type { SectionState } from '../../common/types'

defineOptions({
    name: 'list-view',
    rootElement: {
        class: UniListViewElement
    }
})

/**
 * 不支持如下属性
 * - direction
 * - scrollLeft
 */
const props = defineProps({
    androidOverscroll: {
        type: [Boolean, String],
        default: false
    },
    associativeContainer: {
        type: String,
        default: ''
    },
    enableBackToTop: {
        type: [Boolean, String],
        default: true
    },
    bounces: {
        type: [Boolean, String],
        default: true
    },
    upperThreshold: {
        type: Number,
        default: 50
    },
    lowerThreshold: {
        type: Number,
        default: 50
    },
    scrollTop: {
        type: Number,
        default: 0
    },
    scrollIntoView: {
        type: String,
        default: ''
    },
    scrollWithAnimation: {
        type: [Boolean, String],
        default: false
    },
    refresherEnabled: {
        type: [Boolean, String],
        default: false
    },
    refresherThreshold: {
        type: Number,
        default: 45
    },
    refresherMaxDragDistance: {
        type: Number
    },
    refresherDefaultStyle: {
        type: String,
        default: ''
    },
    refresherBackground: {
        type: String,
        default: 'transparent'
    },
    refresherTriggered: {
        type: [Boolean, String],
        default: false
    },
    showScrollbar: {
        type: [Boolean, String],
        default: true
    },
    /**
     * @internal
     */
    androidScrollbarDraggable: {
        type: [Boolean, String],
        default: false
    },
    androidRefresherColor: {
        type: String,
        default: ''
    },
    scrollAnchoring: {
        type: [Boolean, String],
        default: false
    },
    initialScrollBottom: {
        type: [Boolean, String],
        default: false
    }
})
const listViewId = generateUniqueId();

const sectionMap = new Map<number, SectionState>();
provide('__uni_recycle_view_id', listViewId);
provide('__uni_recycle_state_map', new Map<string, Map<string, unknown>>());
provide('__uni_recycle_section_map', sectionMap);

const {
    ensureNativeChannelFn,
    setNativeChannelFn
} = useNativeChannelFn();
const idKeyMap = new Map<string, string>();
function updateIdKeyMap(ids: string[], keys: string[]) {
    if (keys.length !== ids.length) {
        return;
    }
    idKeyMap.clear();
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const id = ids[i];
        if (!key || !id) {
            continue;
        }
        idKeyMap.set(id, key);
    }
}
const keyList = shallowRef<string[]>([])
watch(keyList, (newList) => {
    ensureNativeChannelFn((nativeChannelFn: Function) => {
        nativeChannelFn(NATIVE_CHANNEL_ACTIONS.LIST_UPDATE_LIST, listViewId, newList);
    })
}, { flush: 'pre' })

function updateList(newList: string[]) {
    keyList.value = newList
    updateIdKeyMap(listIds, newList)
}
let listIds: string[] = []
function updateListIds(ids: string[]) {
    listIds = ids
    updateIdKeyMap(ids, keyList.value)
}

function resolveKeyById(id: string): string | undefined {
    if (!id) {
        return undefined;
    }
    if (idKeyMap.has(id)) {
        return idKeyMap.get(id);
    }
}
const scrollIntoViewKey = ref<string>('')
const scrollIntoViewId = ref<string>('')
watch(() => props.scrollIntoView, (newVal) => {
    const childItemId = resolveKeyById(newVal);
    if (childItemId) {
        scrollIntoViewKey.value = childItemId;
        return;
    } else {
        for (const sectionState of sectionMap.values()) {
            const sectionChildItemId = sectionState.resolveKeyById(newVal);
            if (sectionChildItemId) {
                sectionState.setScrollIntoViewKey(sectionChildItemId);
                return;
            }
        }
    }
    scrollIntoViewId.value = newVal;
    scrollIntoViewKey.value = '';
}, {
    immediate: true
})

const _scrollAnchoring = computed<boolean>(() => {
    return !!props.scrollAnchoring;
})
const _initialScrollBottom = computed<boolean>(() => {
    return !!props.initialScrollBottom;
})
const _refresherDefaultStyle = computed<string | null>(() => {
    return props.refresherDefaultStyle === '' ? null : props.refresherDefaultStyle;
})
const _androidRefresherColor = computed<string | null>(() => {
    return props.androidRefresherColor === '' ? null : props.androidRefresherColor;
})

const renderRange = ref<[number, number]>([0, 0]);

function updateRenderInfo(renderRangeStart: number, renderRangeEnd: number) {
    renderRange.value = [renderRangeStart, renderRangeEnd];
}

onBeforeUnmount(() => {
    ensureNativeChannelFn((nativeChannelFn: Function) => {
        nativeChannelFn(NATIVE_CHANNEL_ACTIONS.DESTROY_LIST, listViewId);
    })
})

defineExpose({
    renderRange,
    updateList,
    updateListIds,
    updateRenderInfo,
    setNativeChannelFn
});
</script>
<style>
</style>
<!-- #endif -->
<!-- #ifdef WEB -->
<template>
    <scroll-view ref="scrollElement" @scroll="onScroll">
        <!-- 各插槽都退出浏览器自动锚定，由列表根据数据 key 统一补偿。 -->
        <view ref="headerElement" style="overflow-anchor: none">
            <slot name="header" />
        </view>
        <view ref="bodyElement" style="position: relative; overflow: visible; overflow-anchor: none">
            <view ref="placeholderElement" style="width: 1px; flex-shrink: 0;" />
            <slot />
        </view>
        <!-- 避免追加列表项时浏览器选中页脚容器作为锚点，跟随页脚滚到新底部。 -->
        <view style="overflow-anchor: none">
            <slot name="footer" />
        </view>
        <template #refresher>
            <slot name="refresher" />
        </template>
    </scroll-view>
</template>

<script setup lang="ts">
    import {
        getCurrentInstance,
        nextTick,
        onBeforeUnmount,
        onMounted,
        provide,
        ref,
        watch,
    } from 'vue'
    import { UniListViewElement } from '../../common/element'
    import {
        RecycleListItemDataStore,
        type RecycleContainer,
        type RecycleList,
        type SectionState,
    } from '../../common/web/recycle-list'
    import { getObservedBorderBoxHeight } from '../../common/web/resize-observer'

    defineOptions({
        name: 'list-view',
        rootElement: {
            class: UniListViewElement,
        },
    })
    const props = defineProps({
        scrollIntoView: { type: String, default: '' },
        scrollAnchoring: { type: [Boolean, String], default: false },
        initialScrollBottom: { type: [Boolean, String], default: false },
    })
    const scrollElement = ref<UniScrollViewElement | null>(null)
    const headerElement = ref<UniViewElement | null>(null)
    const bodyElement = ref<UniViewElement | null>(null)
    const placeholderElement = ref<UniViewElement | null>(null)
    const renderRange = ref<[number, number]>([0, 0])
    const store = new RecycleListItemDataStore()
    const sectionMap = new Map<number, SectionState>()
    const idKeyMap = new Map<string, string>()
    let keys : string[] = []
    let listIds : string[] = []
    let size = 0
    let headerSize = 0
    let realScrollOffset = 0
    let scrollOffset = 0
    let fastScrollOffset = 0
    let lastScrollTimestamp = 0
    let lastScrollOffset = 0
    let maxItemSize = store.defaultItemSize
    // Web 原生滚动与 JS 渲染、布局并不同步；缓冲缩到 0 可能使 item 更频繁地回收、重建，
    // 缩小已就绪内容的覆盖范围，放大快速滚动时出现空白的风险。
    // 因此快滚、scroll-into-view 等阶段也始终保留双向缓冲，大小为历史最大实测 item 高度的倍数。
    const cachedSizeMultiplier = 4
    let cachedSize = maxItemSize * cachedSizeMultiplier
    let scrolling = false
    let scrollEndTimer : ReturnType<typeof setTimeout> | undefined
    let queued = false
    let destroyed = false
    let listDataStatus = 0
    let maintainInitialScrollBottom = true
    // 首次贴底记录末项下沿；普通锚定记录旧可见行的上沿在视口中的位置。
    let scrollAnchor : { key : string; edge : 'top' | 'bottom'; viewportOffset : number } | undefined
    let internalScrollTop : number | undefined
    let scrollTarget : { key : string; section ?: SectionState } | undefined
    let pendingScrollId = props.scrollIntoView
    let targetOffset = -1
    let itemSizeChangedCompensation = 0
    let sizeChangeAnchor : { key : string; offset : number } | undefined

    provide('__uni_recycle_view_instance', getCurrentInstance())
    provide('__uni_recycle_state_map', new Map<string, Map<string, unknown>>())
    provide<RecycleList>('__uni_recycle_list', {
        sectionMap,
        queueLayout,
        syncDefaultItemSize,
    })
    provide<RecycleContainer>('__uni_recycle_container', {
        store,
        updateItemSize,
        getItemOffset,
    })

    function updateIdKeyMap() {
        if (listIds.length !== keys.length) return
        idKeyMap.clear()
        listIds.forEach((id, index) => {
            if (id && keys[index]) idKeyMap.set(id, keys[index])
        })
    }

    function updateList(newList : string[]) {
        const previousViewport = scrollOffset
        const pendingBottom = scrollAnchor?.edge === 'bottom'
        if (listDataStatus === 1) {
            maintainInitialScrollBottom = false
            if (pendingBottom && props.scrollAnchoring) scrollAnchor = undefined
        }
        resetItemSizeChangeCompensation()
        captureScrollAnchor(pendingBottom ? previousViewport : realScrollOffset)
        if (listDataStatus === 0 && newList.length) listDataStatus = 1
        else if (listDataStatus === 1) listDataStatus = 2
        keys = newList
        store.updateKeyList(newList)
        updateIdKeyMap()
        if (scrollElement.value) updateRenderList()
    }

    function updateListIds(ids : string[]) {
        listIds = ids
        updateIdKeyMap()
        queueLayout()
    }

    function updateRenderInfo(start : number, length : number) {
        if (renderRange.value[0] !== start || renderRange.value[1] !== length) {
            renderRange.value = [start, length]
        }
    }

    function itemBaseOffset() {
        const translation = scrollAnchor ? realScrollOffset - scrollOffset : 0
        return fastScrollOffset - itemSizeChangedCompensation + translation
    }

    function getItemOffset(key : string) {
        const item = store.keyItemMap.get(key)
        return item
            ? item.offset + itemBaseOffset()
            : -1
    }

    function updateItemSize(key : string, height : number) {
        const item = store.keyItemMap.get(key)
        if (!item || item.size === height) return
        captureScrollAnchor(realScrollOffset)
        if (height > maxItemSize) {
            maxItemSize = height
            cachedSize = maxItemSize * cachedSizeMultiplier
        }
        item.size = height
        store.rebuildItemOffsetsFrom(item.index + 1)
        if (sizeChangeAnchor && !scrollTarget && scrolling) {
            const anchor = store.keyItemMap.get(sizeChangeAnchor.key)
            if (anchor)
                itemSizeChangedCompensation = anchor.offset - sizeChangeAnchor.offset
        }
        // 同一轮可有多行上报尺寸。先按旧坐标捕获锚点，再合并写入行坐标和滚动位置。
        queueLayout()
    }

    function syncDefaultItemSize(height : number) {
        if (height > 0)
            sectionMap.forEach(section => section.applyDefaultItemSize(height))
    }

    function shouldAnchorToBottom() {
        return props.initialScrollBottom && maintainInitialScrollBottom &&
            listDataStatus === 1 && !sectionMap.size && !scrolling && !scrollTarget
    }

    function viewportStartItem(top : number) {
        if (top < headerSize) return store.list[0]
        const offset = Math.max(0, top - headerSize - fastScrollOffset)
        return store.list[store.firstItemIndexAt(offset, false)]
    }

    function captureScrollAnchor(top : number) {
        if (scrollAnchor || !props.scrollAnchoring || !scrollElement.value || top <= 0 ||
            scrolling || scrollTarget || sectionMap.size || shouldAnchorToBottom()) return
        const item = viewportStartItem(top)
        if (item) scrollAnchor = { key: item.key, edge: 'top', viewportOffset: headerSize + item.offset - top }
    }

    function resetItemSizeChangeCompensation() {
        sizeChangeAnchor = undefined
        itemSizeChangedCompensation = 0
        if (scrollElement.value)
            realScrollOffset = scrollOffset = Math.max(0, scrollElement.value.scrollTop)
        fastScrollOffset = 0
    }

    function queueLayout() {
        if (queued || destroyed) return
        queued = true
        nextTick(() => {
            queued = false
            if (!destroyed && scrollElement.value) updateRenderList()
        })
    }

    function linkSection() {
        const sections : SectionState[] = Array.from(sectionMap.values()).filter(
            section => section.element && section.element.isConnected,
        )
        sections.sort((a, b) =>
            a.element!.compareDocumentPosition(b.element!) & 4 ? -1 : 1,
        )
        let offsetTop = 0
        sections.forEach(section => {
            section.offsetTop = offsetTop
            offsetTop += section.placeholderSize
        })
        return sections
    }

    function resolveScrollTarget(sections : SectionState[]) {
        if (!pendingScrollId) return
        const key = idKeyMap.get(pendingScrollId)
        if (key !== undefined) scrollTarget = { key }
        else {
            for (const section of sections) {
                const sectionKey = section.resolveKeyById(pendingScrollId)
                if (sectionKey !== undefined) {
                    scrollTarget = { key: sectionKey, section }
                    break
                }
                if (
                    section.element!.id === pendingScrollId ||
                    (section.headerElement && section.headerElement.id === pendingScrollId)
                ) {
                    scrollTarget = { key: '', section }
                    break
                }
            }
        }
        if (scrollTarget) {
            scrollAnchor = undefined
            resetItemSizeChangeCompensation()
            pendingScrollId = ''
            maintainInitialScrollBottom = false
            targetOffset = -1
        }
    }

    /**
     * 对应 recycle_list.cpp 的 scrollTo(offset, duration)。web 平台无法指定 duration，
     * 与 cpp 内 iOS 的实现一致，只区分有动画和无动画：
     * - 定位 scroll-into-view 目标时与 cpp 直接调用 element scrollTo 相同，不传 behavior，
     *   由 scroll-view 依据开发者 scroll-with-animation 生成的 CSS scroll-behavior 决定
     *   是否平滑滚动
     * - 内部滚动（尺寸补偿、滚动锚定、初始滚动到底部）等价于 cpp 传入 duration 0，
     *   必须显式无动画，否则用户开启 scroll-with-animation 后会跟随 CSS 变成平滑滚动
     */
    function scrollToOffset(offset : number, followScrollBehavior = false) {
        const element = scrollElement.value!
        element.scrollTo(
            followScrollBehavior
                ? { top: offset }
                : { top: offset, behavior: 'instant' },
        )
        realScrollOffset = element.scrollTop
        scrollOffset = realScrollOffset
        fastScrollOffset = 0
        // 浏览器可能把多次 scrollTo 和一次布局限位合并成一个异步 scroll。
        internalScrollTop = followScrollBehavior ? undefined : realScrollOffset
    }

    function updateRenderList() {
        const element = scrollElement.value!
        const sections = linkSection()
        resolveScrollTarget(sections)
        const anchorToBottom = shouldAnchorToBottom()
        if (sectionMap.size && scrollAnchor) {
            scrollAnchor = undefined
            scrollOffset = realScrollOffset
        }
        if (anchorToBottom && size > 0 && store.list.length && scrollAnchor?.edge !== 'bottom') {
            scrollAnchor = { key: store.list[store.list.length - 1].key, edge: 'bottom', viewportOffset: size }
        }
        const anchorItem = scrollAnchor && store.keyItemMap.get(scrollAnchor.key)
        if (scrollAnchor) {
            if (anchorItem) {
                const edge = anchorItem.offset + (scrollAnchor.edge === 'bottom' ? store.realItemSize(anchorItem) : 0)
                const maxTop = Math.max(0, headerSize + store.contentSize - size)
                scrollOffset = Math.max(0, Math.min(maxTop, headerSize + edge - scrollAnchor.viewportOffset))
            } else {
                scrollAnchor = undefined
                scrollOffset = realScrollOffset
            }
        }
        const placeholderSize = sections.length ? 0 : store.contentSize - itemSizeChangedCompensation
        if (placeholderElement.value)
            placeholderElement.value.style.height = `${placeholderSize}px`
        const baseOffset = itemBaseOffset()
        store.updateItemOffset(baseOffset)
        if (scrollTarget) {
            const { key, section } = scrollTarget
            const item = store.keyItemMap.get(key)
            const offset = section
                ? section.offsetTop + (key ? section.getItemOffset(key) : 0)
                : item
                    ? item.offset
                    : -1
            if (offset >= 0 && targetOffset !== offset + headerSize) {
                targetOffset = offset + headerSize
                // 与 cpp setScrollIntoViewKey 一致，定位目标时遵循开发者 scroll-with-animation 设置。
                const before = element.scrollTop
                scrollToOffset(targetOffset, true)
                const reachable = Math.min(targetOffset, Math.max(0, element.scrollHeight - element.clientHeight))
                if (!scrolling && realScrollOffset === before && Math.abs(realScrollOffset - reachable) <= 1) {
                    // 目标已经在当前位置（含末端限位），浏览器不会再发 scrollend。
                    scrollTarget = undefined
                }
            }
        }
        const min = Math.max(
            0,
            scrollOffset -
            headerSize -
            cachedSize +
            itemSizeChangedCompensation +
            0.2,
        )
        const max =
            scrollOffset -
            headerSize +
            size +
            cachedSize +
            itemSizeChangedCompensation -
            0.2
        updateRenderInfo(...store.getRenderRange(min, max))
        for (const section of sections) {
            section.onScrollContextUpdate({
                containerSize: size,
                headerSize,
                renderStartOffset: min + headerSize,
                renderEndOffset: max + headerSize,
            })
        }
        if (anchorItem) commitScrollAnchor(anchorItem.index, baseOffset)
    }

    function commitScrollAnchor(anchorIndex : number, previousBaseOffset : number) {
        if (!scrollAnchor) return
        if (scrollAnchor.edge === 'top' && scrollAnchor.viewportOffset > 0) {
            // header 可见时，原首项前新插入的行可能仍在使用估算高度。
            const [start, length] = renderRange.value
            for (let i = start; i < Math.min(anchorIndex, start + length); i++) {
                if (store.list[i].size < 0) return
            }
        }
        const element = scrollElement.value!
        const measuredMax = Math.max(0, element.scrollHeight - element.clientHeight)
        if (scrollOffset > measuredMax + 1) return
        const target = shouldAnchorToBottom() ? measuredMax : Math.min(scrollOffset, measuredMax)
        const actual = Math.max(0, element.scrollTop)
        if (Math.abs(target - actual) > 0.2) {
            scrollToOffset(target)
        } else {
            // 占位缩小时浏览器可能已完成限位，随后派发的 scroll 属于本次布局。
            if (actual !== realScrollOffset) internalScrollTop = actual
            realScrollOffset = scrollOffset = actual
        }
        scrollAnchor = undefined
        const baseOffset = itemBaseOffset()
        if (baseOffset !== previousBaseOffset) store.updateItemOffset(baseOffset)
    }

    function updateHeaderSize(height : number) {
        const element = scrollElement.value
        if (!element || height === headerSize) return false
        const top = Math.max(0, element.scrollTop)
        // header 变矮可能先把原生位置限到新底部。保留变化前的可见行，
        // 包括原来离底还有一小段、缩小后被限到新底部的情况。
        const clamped = height < headerSize && top < realScrollOffset &&
            Math.abs(top - Math.max(0, element.scrollHeight - element.clientHeight)) <= 1
        captureScrollAnchor(clamped && top > 0 ? realScrollOffset : top)
        headerSize = height
        if (clamped && !scrolling && !scrollTarget) {
            realScrollOffset = scrollOffset = top
            internalScrollTop = top
        }
        return clamped
    }

    function onScroll() {
        const element = scrollElement.value!
        let offset = Math.max(0, element.scrollTop)
        // scroll 可以先于 ResizeObserver 派发，在覆盖旧位置前识别布局限位。
        if (!scrolling && !scrollTarget && offset < realScrollOffset && headerElement.value &&
            Math.abs(offset - Math.max(0, element.scrollHeight - element.clientHeight)) <= 1) {
            if (updateHeaderSize(headerElement.value.getBoundingClientRect().height)) {
                updateRenderList()
                return
            }
        }
        if (internalScrollTop !== undefined && offset === internalScrollTop) {
            internalScrollTop = undefined
            return
        }
        internalScrollTop = undefined
        if (offset < element.scrollHeight - size - 1) maintainInitialScrollBottom = false
        scrollAnchor = undefined
        scrolling = true
        if (offset > 0 && !scrollTarget && !sizeChangeAnchor && itemSizeChangedCompensation === 0) {
            const item = viewportStartItem(offset)
            if (item) sizeChangeAnchor = { key: item.key, offset: item.offset }
        }
        if (offset > 0 && offset + itemSizeChangedCompensation < 0) {
            scrollToOffset(0)
            offset = 0
        }
        if (offset === 0) {
            sizeChangeAnchor = undefined
            itemSizeChangedCompensation = 0
        }
        const timestamp = Date.now()
        const elapsed = timestamp - lastScrollTimestamp
        const delta = offset - lastScrollOffset
        realScrollOffset = offset
        const fast =
            sectionMap.size === 0 &&
            !scrollTarget &&
            lastScrollTimestamp > 0 &&
            elapsed > 0 &&
            Math.abs(delta / elapsed) > 15 &&
            offset > 1 &&
            offset < element.scrollHeight - size - 1
        if (fast) {
            scrollOffset += Math.sign(delta) * Math.min(Math.abs(delta), 120)
            fastScrollOffset = offset - scrollOffset
        } else {
            scrollOffset = offset
            fastScrollOffset = 0
        }
        lastScrollOffset = offset
        lastScrollTimestamp = timestamp
        updateRenderList()
        clearTimeout(scrollEndTimer)
        // scroll-view 尚未要求提供 scrollend，停止滚动后仍需完成补偿和目标定位。
        scrollEndTimer = setTimeout(onScrollEnd, 150)
    }

    function onScrollEnd() {
        clearTimeout(scrollEndTimer)
        if (!scrolling) return
        scrolling = false
        scrollOffset = realScrollOffset
        fastScrollOffset = 0
        lastScrollTimestamp = 0
        const compensation = itemSizeChangedCompensation
        sizeChangeAnchor = undefined
        itemSizeChangedCompensation = 0
        if (compensation !== 0) {
            // 先还原占位高度，再将滚动期间累计的行位移结算到真实 scrollTop。
            const top = Math.max(0, realScrollOffset + compensation)
            updateRenderList()
            scrollToOffset(top)
        }
        scrollTarget = undefined
        updateRenderList()
    }

    const resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
            if (entry.target === scrollElement.value) {
                const height = entry.target.clientHeight
                if (size > 0 && height !== size) {
                    maintainInitialScrollBottom = false
                    if (scrollAnchor?.edge === 'bottom') scrollAnchor = undefined
                    resetItemSizeChangeCompensation()
                }
                size = height
            } else if (entry.target === headerElement.value) {
                updateHeaderSize(getObservedBorderBoxHeight(entry))
            }
        }
        if (!destroyed && scrollElement.value) updateRenderList()
    })
    const sectionObserver = new MutationObserver(queueLayout)
    onMounted(() => {
        const element = scrollElement.value!
        size = element.clientHeight
        realScrollOffset = scrollOffset = element.scrollTop
        headerSize = headerElement.value!.getBoundingClientRect().height
        resizeObserver.observe(element)
        resizeObserver.observe(headerElement.value!)
        sectionObserver.observe(bodyElement.value!, { childList: true })
        queueLayout()
    })
    watch(
        () => props.scrollIntoView,
        id => {
            pendingScrollId = id
            scrollTarget = undefined
            queueLayout()
        },
    )
    watch(() => props.scrollAnchoring, enabled => {
        if (!enabled && scrollAnchor?.edge === 'top') {
            scrollAnchor = undefined
            scrollOffset = realScrollOffset
            queueLayout()
        }
    })
    watch(() => props.initialScrollBottom, enabled => {
        if (!enabled && scrollAnchor?.edge === 'bottom') {
            scrollAnchor = undefined
            scrollOffset = realScrollOffset
        }
        queueLayout()
    })
    onBeforeUnmount(() => {
        destroyed = true
        clearTimeout(scrollEndTimer)
        resizeObserver.disconnect()
        sectionObserver.disconnect()
        store.itemInstanceMap.clear()
        sectionMap.clear()
    })
    defineExpose({ renderRange, updateList, updateListIds, updateRenderInfo })
</script>

<style>
</style>
<!-- #endif -->
