---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-backarrow-circle
---

## uni-backarrow-circle

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-backarrow-circle>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-backarrow-circle/components/uni-backarrow-circle>)


带圆形背景的返回箭头组件，使用内置字体图标；默认只触发 click，开启 autoBack 后自动返回上一页。

> 本 Component 是 uni ext component，需下载插件：[uni-backarrow-circle](https://ext.dcloud.net.cn/plugin?id=30536)


## uni-backarrow-circle 圆形返回按钮

带圆形背景的返回箭头组件。

很多界面顶部是沉浸式通顶，比如视频、地图，没有通栏的顶部导航栏，只需要一个独立的返回按钮。

同时这个按钮需要自带有透明度的背景，以防止和界面背景元素重叠造成不可见。

箭头使用内置字体图标，无需额外字体或图片资源。iPhone Duo 默认使用 48px × 48px 的圆形液态玻璃按钮，支持系统按压反馈。常规样式的圆形背景为 28px × 28px，默认点击区域为 44px × 44px，Web 鼠标环境下点击区域为 28px × 28px。常规样式按下时降低不透明度，Web 端提供悬浮阴影效果。

App 端使用一个 `flatten` 子 `text` 显示内置字体箭头。Web 和小程序端通过根节点的 `::after` 伪元素绘制箭头。

### 基本用法

将模块放入项目的 `uni_modules` 目录后，通过 easycom 使用：

```vue
<template>
  <uni-backarrow-circle @click="onBackClick" />
</template>

<script setup lang="ts">
  const onBackClick = () => {
    // 默认只触发 click，由调用方处理返回。
    uni.navigateBack({})
  }
</script>
```


#### auto-back

默认只触发 `click`，由调用方处理导航、关闭弹层或二次确认。需要组件自动返回上一页时，显式开启：

```vue
<uni-backarrow-circle auto-back />
```

开启自动返回后，组件先触发 `click`，随后调用 `uni.navigateBack({})`。需要离开确认时，可在确认后自行调用路由 API。Web 上，按钮获得焦点后可用 Enter 或 Space 触发同样的操作。

#### ios-glass

iPhone Duo 省略 `ios-glass` 时默认启用玻璃背景及按下反馈。需要使用常规样式时，传入 `:ios-glass="false"`。其他 iOS 设备可显式开启玻璃样式。

```vue
<uni-backarrow-circle ios-glass auto-back />
```

#### placement

`placement` 默认是 `auto`。在 iPhone Duo 的沉浸式页面中，组件固定在窗口上。状态栏横排时，返回按钮放在左上角，通常距左 20px。状态栏竖排时，返回按钮移到系统栏同侧，按 `iosOcclusion.alignedWidth` 居中，并避开系统保留区。页面允许系统栏切换到侧边时，在 `pages.json` 的页面 `style` 中配置 `"iosVerticalBarBehavior": "automatic"`。

把按钮放在自定义导航栏插槽、正文或其他已负责定位的容器时，传入 `placement="inline"`，由父容器安排位置。`uni-nav-bar` 的默认返回按钮已经采用这种方式。`ios-glass` 控制玻璃样式，`placement` 控制位置。其他设备沿用原有的容器布局。

### 自定义样式

通过 `class` 或 `style` 设置圆形区域的背景和位置。通过 `arrow-class` 指定外部样式类，使用 `color` 设置箭头颜色。

```vue
<template>
  <uni-backarrow-circle class="custom-back" arrow-class="custom-arrow" placement="inline" :ios-glass="false" auto-back />
</template>

<style>
.custom-back {
  background-color: #e5e5e5;
}

.custom-arrow {
  color: #333333;
}

@media (prefers-color-scheme: dark) {
  .custom-back {
    background-color: #333333;
  }

  .custom-arrow {
    color: #ffffff;
  }
}
</style>
```

自定义背景和箭头颜色后，请检查明暗模式下箭头与背景的对比度。

容器布局沿用原有安全区边距，左侧额外保留 12px。若外层已处理安全区，可覆盖组件对应的 margin。

### 暗黑模式

Duo 默认玻璃样式在亮色模式下使用黑色箭头，在暗黑模式下使用白色箭头。常规样式使用白色箭头，圆形背景在暗黑模式下自动加深。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-backarrow-circle&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-backarrow-circle&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.33 | 5.33 | 5.33 | 5.33 | 5.33 | 5.33 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| auto-back | boolean | false | Web: 5.33; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-backarrow-circle&sector=miniprogram>): 5.33; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-backarrow-circle&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.33<br/>Vapor: Android: 5.33; iOS: 5.33; HarmonyOS: 5.33<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 点击后是否自动调用 uni.navigateBack({}) 返回上一页 |
| ios-glass | boolean |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-backarrow-circle&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-backarrow-circle&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: x; iOS: 5.33; HarmonyOS: x<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 仅 iOS 使用 glass-effect-view 液态玻璃背景和按下反馈。省略时，iPhone Duo 默认启用 |
| placement | "auto" \| "inline" |   |   | iPhone Duo 上 auto 跟随系统栏定位，inline 由父容器布局 |
| arrow-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.33; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-backarrow-circle&sector=miniprogram>): 5.33; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-backarrow-circle&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.33<br/>Vapor: Android: 5.33; iOS: 5.33; HarmonyOS: 5.33<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 箭头颜色的外部样式类，通过 color 自定义。Duo 玻璃样式的箭头随系统外观切换颜色，其余样式使用白色 |
| @click | Function |   |   | 点击时触发，无参数；当 autoBack 为 true 时随后返回上一页 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/backarrow-circle/backarrow-circle.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/backarrow-circle/backarrow-circle.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/backarrow-circle/backarrow-circle

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/backarrow-circle/backarrow-circle

