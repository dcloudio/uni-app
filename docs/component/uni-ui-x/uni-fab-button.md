---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-fab-button
---

## uni-fab-button

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-fab-button>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-fab-button/components/uni-fab-button>)


悬浮加号按钮组件

> 本 Component 是 uni ext component，需下载插件：[uni-fab-button](https://ext.dcloud.net.cn/plugin?id=27846)


# uni-fab-button 悬浮加号按钮

本组件常用于页面中右下角悬浮的、里面有一个`+`号的圆形按钮。

## 用途和场景

- 页面右下角悬浮的“新增/创建”入口
- 需要醒目圆形按钮的操作入口

## 使用方式

组件负责：

- 绘制圆形按钮背景、阴影和居中的`+`号，内置样式margin:6px来避免周围空间折叠、裁剪阴影。内部通过hover-class设置按下效果。

使用者负责：

- 用 `class` 或 `style` 调整圆形按钮本身的样式、尺寸和位置。组件默认不包括position，使用者需要绝对定位时需自行设置样式。
- 旧版本提供了 `plus-class` 调整`+`号的样式。从HBuilder 5.36起，组件2.0版本起，不再使用2层结构，而是用单层的Text组件，使用内置字体图标绘制`+`号。直接修改根的Class即可，不需要再设计External Class。
- 自行监听 `click` 事件处理点击逻辑。如需拖动自行监听touchmove进行拖动。（示例页面有相关示例）

组件根 text 默认是一个圆形，蓝色背景（`#007AFF`），并带有阴影。

## 基本用法

```vue
<uni-fab-button @click="onAdd" />
```

自定义圆形按钮与加号样式：

```vue
<uni-fab-button class="custom-class"></uni-fab-button>

<style>
.custom-class {
	background-color: green;
	width: 32px;
	height: 32px;
	font-size: 16px;
	line-height: 32px;
}
/* #ifdef WEB */
@media (hover: hover) and (pointer: fine) {
	.custom-class:hover {
		background-color: oklch(from green calc(l + 0.05) c h);
	}
}
/* #endif */
</style>
```

## 注意事项

- 鸿蒙平台按下 fab-button 不缩放的问题，需升级到 HBuilderX 5.09+ 解决。
- 2.0之前的版本，未内置margin，需要开发者显示设置确保父容器预留空间，避免阴影被裁剪。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-fab-button&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-fab-button&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.07 | 5.31 | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 |
| :- | :- |
| @click | Event |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/fab-button/fab-button.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/fab-button/fab-button.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/fab-button/fab-button

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/fab-button/fab-button

>示例
```vue
<template>
	<text class="uni-h4">标准uni-fab-button</text>
	<uni-fab-button></uni-fab-button>
	<text class="uni-h4">自定义fab样式</text>
	<uni-fab-button class="custom-class"></uni-fab-button>
	<!-- <text class="uni-h4">自定义plus样式</text>
	<uni-fab-button plus-class="custom-plus-class"></uni-fab-button>
	<text class="uni-h4">自定义fab和plus样式，变成一个16px的纯+</text>
	<uni-fab-button class="transparent" plus-class="black-plus"></uni-fab-button> -->
	<text class="uni-h4">右下角uni-fab-button是否可移动</text>
	<view class="uni-row">
		<switch :checked="data.moveable" @change="changeMoveable"></switch>
	</view>
	<text style="padding-top: 400px;">占位以触发页面滚动</text>
	<view
		id="move-fab"
		class="move-fab"
		<!-- #ifdef WEB -->
		@pointerdown="onPointerDown"
		<!-- #endif -->
		<!-- #ifndef WEB -->
		@touchstart="onTouchStart"
		@touchmove="onTouchMove"
		@touchend="onTouchEnd"
		@touchcancel="onTouchEnd"
		<!-- #endif -->
	>
		<!-- Transform位置的时候容易和组件内置的hover-class中Transform缩放产生冲突，所以外面挂了一层父容器专门处理位移 -->
		<uni-fab-button id="floating-button" @click="handleClick"></uni-fab-button>
	</view>
</template>

<script setup lang="ts">
	const data = reactive({ moveable: false, clickCount: 0 })
	let changeMoveable = () => {
		data.moveable = !data.moveable
	}
	let dragging = false
	let dragElement : UniElement | null = null
	let startX = 0
	let startY = 0
	let moveX = 0
	let moveY = 0

	function beginDrag(element : UniElement, clientX : number, clientY : number) {
		dragElement = element
		startX = clientX
		startY = clientY
		dragging = true
	}

	function moveFabBy(delta : { x : number, y : number }) {
		if (!data.moveable) return
		const element = dragElement ?? uni.getElementById('move-fab')
		if (element == null) return
		moveX += delta.x
		moveY += delta.y
		element.style.setProperty('transform', 'translate(' + moveX + 'px, ' + moveY + 'px)')
	}

	function moveTo(clientX : number, clientY : number) {
		moveFabBy({ x: clientX - startX, y: clientY - startY })
		startX = clientX
		startY = clientY
	}

	function endDrag() {
		dragging = false
		dragElement = null
	}

	// #ifdef WEB
	function onPointerDown(event : PointerEvent) {
		if (data.moveable != true) {
			return
		}
		if (event.isPrimary != true || event.button != 0) {
			return
		}
		event.preventDefault()
		event.stopPropagation()
		beginDrag(event.currentTarget as UniElement, event.clientX, event.clientY)
		document.addEventListener('pointermove', onPointerMove)
		document.addEventListener('pointerup', onPointerUp)
		document.addEventListener('pointercancel', onPointerUp)
	}

	function onPointerMove(event : PointerEvent) {
		if (dragging != true || !event.isPrimary || event.buttons != 1) {
			return
		}
		const container = dragElement as HTMLElement
		if (!container.hasPointerCapture(event.pointerId)) {
			if (Math.hypot(event.clientX - startX, event.clientY - startY) < 5) {
				return
			}
			// 拖动后让外层接收松手事件，避免触发按钮点击。
			container.setPointerCapture(event.pointerId)
		}
		event.preventDefault()
		moveTo(event.clientX, event.clientY)
	}

	function onPointerUp(_event : PointerEvent) {
		if (data.moveable != true) {
			return
		}
		document.removeEventListener('pointermove', onPointerMove)
		document.removeEventListener('pointerup', onPointerUp)
		document.removeEventListener('pointercancel', onPointerUp)
		endDrag()
	}
	// #endif

	// #ifndef WEB
	function onTouchStart(event : UniTouchEvent) {
		if (data.moveable != true) {
			return
		}
		const touch = event.touches[0]
		beginDrag(event.currentTarget as UniElement, touch.clientX, touch.clientY)
	}

	function onTouchMove(event : UniTouchEvent) {
		if (dragging != true) {
			return
		}
		event.preventDefault()
		const touch = event.touches[0]
		moveTo(touch.clientX, touch.clientY)
	}

	function onTouchEnd(_event : UniTouchEvent) {
		if (data.moveable != true) {
			return
		}
		endDrag()
	}
	// #endif

	function handleClick() {
		data.clickCount++
		uni.showToast({
			title: '点击了右下角的fab',
			icon: 'none'
		})
	}
	defineExpose({ data, changeMoveable, moveFabBy })
</script>

<style>
	@import '../../../common/uni-ui-common.css';
	.custom-class {
		background-color: green;
		width: 32px;
		height: 32px;
		font-size: 16px;
		line-height: 32px;
	}
	/* #ifdef WEB */
	.custom-class:hover {
		background-color: oklch(from green calc(l + 0.05) c h);
	}
	/* #endif */

	/* 可拖动按钮：始终悬浮，不占文档流；拖动只在此基础上叠加 transform 位移 */
	.move-fab {
		position: fixed;
		overflow: visible;
		right: 32px;
		bottom: 48px;
		align-items: center;
		justify-content: center;
		/* 浮在页面其它内容之上，避免被后绘制的兄弟节点挡住导致再次按不到 */
		z-index: 10;
		/* #ifdef WEB */
		touch-action: none;
		cursor: grab;
		user-select: none;
		/* #endif */
	}

</style>

```

:::


