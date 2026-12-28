---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-nav-bar-x
---

## uni-nav-bar

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-nav-bar>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-nav-bar-x/components/uni-nav-bar>)




> 本 Component 是 uni ext component，需下载插件：[uni-nav-bar](https://ext.dcloud.net.cn/plugin?id=27897)


# uni-nav-bar 自定义导航栏组件

pages.json中的导航栏仅支持有限配置，灵活的设置需通过自定义导航栏实现。

从 1.1.0 版起，`uni-nav-bar` 可在 iPhone Duo 上自动将导航按钮移到系统栏所在的一侧。[iPhone Duo 窗口自适应](#iphone-duo-窗口自适应)

## 使用前提

在页面pages.json中关闭原生导航栏后，即使用`"style": {"navigationStyle": "custom"}`，可以使用本组件实现自定义导航栏。

同时注意在pages.json中配置页面style增加属性`disableScroll:true`，即禁止页面滚动。此时只有uni-nav-bar组件的下方才可以滚动。否则页面的回弹bounce效果会把自定义导航栏也拉下来。

## 组件说明

普通顶部布局通过 `padding-top` 适配状态栏，导航内容区高度为 `44px`。iPhone Duo 自适应布局的顶部占位取决于当前窗口信息。

本组件左右两边默认各让出了6px的边距。也可以在left-class和right-class中自定义边距。

本组件分为left、mid、right 3个区域。

- left区域默认显示一个返回箭头
- mid区域默认显示title属性设置的标题。也可以传入一个slot name='mid'来替代。
- right区域默认不显示内容，可以传入一个slot name='right'来显示自定义内容。

## 使用方式（职责分工）

- 组件内部负责：默认在顶部渲染 44px 高的导航内容并适配顶部安全区，布局分为 left、mid、right 三个区域。iPhone Duo 自适应布局根据系统保留区域放置按钮，标题保留在顶部。
  - left 区域默认使用 `uni-backarrow-circle`。普通顶部布局的点击区域为 44px × 44px，iPhone Duo 自适应布局使用 48px × 48px 的玻璃按钮。可通过 `hideDefaultBack` 隐藏按钮，通过 `left` 插槽替换按钮，或通过 `left-class` 修饰左侧区域。Web 支持点击、Enter 和 Space 返回上一页。
  - mid 区域默认显示 `title` 属性设置的标题，也可以传入 `slot name="mid"` 替代，其默认宽度为屏幕宽度减去两边默认边距与 left、right 区域默认宽度，可通过 `mid-class` 修饰样式。
  - right 区域默认不显示内容，可以传入 `slot name="right"` 显示自定义内容，默认宽度也是 44px，可通过 `right-class` 修饰样式。
  - 左右两边默认各让出 6px 边距，可通过 `left-class`、`right-class` 自定义。
- 使用者负责：
  - 在 `pages.json` 中设置页面 `navigationStyle: custom` 与 `disableScroll: true`。
  - 需要背景色时通过组件的 class 自行设置（本组件默认无背景色、透明）。
  - 需要自定义左右内容时通过 left/right 插槽填充，并自行处理插槽内容的样式与交互。

## 基本用法

```html
<template>
	<uni-nav-bar title="标题"></uni-nav-bar>

	<uni-nav-bar title="右边有按钮">
		<template #right>
			<text class="txt-button" @click="clickButton">⋯</text>
		</template>
	</uni-nav-bar>
</template>

<script setup lang="ts">
	function clickButton() {
		uni.showToast({ title: '点击了按钮' })
	}
</script>

<style>
	.txt-button {
		width: 44px;
		height: 44px;
		line-height: 44px;
		text-align: center;
	}
</style>
```

## 微信小程序右侧插槽

顶部导航栏与微信胶囊处在同一行时，组件会把右插槽放在胶囊左侧，默认留出 6px 间距。标题使用左右操作区之间的空间。页面直接使用上面的 `#right` 示例即可。之前自行给插槽添加过胶囊偏移的页面，请移除该偏移，以免重复留白。

## iPhone Duo 窗口自适应

`uni-nav-bar` 从 **1.1.0** 版起支持 iPhone Duo 自动适配。使用此功能需要 HBuilderX 5.41 及以上版本，项目需启用 uni-app x App iOS 蒸汽模式，设备需运行 iOS 27.1 及以上版本。

当 iOS 把系统栏移到侧边且空间足够时，返回按钮和操作区会移到同侧，标题留在顶部。当系统栏横排在顶部且同一行有足够空间时，导航内容可以和系统图标共用一行。两种布局都由组件提供液态玻璃效果，页面可以继续使用原有的标题和插槽。

### 启用自动布局

在 `pages.json` 中找到要适配的页面，在该页面的 `style` 中加入以下配置。

```json
{
  "navigationStyle": "custom",
  "disableScroll": true,
  "iosVerticalBarBehavior": "automatic"
}
```

- `navigationStyle: "custom"` 关闭框架内置导航栏，由页面里的 `uni-nav-bar` 显示导航内容。
- `disableScroll: true` 关闭页面整体滚动。将 `uni-nav-bar` 放在页面模板根部，可滚动的正文放在它后面的 `scroll-view` 里。
- `iosVerticalBarBehavior: "automatic"` 让 iOS 根据窗口形态决定系统栏横排还是竖排。省略此配置时，系统栏默认横排。页面需要随设备旋转时，可另外设置 `pageOrientation: "auto"`。

组件的 `placement` 默认为 `"auto"`，用 `<uni-nav-bar title="详情" />` 即可启用组件自动布局。页面可以直接复用同一套模板，组件会根据窗口变化调整按钮位置。需要固定顶部布局时，设置 `placement="top"`。普通设备、系统保留区域不可用或侧边放不下操作区时，组件会使用顶部布局。

### 多按钮插槽

侧边布局会移动整个操作区。插槽里有多个按钮时，使用插槽参数 `direction` 设置 `flexDirection`，让按钮在顶部横排、在侧边竖排。单个自定义操作按钮可使用 `44px × 44px` 的点击区域。自行把 `uni-backarrow-circle` 放进左侧插槽时，设置 `placement="inline"`，由导航栏定位。

```vue
<uni-nav-bar title="详情" right-class="nav-actions">
  <template #right="{ direction }">
    <view :style="{ flexDirection: direction }">
      <view class="nav-action" @click="showMore"><text flatten>⋯</text></view>
      <view class="nav-action" @click="addItem"><text flatten>＋</text></view>
    </view>
  </template>
</uni-nav-bar>
```

在页面样式中用 `.nav-actions { width: auto; }` 让顶部操作区容纳多个按钮，并将 `.nav-action` 设置为 `44px × 44px`、居中对齐。`showMore` 和 `addItem` 由页面实现。需要根据控件实际位置调整插槽样式时，可以读取插槽参数 `placement`，取值为 `top`、`left` 或 `right`。

### 使用注意事项

- 全屏适配页面时，把正文内边距设在滚动容器内，将页面根部的 `padding` 设为 `0`。导航栏放在页面根部，并避开带 `transform` 的容器，以便控件位置与窗口坐标对齐。
- 侧边按钮出现时，按实际操作区给正文留出侧边空间。正文如果铺在玻璃标题后方，还需给首屏内容预留顶部空间。完整示例包含顶部和侧边留白的写法。[窗口自适应导航栏示例](../../pages/uni-ui/nav-bar/nav-bar-adaptive.uvue)
- 系统栏竖排时，组件以系统保留区靠正文的一边定位，使用 `iosOcclusion.alignedWidth` 作为按钮容器的宽度，容器内的按钮横向居中。
- 贴窗口顶边自绘导航栏时，用 `safeAreaInsets.top + navigationBarHeight` 计算总占位。Duo 顶部共用行和系统栏侧边布局的典型总占位都是 `82px`。`uni-nav-bar` 在顶部共用行直接使用顶部安全区，在侧边布局读取该总占位，并为旧基座保留 `82px` 的最小占位。
- 基座提供 `iosOcclusion.alignedHeight` 时，Duo 外屏和内屏的标题都按导航栏下沿向上的对齐范围垂直居中。完全自绘页面可将高度为 `alignedHeight` 的标题容器贴在导航栏底部，用 Flex 垂直居中。字段为 `null` 或旧基座未提供时，组件沿用原有标题位置。
- 在 Duo 上始终显示顶部布局时，先检查当前页面的 `iosVerticalBarBehavior`、组件的 `placement`，以及 iOS 当前是否把系统栏放在侧边。使用自定义基座时，确认基座支持 `uni.getWindowInfo()` 的 `iosOcclusion.alignedWidth`。

## 注意事项

- 如果遇到顶部安全区避让失效的问题，可升级到 HBuilderX 5.25 版本。




### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| hide-default-back | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-nav-bar&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-nav-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.25; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否隐藏默认的返回箭头。为 true 时需要通过 left 插槽自定义返回按钮 |
| title | string | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-nav-bar&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-nav-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.25; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 导航栏中间显示的标题文字，若使用 mid 插槽则该属性无效 |
| navigation-bar-text-style | String as PropType\<"white" \| "black" \| ""> | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-nav-bar&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-nav-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.25; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 导航栏前景色（文字和返回箭头颜色）。未传入时使用默认前景色，跟随应用明暗主题 |
| left-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-nav-bar&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-nav-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.25; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 左侧区域的自定义样式类 |
| mid-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-nav-bar&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-nav-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.25; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 中间区域的自定义样式类 |
| right-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-nav-bar&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-nav-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.25; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 右侧区域的自定义样式类 |
| placement | String as PropType\<'auto' \| 'top'> | "auto" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-nav-bar&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-nav-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.25; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 布局策略。auto 根据系统保留区域选择顶部或侧边操作区；top 固定顶部，适合内嵌导航条。 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/nav-bar/nav-bar.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/nav-bar/nav-bar.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/nav-bar/nav-bar

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/nav-bar/nav-bar

>示例
```vue
<template>
	<uni-nav-bar :navigationBarTextStyle="navigationBarTextColor"></uni-nav-bar>
	<scroll-view class="page" style="padding-bottom: var(--uni-safe-area-inset-bottom);">
		<navigator class="demo-entry" url="/pages/uni-ui/nav-bar/nav-bar-adaptive"><button class="entry-button">窗口自适应与玻璃导航栏</button></navigator>
		<button class="entry-button nav-color-button" @click="setNavigationBarColor2">设置导航栏前景色：#000</button>
		<button class="entry-button nav-color-button" @click="setNavigationBarColor1">设置导航栏前景色：#FFF</button>
		<!-- 正常使用场景应把uni-nav-bar放在template的根节点，本示例为了演示多种导航栏效果把导航栏组件放到了scroll-view里了 -->
		<uni-nav-bar placement="top" navigationBarTextStyle="black" title="黑色标题" style="background-color: #ffffff;"></uni-nav-bar>
		<uni-nav-bar placement="top" navigationBarTextStyle="white" title="深蓝背景白色标题" style="background-color: #005fcc;"></uni-nav-bar>
		<uni-nav-bar placement="top" title="下边带灰线" style="border-bottom: 0.5px var(--uni-separator, #e7e7e8) solid;"></uni-nav-bar>
		<uni-nav-bar placement="top" hideDefaultBack title="隐藏左侧返回箭头"></uni-nav-bar>
		<uni-nav-bar placement="top" title="标题居左" mid-class="left-title"></uni-nav-bar>
		<uni-nav-bar placement="top" title="右边有按钮">
			<template #right>
				<text class="txt-button" @click="clickButton">⋯</text>
			</template>
		</uni-nav-bar>
		<uni-nav-bar placement="top" title="右边有2个按钮" right-class="two-buttons">
			<template #right>
				<text class="txt-button" @click="clickButton">+</text>
				<text class="txt-button" @click="clickButton">⋯</text>
			</template>
		</uni-nav-bar>
		<uni-nav-bar placement="top" title="左边有按钮">
			<template #left>
				<text class="txt-button" @click="clickButton">+</text>
			</template>
		</uni-nav-bar>
		<uni-nav-bar placement="top" title="左右各1个按钮">
			<template #left>
				<text class="txt-button" @click="clickButton">+</text>
			</template>
			<template #right>
				<text class="txt-button" @click="clickButton">⋯</text>
			</template>
		</uni-nav-bar>
		<uni-nav-bar placement="top">
			<template #mid>
				<text class="uni-theme-text">插槽右箭头可以点</text>
				<text style="padding: 3px;font-size: 10px;" class="uni-theme-text clickable" @click="clickButton">▼</text>
			</template>
		</uni-nav-bar>
		<uni-nav-bar placement="top">
			<template #left>
				<text class="txt-button" @click="clickButton">+</text>
			</template>
			<template #mid>
				<input class="slot-input" placeholder="左中右都是插槽，中间是input"/>
			</template>
			<template #right>
				<text class="txt-button" @click="clickButton">⋯</text>
			</template>
		</uni-nav-bar>
	</scroll-view>
</template>

<script setup lang="ts">
	const navigationBarTextColor = ref<"white" | "black" | "">('')

	const navigationBarCallbackState = {
		success: false,
		fail: false,
		complete: false
	}

	function clickButton() {
		uni.showToast({
			title: '点击了按钮'
		});
	}

	function resetNavigationBarCallbackState() {
		navigationBarCallbackState.success = false
		navigationBarCallbackState.fail = false
		navigationBarCallbackState.complete = false
	}

	function setNavigationBarColor1() {
		resetNavigationBarCallbackState()
		uni.setNavigationBarColor({
			frontColor: '#ffffff',
			backgroundColor: '#0000',
			success: () => {
				navigationBarTextColor.value = 'white'
				navigationBarCallbackState.success = true
				console.log('setNavigationBarColor success')
			},
			fail: () => {
				navigationBarCallbackState.fail = true
				console.log('setNavigationBarColor fail')
			},
			complete: () => {
				navigationBarCallbackState.complete = true
				console.log('setNavigationBarColor complete')
			}
		})
	}

	function setNavigationBarColor2() {
		resetNavigationBarCallbackState()
		uni.setNavigationBarColor({
			frontColor: '#000000',
			backgroundColor: '#0000',
			success: () => {
				navigationBarTextColor.value = 'black'
				navigationBarCallbackState.success = true
				console.log('setNavigationBarColor success')
			},
			fail: () => {
				navigationBarCallbackState.fail = true
				console.log('setNavigationBarColor fail')
			},
			complete: () => {
				navigationBarCallbackState.complete = true
				console.log('setNavigationBarColor complete')
			}
		})
	}

	function getNavigationBarCallbackState() {
		return navigationBarCallbackState
	}

	function getNavigationBarTextColor() {
		return navigationBarTextColor.value
	}

	defineExpose({
		getNavigationBarCallbackState,
		getNavigationBarTextColor,
		setNavigationBarColor1,
		setNavigationBarColor2
	})
</script>

<style>
page {
	padding: 0;
}
.page {
	flex: 1;
	padding-top: 12px;
}
.demo-entry {
	margin: 0 16px;
}
.entry-button {
	max-width: 100%;
	white-space: normal;
}
.nav-color-button {
	margin: 8px 16px 0;
}
.left-title {
	justify-content: flex-start;
}
.two-buttons {
	width: 88px;
}
.txt-button {
	font-weight: bold;
	width: 44px;
	height: 44px;
	line-height: 44px;
	text-align: center;
}
.slot-input {
	flex: 1;
	/* min-height: var(--uni-field-min-height, 32px); */
	padding: 4px 4px;
	font-size: 14px;
	color: var(--uni-text, #000000);
	background-color: var(--uni-field-fill, #ffffff);
	border-width: 0.5px;
	border-style: solid;
	border-color: var(--uni-border, #e5e5e5);
	border-radius: var(--uni-field-border-radius, 5px);
}
@media (prefers-color-scheme: dark) {
	.slot-input {
		color: var(--uni-text, #d1d1d1);
		background-color: var(--uni-field-fill, #232323);
		border-color: var(--uni-border, #383838);
	}
}
/* #ifdef WEB */
.txt-button,
.clickable,
.entry-button {
	cursor: pointer;
}
.txt-button:hover,
.clickable:hover {
	background-color: var(--uni-hover-bg, rgba(0, 0, 0, 0.04));
}
@media (prefers-color-scheme: dark) {
	.txt-button:hover,
	.clickable:hover {
		background-color: var(--uni-hover-bg, rgba(255, 255, 255, 0.06));
	}
}
/* #endif */
</style>

```

:::


