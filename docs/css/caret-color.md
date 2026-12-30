## caret-color



设置文本插入光标的颜色。插入光标指示新输入的文本将插入的位置。


### uni-app x 兼容性 <Help />
| 运行环境 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- |
| Vapor | 4.0 | 5.36 | 5.36 | 5.36 |
| VDOM |  | x | x | x |






### 语法
```
caret-color: auto | <color>;
```



### caret-color 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| auto | Web: 4.0<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 由运行环境决定插入光标的颜色。 |


### 默认值 @default-value 
 `auto`

### 适用组件 @unix-tags 
 | 名称 | 兼容性 |
| :- |  :-: |
| [input](/component/input.md) | √ |
| [textarea](/component/textarea.md) | √ |
| [editor](/component/editor.md) | √ |

### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/text/caret-color.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/text/caret-color.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/text/caret-color

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/text/caret-color

>示例
```vue
<template>
	<text class="uni-title-text">caret-color</text>
	<text class="uni-comment uni-theme-text">设置文本插入光标的颜色。切换 caret-color 的值后，点击 input、textarea 或 editor 输入框，观察插入光标颜色。</text>

	<enum-data-checkbox :items="caretColorItems" :model-value="data.caretColorIndex" title="caret-color 取值"
		:compact="true" :show-toast="false" @change="onCaretColorChange"></enum-data-checkbox>
	<text class="current-value">当前值：{{data.caretColor}}</text>

	<view class="demo-item">
		<text class="demo-title">input（caret-color: {{data.caretColor}}）</text>
		<input id="caret-color-input" class="caret-input" :style="{ caretColor: data.caretColor }"
			value="点击查看插入光标" />
	</view>

	<view class="demo-item">
		<text class="demo-title">textarea（caret-color: {{data.caretColor}}）</text>
		<textarea id="caret-color-textarea" class="caret-textarea" :style="{ caretColor: data.caretColor }"
			value="点击查看插入光标，可以输入多行文字。" />
	</view>

	<view class="demo-item">
		<text class="demo-title">editor（caret-color: {{data.caretColor}}）</text>
		<editor id="caret-color-editor" class="caret-editor" :style="{ caretColor: data.caretColor }"
			placeholder="点击查看插入光标" />
	</view>
</template>

<script setup lang="ts">
	import { ItemType } from '@/components/enum-data-checkbox/enum-data-checkbox-types'

	const caretColorItems: ItemType[] = [
		{ value: 0, name: 'auto' },
		{ value: 1, name: '#e64340' }
	]

	const data = reactive({
		caretColor: 'auto',
		caretColorIndex: 0
	})

	const onCaretColorChange = (index: number) => {
		const selectedItem = caretColorItems.find((item): boolean => item.value === index)
		if (selectedItem != null) {
			data.caretColor = selectedItem.name
			data.caretColorIndex = index
		}
	}

	defineExpose({
		data,
		onCaretColorChange
	})
</script>

<style>
	page{
		padding: 0 15px;
		margin-top: 15px;
		margin-bottom: 15px;
	}

	.current-value {
		margin: 0 12px;
		font-size: 14px;
		color: var(--text-color, #333333);
	}

	.demo-item {
		margin-top: 16px;
		padding: 12px;
		border-radius: 8px;
		background-color: var(--list-background-color, #ffffff);
	}

	.demo-title {
		margin-bottom: 8px;
		font-size: 15px;
		color: var(--text-color, #333333);
	}

	.caret-input,
	.caret-textarea,
	.caret-editor {
		box-sizing: border-box;
		width: 100%;
		padding: 10px;
		border-width: 1px;
		border-style: solid;
		border-color: var(--border-color, #e5e5e5);
		border-radius: 4px;
		background-color: var(--background-color, #ffffff);
		color: var(--text-color, #333333);
		font-size: 16px;
	}

	.caret-input {
		height: 44px;
	}

	.caret-textarea {
		height: 100px;
	}

	.caret-editor {
		height: 120px;
		min-height: 0px;
	}
</style>

```

:::


### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/caret-color)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.caret-color)


### Tips

App 端蒸汽模式自 5.41 起支持 `caret-color: auto`。设置为 `auto` 时，光标颜色与该组件在当前平台上的默认光标颜色相同。

**`input` 和 `textarea`**

同时设置组件属性 `cursor-color` 和 CSS `caret-color` 时，优先使用 `cursor-color`。两者均未设置时，蒸汽模式下的默认光标颜色如下：

- Android 平台：5.36 起为 `#3393E2`。从 5.41 起，浅色主题为 `#007AFF`，深色主题为 `#0A84FF`。
- iOS 平台：使用 UIKit 默认色。
- 鸿蒙平台：5.36 起为 `#007DFF`，从 5.41 起改为 ArkUI 默认色。
- Web 平台：5.36 起为 `#3393E2`，从 5.41 起改为浏览器默认色。

**`editor`**

- App 端：未设置 `caret-color` 或将其设为 `auto` 时，光标颜色均为 `#3393E2`。
- Web 端：默认使用浏览器的光标颜色。
