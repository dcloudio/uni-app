<!-- ## rich-text -->

## rich-text

[issues](<https://issues.dcloud.net.cn/?mid=component.basic-content.rich-text>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-rich-text/components/rich-text>)


> 组件类型：UniRichTextElement 

 富文本。可渲染文字样式、图片、超链接。支持部分HTML标签

以往开发者在app平台渲染富文本，大多使用webview。但webview启动慢、快滚白屏，在部分设备上被限死刷新率不能超过60帧。

虽然uni-app x的rich-text组件也支持mode=web，但在app平台蒸汽模式下，提供了c语言全新实现的rich-text mode=native。

uni-app x 蒸汽模式的rich-text native，应该是业内最佳的富文本呈现的解决方案。可以瞬间加载5万字长文、多图混排，流畅的快速滚动，不白屏、不掉帧。[详见评测](../app-vapor.md#rich-text)。

注意 rich-text 是一种大型富文本组件。并不适合当 text 组件使用，界面上不应该出现过多 rich-text 组件。text 组件也支持嵌套，为不同 text 设置不同字体样式，能用 text 组件解决的，不应该使用 rich-text。


### 兼容性 <Help />
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/rich-text.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=rich-text&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 3.9 | 4.11 | 4.61 |


### 支持的HTML标签和属性
|HTML   |属性    |样式   |
|-------|-------|-------|
|br     |       |       |
|p      |       |text-align color background-color text-decoration|
|ul     |       |       |
|li     |       |text-align color background-color text-decoration|
|span   |       |color background-color text-decoration|
|strong |       |       |
|i      |       |       |
|big    |       |       |
|small  |       |       |
|a      |href   |       |
|u      |       |       |
|del    |       |       |
|h1-h6  |       |       |
|img    |src    |       |

> text-decoration仅支持line-through
> 仅在 app-android 平台 VDOM 模式下且配置 mode=native 时受上述表格限制

### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| nodes | any |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/rich-text.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=rich-text&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 节点列表/HTML String |
| mode | string | "web" | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/rich-text.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=rich-text&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 4.71; iOS: 4.11; HarmonyOS: 4.61 | 渲染模式 |
| space | string |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/rich-text.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=rich-text&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: x; iOS: x; HarmonyOS: x | *(string)*<br/>显示连续空格 |
| user-select | boolean | false | Web: 5.25; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/rich-text.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=rich-text&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.25; iOS: 5.25; HarmonyOS: 5.25<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 文本是否可选，该属性会使节点显示为 block |
| @itemclick | (event: [UniRichTextItemClickEvent](#unirichtextitemclickevent)) => void |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/rich-text.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=rich-text&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.71 | 内容点击事件 |
| ~~selectable~~ | boolean | false | Web: 5.24; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/rich-text.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=rich-text&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 文本是否可选。已废弃，请使用 user-select |

#### mode 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| web | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.71; iOS: 4.11; HarmonyOS: 4.61 | 使用webview渲染 |
| native | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.71<br/>Vapor: iOS: 5.21; HarmonyOS: 5.0<br/>VDOM: iOS: x; HarmonyOS: x | 使用原生渲染 |

#### space 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| ensp | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: x; iOS: x; HarmonyOS: x | 中文字符空格一半大小 |
| emsp | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: x; iOS: x; HarmonyOS: x | 中文字符空格大小 |
| nbsp | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: x; iOS: x; HarmonyOS: x | 根据字体设置的空格大小 |

### 节点列表数据结构
``` json
{
    name: "p", // 标签名
    attrs: {
        style: "color: red;" // 样式
    },
    children: [ // 子节点
        {
            text: "hello uni-app x" // 文本节点
        },
        {
            name: "img", // img 标签
            attrs: {
                src: "https://web-ext-storage.dcloud.net.cn/uni-app-x/logo.ico",
                width: "100",
                height: "100"
            }
        },
        {
            name: "a", // a 标签
            attrs: {
                href: "https://www.dcloud.io"
            }
        }
    ]
}
```


### 事件
#### UniRichTextItemClickEvent

```mermaid
graph LR
  
UniRichTextItemClickEvent -- Extends --> UniEvent
  style UniEvent color:#42b983
  click UniEvent "https://doc.dcloud.net.cn/uni-app-x/component/common.html#unievent"
```
##### UniRichTextItemClickEvent 的属性值
| 名称 | 类型 | 必填 |
| :- | :- | :- |
| detail | **UniRichTextItemClickEventDetail** | 是 |

#### detail 的属性描述

| 名称 | 类型 | 必备 | 描述 |
| :- | :- | :- | :- |
| src | string | 否 | \<img/>图片链接 |
| href | string | 否 | \<a/>超链接 |





### 子组件 @children-tags
不可以嵌套组件

### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/rich-text/rich-text.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/rich-text/rich-text.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/rich-text/rich-text

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/rich-text/rich-text

>示例
```vue
<template>
		<view class="rich-text-page uni-padding-wrap uni-common-mt">
      <navigator url="/pages/component/rich-text/rich-text-tags" class="uni-btn-v">
        <button>rich-text渲染单个HTML标签示例</button>
      </navigator>
      <navigator url="/pages/component/rich-text/rich-text-complex" class="uni-btn-v">
        <button>rich-text渲染复杂HTML示例</button>
      </navigator>
      <navigator url="/pages/component/rich-text/rich-text-highlight" class="uni-btn-v">
        <button>rich-text高亮覆盖测试</button>
      </navigator>
      <!-- #ifndef MP-ALIPAY -->
        <navigator url="/pages/template/long-rich-text/long-rich-text" class="uni-btn-v">
          <button class="uni-btn">组件性能测试</button>
        </navigator>
      <!-- #endif -->
			<view class="uni-title">
				<button type="default" @click="changeText">修改文本内容</button>
			</view>
			<view class="uni-title">
				<button type="default" @click="changeFontSize">切换 font-size ({{ data.currentFontSize }})</button>
			</view>
			<view class="uni-title">
				<button type="default" @click="changeColor">切换 color ({{ data.currentColor }})</button>
			</view>
			<view class="uni-title">
				<button type="default" @click="changeLineHeight">切换 line-height ({{ data.currentLineHeight }})</button>
			</view>
			<view class="uni-title">
				<button type="default" @click="changeFontFamily">切换 font-family ({{ data.currentFontFamily }})</button>
			</view>
			<view class="text-box" id="rich-text-parent" @click="richTextParentClick">
				<view class="rich-text-preview">
					<rich-text id="rich-text" :style="data.richTextStyle" :nodes="data.text" mode="native"></rich-text>
				</view>
				<view class="click-result">
					<text class="uni-theme-text">rich-text-parent</text>
					<text id="rich-text-str" class="uni-theme-text">{{ data.richTextStr }}</text>
				</view>
			</view>
			<view class="uni-title">
				<text class="uni-title-text" @click="onUserSelectChange(!data.userSelect)">user-select: {{data.userSelect}}</text>
			</view>
			<view class="text-box">
				<view class="rich-text-preview">
					<rich-text id="user-select-rich-text" class="uni-theme-text" :user-select="data.userSelect" :nodes="data.text"></rich-text>
				</view>
			</view>
			<!-- #ifdef APP || WEB -->
			<enum-data-checkbox :items="selectionStyleItems" :model-value="data.selectionStyleIndex" :show-toast="false"
				title="::selection 选区样式（长按选中文字查看）" @change="onSelectionStyleChange"></enum-data-checkbox>
      <enum-data-checkbox :items="modeItems" :model-value="data.modeIndex" :show-toast="false"
        	title="切换下面rich-text mode" @change="onModeChange"></enum-data-checkbox>
			<view class="text-box">
				<view class="rich-text-preview">
					<rich-text id="selection-style-rich-text" :key="selectionMode" :mode="selectionMode" :user-select="true" :nodes="selectionText"
						:class="{
							'uni-theme-text': selectionMode == 'web',
							'rich-text-selection-static': data.selectionStyleIndex == 1,
							'rich-text-selection-variable': data.selectionStyleIndex == 2
						}"></rich-text>
				</view>
			</view>
			<!-- #endif -->
		</view>
</template>

<script setup lang="ts">
	import { ItemType } from '@/components/enum-data-checkbox/enum-data-checkbox-types'
	const selectionStyleItems: ItemType[] = [
		{ value: 0, text: '系统默认' },
		{ value: 1, text: '红字黄底绿手柄' },
		{ value: 2, text: 'CSS 变量：白字蓝底绿手柄' }
	]
  const modeItems: ItemType[] = [
    {value: 0, text: 'web'},
    {value: 1, text: 'native'}
  ]
	const selectionText = '<p>长按选中这段文字，查看选区颜色。<strong>加粗文字</strong>和普通文字均可选择。操作手柄颜色设置caret-color仅native mode支持, web mode下iOS端设置::selection不生效</p>'

	type DataType = {
		text : string;
		richTextHeight : number;
		richTextElement : UniElement | null;
		richTextStr : boolean;
		richTextStyle : string;
		currentFontSize : string;
		currentColor : string;
		currentLineHeight : string;
		currentFontFamily : string;
		fontSizeIndex : number;
		colorIndex : number;
		lineHeightIndex : number;
		fontFamilyIndex : number;
		userSelect : boolean;
		selectionStyleIndex : number;
		selectionStyleRectX : number;
		selectionStyleRectY : number;
		selectionStyleRectWidth : number;
		selectionStyleRectHeight : number;
		userSelectRectX : number;
		userSelectRectY : number;
		userSelectRectWidth : number;
		userSelectRectHeight : number;
    modeIndex: number;
	}
	// 定义各属性的可选值
	const fontSizeList : string[] = ["默认", "12px", "16px", "20px", "24px", "32px"]
	const colorList : string[] = ["默认", "red", "blue", "green", "#ff9800", "#8e44ad"]
	const lineHeightList : string[] = ["默认", "1", "1.5", "2", "2.5", "3"]
	const fontFamilyList : string[] = ["默认", "serif", "sans-serif", "monospace", "cursive"]

	// 使用reactive避免ref数据在自动化测试中无法访问
	const data = reactive<DataType>({
		text: "<span>hello uni-app x!</span><br/><span>uni-app x，终极跨平台方案</span>",
		richTextHeight: 0,
		richTextElement: null,
		richTextStr: false,
		richTextStyle: "",
		currentFontSize: "默认",
		currentColor: "默认",
		currentLineHeight: "默认",
		currentFontFamily: "默认",
		fontSizeIndex: 0,
		colorIndex: 0,
		lineHeightIndex: 0,
		fontFamilyIndex: 0,
		userSelect: true,
		selectionStyleIndex: 0,
		selectionStyleRectX: 0,
		selectionStyleRectY: 0,
		selectionStyleRectWidth: 0,
		selectionStyleRectHeight: 0,
		userSelectRectX: 0,
		userSelectRectY: 0,
		userSelectRectWidth: 0,
		userSelectRectHeight: 0,
    modeIndex:0
	})

	// native 模式由组件跟随主题更新默认文字颜色，显式设置 color 会覆盖这一行为。
	const selectionMode = computed(() : string => data.modeIndex == 1 ? 'native' : 'web')

  const onUserSelectChange = (checked: boolean) => {
    data.userSelect = checked
  }

	function onSelectionStyleChange(value: number) {
		data.selectionStyleIndex = value
	}

  function onModeChange(value: number) {
  	data.modeIndex = value
  }

	const updateRichTextHeight = () => {
		if (data.richTextElement != null) {
			data.richTextElement!.getBoundingClientRectAsync()!.then((elRect : DOMRect) => {
				data.richTextHeight = elRect.height
				console.log('richTextHeight:', data.richTextHeight)
			})
		}
	}

	onReady(() => {

		data.richTextElement = uni.getElementById('rich-text') as UniElement
		console.log("onReady  加载完成，richTextElement= ", data.richTextElement?.tagName)
		setTimeout(() => {
			updateRichTextHeight()
		}, 2500)
	})

	const changeText = () => {
		if (data.text === "<span>hello uni-app x!</span><br/><span>uni-app x，终极跨平台方案</span>") {
			data.text = "<h1>hello uni-app x!</h1><br/><span>uni-app x，是下一代 uni-app，是一个基于vue、js/ts/uts、css和原生渲染的跨平台开发框架</span>"
		} else {
			data.text = "<span>hello uni-app x!</span><br/><span>uni-app x，终极跨平台方案</span>"
		}
    nextTick(() => {
      setTimeout(() => {
      	console.log("修改文本内容: ", data.text)

      	updateRichTextHeight()
      }, 1000)
    })
	}

	// 更新组合样式
	const updateRichTextStyle = () => {
		let style = ""
		if (data.currentFontSize != "默认") {
			style += " font-size: " + data.currentFontSize + ";"
		}
		if (data.currentColor != "默认") {
			style += " color: " + data.currentColor + ";"
		}
		if (data.currentLineHeight != "默认") {
			style += " line-height: " + data.currentLineHeight + ";"
		}
		if (data.currentFontFamily != "默认") {
			style += " font-family: " + data.currentFontFamily + ";"
		}
		data.richTextStyle = style
		console.log("更新样式:", data.richTextStyle)
	}

	const changeFontSize = () => {
		data.fontSizeIndex = (data.fontSizeIndex + 1) % fontSizeList.length
		data.currentFontSize = fontSizeList[data.fontSizeIndex]
		console.log("切换 font-size:", data.currentFontSize)
		updateRichTextStyle()
	}

	const changeColor = () => {
		data.colorIndex = (data.colorIndex + 1) % colorList.length
		data.currentColor = colorList[data.colorIndex]
		console.log("切换 color:", data.currentColor)
		updateRichTextStyle()
	}

	const changeLineHeight = () => {
		data.lineHeightIndex = (data.lineHeightIndex + 1) % lineHeightList.length
		data.currentLineHeight = lineHeightList[data.lineHeightIndex]
		console.log("切换 line-height:", data.currentLineHeight)
		updateRichTextStyle()
	}

	const changeFontFamily = () => {
		data.fontFamilyIndex = (data.fontFamilyIndex + 1) % fontFamilyList.length
		data.currentFontFamily = fontFamilyList[data.fontFamilyIndex]
		console.log("切换 font-family:", data.currentFontFamily)
		updateRichTextStyle()
	}


	const getBoundingClientRectForTest = () : DOMRect => {
		return uni.getElementById('test-rich-text')?.getBoundingClientRect()!;
	}

	const richTextParentClick = () => {
		data.richTextStr = true;
	}

	const testOpenDialogPage = () => {
		uni.openDialogPage({
			url: '/pages/API/dialog-page/rich-text-in-dialog-page'
		});
	}

	const testCloseDialogPage = () => {
		uni.closeDialogPage();
	}

	function queryUserSelectRect() {
		const el = uni.getElementById('user-select-rich-text')
		const rect = el?.getBoundingClientRect()
		if (rect != null) {
			const windowInfo = uni.getWindowInfo()
			const offsetY = windowInfo.safeAreaInsets.top + 44
			data.userSelectRectX = rect.left
			data.userSelectRectY = rect.top + offsetY
			data.userSelectRectWidth = rect.width
			data.userSelectRectHeight = rect.height
		}
	}

	function querySelectionStyleRect() {
		const el = uni.getElementById('selection-style-rich-text')
		const rect = el?.getBoundingClientRect()
		if (rect != null) {
			const windowInfo = uni.getWindowInfo()
			const offsetY = windowInfo.safeAreaInsets.top + 44
			data.selectionStyleRectX = rect.left
			data.selectionStyleRectY = rect.top + offsetY
			data.selectionStyleRectWidth = rect.width
			data.selectionStyleRectHeight = rect.height
		}
	}

	// #ifdef WEB
	function selectRichTextForTest(select = true) {
		const selection = window.getSelection()
		if (selection == null) return ''

		selection.removeAllRanges()
		if (!select) return ''

		const richText = document.getElementById('selection-style-rich-text')
		if (richText == null) return ''
		richText.scrollIntoView({ block: 'center' })
		const range = document.createRange()
		range.selectNodeContents(richText)
		selection.addRange(range)
		return selection.toString()
	}
	// #endif

	defineExpose({
		data,
		changeText,
		changeFontSize,
		changeColor,
		changeLineHeight,
		changeFontFamily,
		onSelectionStyleChange,
		getBoundingClientRectForTest,
		testOpenDialogPage,
		testCloseDialogPage,
		queryUserSelectRect,
		querySelectionStyleRect,
		// #ifdef WEB
		selectRichTextForTest,
		// #endif
	})
</script>

<style>
	.text-box {
		margin-bottom: 15px;
		padding: 10px;
		min-height: 60px;
		justify-content: center;
		background-color: var(--list-background-color);
	}

	.rich-text-preview {
		padding: 8px 12px;
		border: 1px solid var(--border-color);
		border-radius: 4px;
		background-color: var(--active-background-color);
	}

	.click-result {
		margin-top: 8px;
	}

	/* #ifdef APP || WEB */
	.rich-text-selection-static::selection {
		color: #ff0000;
		background-color: #ffff00;
    caret-color: #00FF00;
	}

	.rich-text-selection-variable {
		--rich-text-selection-color: #ffffff;
		--rich-text-selection-background: rgba(0, 122, 255, 0.65);
    --rich-text-selection-caret: #00FF00;
	}

	.rich-text-selection-variable::selection {
		color: var(--rich-text-selection-color);
		background-color: var(--rich-text-selection-background);
    caret-color: var(--rich-text-selection-caret);
	}

	/* #endif */
</style>

```

:::

### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/rich-text.html)


## rich-text的mode介绍

rich-text组件，在web和小程序本身就是webview渲染的。在app平台，有2种mode，web和native。

- web模式：每个rich-text都使用一个web-view来渲染内容。初始化速度略慢，页面中有多个rich-text组件就意味着有多个web-view，会很卡。
- native模式：在app蒸汽模式下使用c语言自绘。它的流畅度无与伦比，可以瞬间加载5万字长文多图混排、流畅的快速滚动不白屏不掉帧。[详见评测](../app-vapor.md#rich-text)。
但是它的模块体积较大，每个cpu类型需要8M的so库。

- 原生markdown渲染：官方提供了markdown解析，动态拼接原生组件的方案，在[uni-ai x开源项目](https://ext.dcloud.net.cn/plugin?id=23902)中可以体验

## 全局样式

rich-text组件的style或class中，支持如下几个css属性，用于设置全局样式。全局样式优先级低于rich-text内容中的样式设置。

- font-size
- font-family
- line-height
- color App平台需HBuilder 5.21+

## 调整历史@change

在uni-app x 4.7版以前，Android是kotlin实现的rich-text，但与web规范拉齐度较低；iOS使用的是web-view；鸿蒙使用的是系统的rich-text，但该rich-text也是基于web-view实现且有细节问题。

从uni-app x 4.7+，3个App平台统一使用web-view实现。鸿蒙平台直接替换了之前的实现，而Android平台则新增了mode属性配置，默认是web-view实现，但也可以通过mode=native继续使用之前的原生kotlin方式。

App平台从蒸汽模式开始，新增了c语言实现的 rich-text。3个App平台均支持 mode 属性配置，默认是 `web-view` 实现，可以通过设置 `mode=native` 使用原生方式。Android蒸汽模式的rich-text mode native，也从kotlin实现统一改为更快的c语言实现。

**HBuilder 5.41+**:  app 平台 ntaive mode `移除`属性 `selection-handle-color` 和 `selection-background-color` ，并在 web 和 native mode下新增了 `::selection` 伪类支持，可以使用的属性有： `color`, `background-color`, `caret-color (设置手柄颜色，仅native mode支持)`。如果需要设置选区 `color`、`background-color`，手柄色等请使用 `::selection` 伪类进行相关颜色配置。

## Bug & Tips@tips
- rich-text不支持video组件，如果涉及video，需拆分文本内容，在video前后各放置一个rich-text组件
- 小程序的rich-text功能要弱一些，不支持rich-text中子内容的点击事件，如有这类需求，在小程序平台需要条件编译使用[mp-html](https://ext.dcloud.net.cn/search?q=mp-html)
- App-Android 平台 vdom模式 且 mode=native 时，HTML String 类型的`<img/>`不支持自定义宽高，默认以 rich-text 组件宽度为基准等比缩放；节点列表类型的`<img />`支持自定义宽高。
- **HBuilder 5.41+**:  native mode 设置选区手柄颜色，请使用 `::selection 伪类的 caret-color 属性`。
- **HBuilder 5.41+**:  web mode 下通过 `::selection` 设置高亮选区的相关颜色，在 `iOS 平台不生效`，因为iOS端的webview内核不支持 ::selection伪类。