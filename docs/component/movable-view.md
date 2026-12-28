<!-- ## movable-view -->

## movable-view

[issues](<https://issues.dcloud.net.cn/?mid=component.view-container.movable.movable-view>)


可移动的视图容器，在页面中可以拖拽滑动


### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.41 | 5.41 | 5.41 |
| VDOM |  |  |  | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |


movable-view是一个同时包含拖动、缩放范围控制等较多功能的组件。

如果只需一个简单的拖动，其实可以在需要拖动的组件上监听touchmove，touchmove中使用UniElement.style?.setProperty('transform', 'translate(' + x + 'px,' + y + 'px)')。该写法跨平台且高性能。

在hello uni-app x里有示例，可以自由的监听view的拖动并移动其位置。[详见](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/pages/component/general-event/touch-event.uvue)

### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| direction | string | "none" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | movable-view的移动方向，属性值有all、vertical、horizontal、none |
| inertia | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 开启后，用手指或鼠标在区域内快速拖动并立即松开，视图会沿松手时的方向继续滑动。松手速度越快、摩擦系数（friction）越小，滑得越远，直到停下或碰到边界。 |
| out-of-bounds | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 开启后，可以把视图拖过边界，松手后回到可移动范围。保持动画（animation）开启，调节阻尼系数（damping）可以对比回弹速度。 |
| x | string \| number | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义 x 轴方向的偏移，如果 x 的值不在可移动范围内，会自动移动到可移动范围；改变 x 的值会触发动画。 |
| y | string \| number | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义 y 轴方向的偏移，如果 y 的值不在可移动范围内，会自动移动到可移动范围；改变 y 的值会触发动画。 |
| damping | number | 20 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 阻尼系数。开启允许越界（out-of-bounds）和动画（animation），把视图拖过边界再松手，对比阻尼为 5 和 60 时的回弹速度。值越大，回弹越快，也会加快 x 或 y 属性变化引起的动画。 |
| friction | number | 2 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 摩擦系数，仅在开启惯性（inertia）时影响松手后的滑行。分别设为 1 和 10，从同一位置沿同一方向快速短拖后松手，给视图留出滑行空间。松手速度相近时，值越大，滑行越短、停止越快。非正数按默认值 2 处理。 |
| disabled | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 是否禁用。 |
| scale | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 是否支持双指缩放，默认缩放手势生效区域是在 movable-view 内。 |
| scale-min | number | 0.1 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义缩放倍数最小值，默认为 0.1。 |
| scale-max | number | 10 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义缩放倍数最大值，默认为 10。 |
| scale-value | number | 1 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义缩放倍数，取值范围为 0.1 - 10。 |
| animation | boolean | true | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 是否使用动画，默认为 true。 |
| htouchmove | eventhandle |   | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | *(eventhandle)*<br/>初次手指触摸后移动为横向的移动时触发，如果catch此事件，则意味着touchmove事件也被catch |
| vtouchmove | eventhandle |   | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | *(eventhandle)*<br/>初次手指触摸后移动为纵向的移动时触发，如果catch此事件，则意味着touchmove事件也被catch |
| @change | (event: [UniEvent](/component/common.md#unievent)) => void |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 拖动过程中触发的事件，event.detail = {x: x, y: y, source: source}。其中source表示产生移动的原因，值可为touch（拖动）、touch-out-of-bounds（超出移动范围）、out-of-bounds（超出移动范围后的回弹）、friction（惯性）和空字符串（setData）。 |
| @scale | (event: [UniEvent](/component/common.md#unievent)) => void |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 缩放过程中触发的事件，event.detail = {x: x, y: y, scale: scale}。 |

#### direction 的属性描述

| 合法值 |
| :- |
| all |
| vertical |
| horizontal |
| none |







### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/movable-view/movable-view.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/movable-view/movable-view.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/movable-view/movable-view

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/movable-view/movable-view

>示例
```vue
<script setup lang="ts">
	import movableViewSyntax from './movable-view-syntax.json'
	import movableAreaSyntax from './movable-area-syntax.json'
	import { createTemplateDefaults, filterSyntaxAttributes } from '@/components/component-template/types'
	import type { TemplateChange, TemplateControl, TemplateModel } from '@/components/component-template/types'

	const viewSyntax = filterSyntaxAttributes(movableViewSyntax)
	const areaSyntax = filterSyntaxAttributes(movableAreaSyntax)
	const propertyKeys: { [name: string]: string } = {
		direction: 'direction', inertia: 'inertia', 'out-of-bounds': 'outOfBounds',
		x: 'x', y: 'y', damping: 'damping', friction: 'friction', disabled: 'disabled',
		scale: 'scaleEnabled', 'scale-min': 'scaleMin', 'scale-max': 'scaleMax',
		'scale-value': 'scaleValue', animation: 'animation'
	}
	const viewControls: { [name: string]: TemplateControl } = {
		x: { min: -280, max: 280, step: 1, live: true },
		y: { min: -240, max: 240, step: 1, live: true },
		damping: { min: 1, max: 80, step: 1 },
		friction: { min: 1, max: 10, step: 1 },
		'scale-min': { min: 0.1, max: 3, step: 0.1, live: true },
		'scale-max': { min: 0.1, max: 10, step: 0.1, live: true },
		'scale-value': { min: 0.1, max: 10, step: 0.1, live: true }
	}

	const initialData = {
		x: 0, y: 0, scaleValue: 1, direction: 'all', disabled: false,
		inertia: false, outOfBounds: false, animation: true, damping: 20, friction: 2,
		scaleEnabled: true, scaleArea: false, scaleMin: 0.5, scaleMax: 3,
		areaWidth: 280, areaHeight: 200, viewWidth: 64, viewHeight: 64,
		visible: true, changeX: 0, changeY: 0, changeSource: '', changeCount: 0,
		actualScale: 1, scaleCount: 0
	}
	const data = reactive({ ...initialData })

	for (const attribute of viewSyntax.attributes ?? []) {
		const resetValue = attribute.name == 'direction' ? initialData.direction
			: attribute.name == 'scale' ? initialData.scaleEnabled : null
		if (resetValue == null) continue
		const description = typeof attribute.description == 'string' ? attribute.description : attribute.description?.value ?? ''
		attribute.description = `${description}\n组件默认值为 ${attribute.defaultValue}，本示例点击「重置属性」后恢复为 ${resetValue}。`
	}

	// 直接从现有 data 映射，属性面板、预览和自动化共用一份状态。
	const viewModel = computed((): TemplateModel => {
		const model: TemplateModel = {}
		for (const name of Object.keys(propertyKeys)) model[name] = (data as TemplateModel)[propertyKeys[name]]
		return model
	})
	const areaModel = computed((): TemplateModel => ({ 'scale-area': data.scaleArea }))

	function updateViewProperty(change: TemplateChange) {
		const key = propertyKeys[change.name]
		if (key != null) (data as TemplateModel)[key] = change.value
	}

	function updateAreaProperty(change: TemplateChange) {
		if (change.name == 'scale-area') data.scaleArea = change.value == true
	}

	function resetProperties() {
		const defaults = createTemplateDefaults(viewSyntax)
		// 保留示例的拖动和缩放能力，重置后仍可直接体验。
		defaults.direction = initialData.direction
		defaults.scale = initialData.scaleEnabled
		for (const name of Object.keys(defaults)) updateViewProperty({ name, value: defaults[name] } as TemplateChange)
		data.scaleArea = false
		data.areaWidth = 280
		data.areaHeight = 200
		data.viewWidth = 64
		data.viewHeight = 64
		remountPreview()
	}

	function restorePreview() {
		Object.assign(data, initialData)
		remountPreview()
	}

	function remountPreview() {
		// 拖动后的实际位置可能与 x/y 属性相同，重建以同时恢复内部位置和缩放状态。
		data.visible = false
		nextTick(() => {
			data.visible = true
			data.changeX = 0
			data.changeY = 0
			data.actualScale = 1
			data.changeCount = 0
			data.scaleCount = 0
			data.changeSource = ''
		})
	}

	function onChange(event: UniMovableChangeEvent) {
		data.changeX = event.detail.x
		data.changeY = event.detail.y
		data.changeSource = event.detail.source
		data.changeCount++
	}

	function onScale(event: UniMovableScaleEvent) {
		data.actualScale = event.detail.scale
		data.scaleCount++
	}

	function move() {
		data.x = data.x == 0 ? 100 : 0
		data.y = data.y == 0 ? 80 : 0
	}

	function reset() {
		data.x = data.changeX
		data.y = data.changeY
		data.scaleValue = data.actualScale
		nextTick(() => { data.x = 0; data.y = 0; data.scaleValue = 1 })
	}

	function getElementRect(id: string): DOMRect | null {
		return uni.getElementById(id)?.getBoundingClientRect() ?? null
	}

	function getPageBody() {
		return getCurrentPages().at(-1)?.pageBody
	}

	// #ifdef WEB
	function pressXSliderKey(key: string) {
		const thumb = document.querySelector<HTMLElement>('#movable-view-x [role="slider"]')
		if (thumb == null) throw new Error('未找到 X 滑块')
		thumb.focus({ preventScroll: true })
		thumb.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
		thumb.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }))
	}
	// #endif

	defineExpose({
		data, move, reset, getElementRect, getPageBody, updateViewProperty, updateAreaProperty, resetProperties, restorePreview,
		// #ifdef WEB
		pressXSliderKey,
		// #endif
	})
</script>

<template>
	<view class="page">
		<view class="workspace">
			<view class="preview-pane">
				<view class="preview-heading">
					<text class="section-title">预览</text>
					<text class="preview-direction">{{ data.direction }}</text>
				</view>
				<view class="stage-shell">
					<movable-area id="area" :scale-area="data.scaleArea" class="area"
						:style="{ width: data.areaWidth + 'px', height: data.areaHeight + 'px' }">
						<movable-view v-if="data.visible" id="movable" class="block"
							:style="{ width: data.viewWidth + 'px', height: data.viewHeight + 'px' }"
							:x="data.x" :y="data.y" :direction="data.direction" :disabled="data.disabled"
							:inertia="data.inertia" :out-of-bounds="data.outOfBounds" :animation="data.animation"
							:damping="data.damping" :friction="data.friction" :scale="data.scaleEnabled"
							:scale-min="data.scaleMin" :scale-max="data.scaleMax" :scale-value="data.scaleValue"
							@change="onChange" @scale="onScale">
							<text class="block-text">拖动</text>
						</movable-view>
					</movable-area>
				</view>
				<view id="position" class="metrics">
					<view class="metric"><text class="metric-label">X</text><text class="metric-value">{{ data.changeX.toFixed(1) }}</text></view>
					<view class="metric"><text class="metric-label">Y</text><text class="metric-value">{{ data.changeY.toFixed(1) }}</text></view>
					<view class="metric"><text class="metric-label">缩放</text><text id="scale-value" class="metric-value">{{ data.actualScale.toFixed(2) }}</text></view>
				</view>
				<view class="preview-actions">
					<button id="move" class="action-button" size="mini" @click="move">切换位置</button>
					<button id="reset" class="action-button" size="mini" @click="reset">复位</button>
					<button id="scale" class="action-button" size="mini" @click="data.scaleValue = data.scaleValue == 1 ? 2 : 1">切换缩放</button>
				</view>
				<view class="event-status">
					<text class="metric-label">最近事件</text>
					<text id="source" class="event-source">{{ data.changeCount == 0 ? '尚未触发' : (data.changeSource == '' ? '属性更新' : data.changeSource) }}</text>
				</view>
			</view>
			<scroll-view id="movable-controls" class="controls-pane">
				<view class="controls-content">
					<component-template id="movable-view-template" title="movable-view 属性" :syntax="viewSyntax"
						:model-value="viewModel" :controls="viewControls" control-prefix="movable-view" @change="updateViewProperty">
						<template #actions>
							<button id="movable-reset-properties" class="reset-properties" size="mini" @click="resetProperties">重置属性</button>
						</template>
					</component-template>
					<component-template id="movable-area-template" title="movable-area 属性" :syntax="areaSyntax"
						:model-value="areaModel" control-prefix="movable-area" @change="updateAreaProperty">
						<template #properties>
							<view class="dimensions">
								<text class="section-title">区域与视图尺寸</text>
								<form-item type="slider" label="区域宽度" control-id="area-width" v-model="data.areaWidth"
									:min="120" :max="280" live/>
								<form-item type="slider" label="区域高度" control-id="area-height" v-model="data.areaHeight"
									:min="80" :max="240" live/>
								<form-item type="slider" label="视图宽度" control-id="view-width" v-model="data.viewWidth"
									:min="32" :max="360" live/>
								<form-item type="slider" label="视图高度" control-id="view-height" v-model="data.viewHeight"
									:min="32" :max="260" live/>
							</view>
						</template>
					</component-template>
					<view class="multi-example">
						<text class="section-title">多实例与区域缩放</text>
						<movable-area id="multi-area" class="multi-area" scale-area>
							<movable-view id="multi-first" class="block" direction="all" scale :animation="false"><text class="block-text">A</text></movable-view>
							<movable-view id="multi-second" class="block second" :x="140" :y="70" direction="all" scale :animation="false"><text class="block-text">B</text></movable-view>
						</movable-area>
					</view>
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<style>
	page { background-color: var(--uni-page-bg-grouped); }
	.page { flex: 1; height: 100%; }
	.workspace { flex: 1; min-height: 0; }
	.preview-pane { padding: 12px 16px; background-color: var(--list-background-color); border-bottom: 1px solid var(--border-color); }
	.preview-heading { flex-direction: row; justify-content: space-between; align-items: center; }
	.section-title { font-size: 14px; font-weight: bold; color: var(--text-color); }
	.preview-direction { color: var(--text-color); font-size: 12px; }
	.stage-shell { padding: 16px 0; align-items: center; overflow: hidden; }
	.area { background-color: var(--background-color); border-radius: 5px; }
	.multi-area { width: 280px; height: 200px; background-color: var(--active-background-color); overflow: hidden; margin-top: 16px; border-radius: 5px; }
	.block { display: flex; flex-direction: column; width: 64px; height: 64px; background-color: #007aff; align-items: center; justify-content: center; border-radius: 5px; }
	.second { background-color: #168546; }
	.block-text { color: #ffffff; font-size: 14px; }
	.metrics { flex-direction: row; padding: 8px 0; border-top: 1px solid var(--border-color); }
	.metric { flex: 1; align-items: center; }
	.metric-label { color: var(--text-color); font-size: 12px; }
	.metric-value { color: var(--text-color); font-size: 18px; margin-top: 3px; }
	.preview-actions { flex-direction: row; margin-top: 6px; }
	.action-button { flex: 1; margin: 0 4px; font-size: 13px; }
	.event-status { flex-direction: row; justify-content: space-between; align-items: center; margin-top: 12px; }
	.event-source { color: var(--text-color); font-size: 12px; }
	.controls-pane { flex: 1; min-height: 0; }
	.controls-content { padding: 12px 16px 24px; }
	.reset-properties { margin: 4px 0; align-self: flex-start; }
	.dimensions { padding: 14px; background-color: var(--list-background-color); margin-top: 8px; margin-bottom: 16px; border-radius: 5px; }
	.multi-example { padding-top: 12px; align-items: center; }
	/* #ifdef WEB */
	@media (min-width: 900px) {
		.workspace { flex-direction: row; }
		.preview-pane { width: 40%; max-width: 480px; padding: 24px; border-bottom-width: 0; border-right: 1px solid var(--border-color); }
		.stage-shell { padding: 40px 0; }
		.controls-content { max-width: 760px; padding: 16px 24px 32px; }
	}
	/* #endif */
</style>

```

:::

### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/movable-view.html)

