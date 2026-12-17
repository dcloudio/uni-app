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
.custom-class:hover {
	background-color: oklch(from green calc(l + 0.05) c h);
}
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
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| plus-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-fab-button&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-fab-button&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 加号图标的自定义样式类，用于调整加号颜色、尺寸等样式 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/fab-button/fab-button.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/fab-button/fab-button.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/fab-button/fab-button

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/fab-button/fab-button

>示例
```vue
<template>
	<view class="uni-theme-root" style="flex: 1;position: relative;padding: 15px 15px 0 15px;">
		<text class="label first-label">标准uni-fab-button</text>
		<uni-fab-button></uni-fab-button>
		<text class="label">自定义fab样式</text>
		<uni-fab-button class="custom-class"></uni-fab-button>
		<text class="label">自定义plus样式</text>
		<uni-fab-button plus-class="custom-plus-class"></uni-fab-button>
		<text class="label">自定义fab和plus样式，变成一个16px的纯+</text>
		<uni-fab-button class="transparent" plus-class="black-plus"></uni-fab-button>
		<text class="label">可移动uni-fab-button</text>
		<view class="move-fab-placeholder">
			<view id="move-fab" class="move-fab" @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="updateMoveData" @touchcancel="updateMoveData">
				<uni-fab-button></uni-fab-button>
			</view>
		</view>
		<view
			class="right-bottom"
			:class="rightBottomFabPressed ? 'fab-pressed' : ''"
			@touchstart="rightBottomFabPressed = true"
			@touchend="rightBottomFabPressed = false"
			@touchcancel="rightBottomFabPressed = false">
			<uni-fab-button @click="handleClick"></uni-fab-button>
		</view>
	</view>
</template>

<script setup lang="ts">
	type Data = {
		dx : number
		dy : number
		left : number
		top : number
	}

	const data = reactive<Data>({
		dx: 0,
		dy: 0,
		left: 15,
		top: 47
	})
	let sx = 0
	let sy = 0
	let mx = 0
	let my = 0
	let baseLeft = 15
	let baseTop = 47
	const rightBottomFabPressed = ref(false)

	function handleClick() {
		uni.showToast({
			title: '点击了右下角的fab',
			icon: 'none'
		})
	}

	function updateMoveData() {
		data.left = baseLeft + mx
		data.top = baseTop + my
		data.dx = mx
		data.dy = my
	}

	function updateMovePos(element : UniElement) {
		element.style.setProperty('position', 'fixed')
		element.style.setProperty('left', baseLeft + 'px')
		element.style.setProperty('top', baseTop + 'px')
		element.style.setProperty('transform', 'translate(' + mx + 'px,' + my + 'px)')
	}

	function onTouchStart(e : UniTouchEvent) {
		sx = e.touches[0].clientX
		sy = e.touches[0].clientY
		updateMovePos(e.currentTarget as UniElement)
	}

	function onTouchMove(e : UniTouchEvent) {
		mx = e.touches[0].clientX - sx + mx
		my = e.touches[0].clientY - sy + my
		sx = e.touches[0].clientX
		sy = e.touches[0].clientY
		updateMovePos(e.currentTarget as UniElement)
	}

	onReady(() => {
		uni.createSelectorQuery()
			.select('.move-fab-placeholder')
			.boundingClientRect((rect) => {
				if (rect != null) {
					const nodeInfo = rect as NodeInfo
					baseLeft = nodeInfo.left != null ? nodeInfo.left : baseLeft
					baseTop = nodeInfo.top != null ? nodeInfo.top : baseTop
					data.left = baseLeft
					data.top = baseTop
				}
			})
			.exec()
	})

	defineExpose({
		data
	})
</script>

<style>
	.label {
		color: var(--text-color, #333333);
		margin-top: 24px;
		margin-bottom: 12px;
	}
	.first-label {
		margin-top: 0;
	}
	.custom-class{
		background-color: green;
		width: 20px;
		height: 20px;
	}
	.custom-plus-class {
		background-color: brown;
		width: 80%;
		height: 5px;
		border-radius: 0px;
	}
	.transparent {
		width: 16px;
		height: 16px;
		background-color: transparent;
		box-shadow: none;
	}
	.black-plus {
		background-color: black;
		width: 100%;
		height: 2px;
		border-radius: 0px;
	}
	.move-fab-placeholder {
		width: 56px;
		height: 56px;
	}
	.move-fab {
		width: 56px;
		height: 56px;
		align-items: center;
		justify-content: center;
	}
	.right-bottom {
		position: absolute;
		right: 38px;
		bottom: 38px;
		width: 56px;
		height: 56px;
		align-items: center;
		justify-content: center;
		opacity: 1;
		transform: scale(1);
		transform-origin: center center;
		transition-property: transform, opacity;
		transition-duration: 140ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0.2, 1);
	}
	.fab-pressed {
		opacity: 0.9;
		transform: scale(0.95);
	}
</style>

```

:::