>示例
```vue
<template>
	<!-- 悬浮导航：返回按钮常驻，页面滚动后显示标题与背景。 -->
		<view class="navigation-bar" :class="{ 'navigation-bar--scrolled': scrolled }" :style="duoNavigation?.barStyle">
			<!-- 支付宝小程序导航栏左上角返回按钮始终存在，无法隐藏，会导致重叠，保留原生返回按钮，仅由页面绘制标题。 -->
			<!-- #ifndef MP-ALIPAY -->
			<uni-backarrow-circle id="default-back" class="navigation-back"
				:class="{ 'navigation-back-scrolled': scrolled }"
				:ios-glass="isDuo ? undefined : true"
				:arrow-class="scrolled ? 'navigation-arrow-scrolled' : ''" auto-back @click="onBackClick" />
			<!-- #endif -->
			<text class="navigation-title" :class="{ 'navigation-title--show': scrolled }"
				:style="duoNavigation?.titleStyle ?? { marginRight: titleRightSpace + 'px' }">uni-backarrow-circle</text>
		</view>

		<!-- 沉浸式顶部：背景延伸到状态栏下方，内容可滚动并从顶部穿过。 -->
		<view class="hero" :style="duoNavigation?.heroStyle">
			<text class="hero-title">uni-backarrow-circle</text>
			<text class="uni-info hero-subtitle">顶部沉浸式圆形返回按钮</text>
		</view>

		<view class="demo-content" :style="duoNavigation?.contentStyle">
			<text class="uni-info">iPhone Duo 默认显示液态玻璃返回按钮，按钮位置随系统状态栏切换。滚动页面可查看悬浮效果。</text>
			<text class="uni-h4">自定义样式</text>
			<view class="examples">
				<uni-backarrow-circle id="custom-blue" class="blue-arrow" placement="inline" :ios-glass="false" @click="onCustomClick" />
				<uni-backarrow-circle id="custom-large" class="large-arrow" placement="inline" :ios-glass="false" @click="onCustomClick" />
				<uni-backarrow-circle id="custom-dark" class="dark-arrow" placement="inline" :ios-glass="false" @click="onCustomClick" />
			</view>
			<text class="uni-h4">事件</text>
			<button id="event-button" type="primary" @click="onCustomClick">点击返回箭头或按钮</button>
			<text class="uni-log event-result">{{ eventMessage }}</text>
		</view>

		<!-- 用于演示长页面滚动：内容延伸后返回按钮与标题保持悬浮。 -->
		<view class="scene" :style="duoNavigation?.contentStyle">
			<text class="uni-h4">沉浸式顶部</text>
			<text class="uni-info">常用于详情页、图片页等需要内容延伸到状态栏的场景，滚动后返回按钮与标题保持悬浮。</text>
		</view>
</template>

<script setup lang="ts">
	// #ifdef APP-IOS
	import { resolveDuoBackPosition } from '@/uni_modules/uni-backarrow-circle/components/uni-backarrow-circle/duo-layout'
	import { resolveNavLayout } from '@/uni_modules/uni-nav-bar-x/components/uni-nav-bar/nav-layout'
	import type { NavWindow } from '@/uni_modules/uni-nav-bar-x/components/uni-nav-bar/nav-layout'
	// #endif

	const eventMessage = ref('尚未触发 click 事件')
	const scrolled = ref(false)
	const titleRightSpace = ref(0)
	const duoNavigation = shallowRef<{ barStyle: string; titleStyle: string; heroStyle: string; contentStyle: string } | null>(null)

	let isDuo = false
	// #ifdef APP-IOS
	isDuo = uni.getDeviceInfo({ filter: ['model'] }).model == 'iPhone Duo'
	function updateDuoNavigation() {
		if (!isDuo) return
		const info = uni.getWindowInfo() as unknown as NavWindow
		if (info.windowWidth <= 0 || info.windowHeight <= 0) return
		const backSize = 48
		const position = resolveDuoBackPosition(info, backSize)
		const { headerHeight: height, titleTop, contentLeft, contentRight } = position
		const usesSide = contentLeft > 0 || contentRight > 0
		const row = resolveNavLayout(info, true, usesSide ? 0 : backSize, 0)
		const titleLeft = Math.max(row.titleLeft, usesSide ? contentLeft : position.left + backSize + 8)
		const titleWidth = Math.max(0, info.windowWidth - titleLeft - Math.max(row.titleRight, contentRight))
		const contentStyle = `padding-left:${Math.max(15, contentLeft)}px;padding-right:${Math.max(15, contentRight)}px;`
		duoNavigation.value = {
			barStyle: `height:${height}px;padding-top:0;`,
			titleStyle: `position:absolute;left:${titleLeft}px;top:${titleTop}px;width:${titleWidth}px;line-height:${backSize}px;`,
			heroStyle: `height:auto;padding-top:${height + 6}px;padding-bottom:8px;${contentStyle}`,
			contentStyle
		}
	}
	onReady(updateDuoNavigation)
	onShow(updateDuoNavigation)
	onResize(updateDuoNavigation)
	// #endif

	// #ifdef MP
	titleRightSpace.value = 96
	// #endif
	// #ifdef MP-WEIXIN
	function updateTitleRightSpace() {
		const capsule = uni.getMenuButtonBoundingClientRect()
		const windowWidth = uni.getWindowInfo().windowWidth
		if (capsule.width > 0 && capsule.left > 0 && capsule.left < windowWidth) {
			// 胶囊左侧额外留出 8px，标题只使用返回按钮与胶囊之间的空间。
			titleRightSpace.value = windowWidth - capsule.left + 8
		}
	}
	onReady(updateTitleRightSpace)
	onResize(() => {
		updateTitleRightSpace()
	})
	// #endif

	onPageScroll((e: OnPageScrollOptions) => {
		scrolled.value = e.scrollTop > 100
	})

	function onBackClick() {
		eventMessage.value = '默认返回按钮触发了 click'
	}

	function onCustomClick() {
		eventMessage.value = '自定义返回按钮触发了 click'
		uni.showToast({ title: '点击了返回箭头', icon: 'none' })
	}
</script>

<style>
page {
		padding: 0px;
		background-color: var(--uni-page-bg, #ffffff);
	}

	.hero {
		background-color: #005fcc;
		padding-left: 16px;
		padding-right: 16px;
		height: calc(var(--status-bar-height, 0px) + 160px);
		justify-content: flex-end;
	}

	.hero-title {
		color: #ffffff;
		font-size: 22px;
		font-weight: bold;
	}

	.hero-subtitle {
		color: rgba(255, 255, 255, 0.85);
		margin-top: 4px;
	}

	.scene {
		height: 630px;
		justify-content: center;
	}

	.examples {
		flex-direction: row;
		align-items: center;
		min-height: 100px;
		flex-wrap: wrap;
	}

	/* 内容区展示按钮移除左侧安全区；Web 保留组件默认的顶部 12px 留白。 */

	.blue-arrow,
	.large-arrow,
	.dark-arrow {
		margin-left: 0;
		/* #ifndef WEB */
		margin-top: 0;
		/* #endif */
	}

	.blue-arrow {
		background-color: #005fcc;
	}

	.large-arrow,
	.dark-arrow {
		margin-left: 16px;
	}

	.large-arrow {
		transform: scale(1.25);
	}

	.dark-arrow {
		background-color: #333;
	}

	/* 悬浮导航：固定在页面顶部，覆盖在内容之上，安全区由自身内边距处理。 */

	.navigation-bar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		flex-direction: row;
		align-items: center;
		background-color: transparent;
		border-bottom: 1px solid transparent;
		z-index: 10;
		height: calc(var(--status-bar-height, 0px) + 48px);
		transition: background-color 180ms ease, border-color 180ms ease;
		/* #ifdef MP */
		padding-top: var(--status-bar-height, 0px);
		/* #endif */
		/* #ifndef MP */
		padding-top: var(--uni-safe-area-inset-top, 0px);
		/* #endif */
	}

	/* 非 Web 由导航行处理顶部安全区；Web 保留组件默认的顶部留白。 */

	.navigation-back {
		/* #ifndef WEB */
		margin-top: 0;
		/* #endif */
		flex-shrink: 0;
		transition: background-color 180ms ease;
	}

	.navigation-arrow-scrolled {
		color: var(--uni-text, #000000);
	}

	.navigation-back-scrolled {
		background-color: #ffffff!important;
	}

	.navigation-title {
		flex: 1;
		white-space: nowrap;
		text-overflow: ellipsis;
		text-align: center;
		font-size: 17px;
		font-weight: bold;
		color: var(--uni-text, #000000);
		opacity: 0;
		transition: opacity 180ms ease;
	}

	.navigation-title--show {
		opacity: 1;
	}

	/* 滚动后悬浮导航显示背景与分割线。 */

	.navigation-bar--scrolled {
		background-color: var(--uni-page-bg, #ffffff);
		border-bottom: 1px solid var(--uni-separator, #e7e7e8);
	}

	.demo-content {
		padding: 12px 16px 24px;
	}

	.scene {
		padding-left: 16px;
		padding-right: 16px;
	}

	/* #ifdef WEB */
	#event-button {
		cursor: pointer;
	}
	/* #endif */

	@media (prefers-color-scheme: dark) {
		.navigation-arrow-scrolled,
		.navigation-title {
			color: var(--uni-text, #d1d1d1);
		}
		.navigation-back-scrolled {
			background-color: #191919!important;
		}

		.navigation-bar--scrolled {
			background-color: var(--uni-page-bg, #191919);
			border-bottom-color: var(--uni-separator, #38383b);
		}

		page {
			background-color: var(--uni-page-bg, #191919);
		}
	}
</style>

```

:::


