---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-icons-x
---

## uni-icons

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-icons>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-icons-x/components/uni-icons>)




> 本 Component 是 uni ext component，需下载插件：[uni-icons](https://ext.dcloud.net.cn/plugin?id=30221)


# uni-icons 图标

适用于 uni-app x 蒸汽模式的字体图标组件。

组件内部DOM结构极简，只有一个 `text` 组件。通过 `type` 指定图标名称，并可直接在组件标签上设置 `class` 或 `style` 自定义颜色、字号及其他文字样式。

在web和小程序平台，内部使用了woff2字体，减少包体积。

## 用途和场景

- 替代小图片，减少图片资源
- 界面中的功能图标、状态图标
- 需要跟随文字颜色、字号变化的图标

## 使用方式

组件负责：

- 根据 `type` 渲染对应字形，未传入或取值不存在时不显示图标

使用者负责：

- 通过 `type` 指定图标名称
- 直接在组件标签上设置 `class` 或 `style` 自定义颜色、字号及其他文字样式

## 基本用法

```html
<template>
	<uni-icons type="search" />
	<uni-icons type="heart-filled" style="color: #ff5a5f; font-size: 28px;" />
</template>
```

`type` 为字符串联合类型，在 IDE 中编写 `type="..."` 时会自动提示全部可选图标名称。

### 自定义颜色和字号

组件根节点承载字形，标签上的 `class` 和 `style` 会直接作用于该节点：

```html
<template>
	<uni-icons type="heart-filled" :class="active ? 'icon-active' : 'icon-base'" />
</template>

<style>
.icon-base {
	color: #8a8f99;
	font-size: 28px;
}

.icon-active {
	color: #ff5a5f;
}
</style>
```

### 自定义字体

如需替换为自定义字体，可自行覆盖根节点的 `font-family`：

```html
<template>
	<uni-icons type="search" class="custom-icon" />
</template>

<style>
@font-face {
	font-family: CustomFont;
	src: url('/static/custom.ttf');
}

.custom-icon {
	font-family: CustomFont;
}
</style>
```

## 图标调整

图标名称和使用方式保持不变。组件优先使用当前平台支持的 uni-app x [内置图标](https://doc.dcloud.net.cn/uni-app-x/css/common/at-rules.html#uniicon)。

### 内置图标

| `type` | 内置图标 | 支持平台 |
| --- | --- | --- |
| `left` | `back` | App、Web、小程序 |
| `closeempty` | `close` | App、Web、小程序 |
| `checkmarkempty` | `success_no_circle` | App、Web、小程序 |
| `info-filled` | `info` | App、Web、小程序 |
| `search` | `search` | App、Web、小程序 |
| `checkbox` | `success circle` | App |
| `checkbox-filled` | `success` | App |
| `close` | `cancel circle` | App |
| `clear` | `clear` | App |
| `info` | `info circle` | App |
| `circle` | `circle` | App |
| `star` | `favorites` | App |
| `home` | `home` | App |
| `more-filled` | `more` | App |

### 通过 transform 实现的图标

| `type` | 基础图标 | 处理方式 |
| --- | --- | --- |
| `top`、`up` | `left` | 旋转 90° |
| `right` | `left` | 旋转 180° |
| `bottom`、`down` | `left` | 旋转 -90° |
| `plusempty` | `closeempty` | 旋转 45° |
| `plus` | `close` | 旋转 45° |
| `plus-filled` | `clear` | 旋转 45° |
| `arrow-up` | `arrow-left` | 旋转 90° |
| `arrow-right` | `arrow-left` | 旋转 180° |
| `arrow-down` | `arrow-left` | 旋转 -90° |
| `last-page`、`skip-right-line` | `first-page` | 旋转 180° |

使用字形复用，靠transform旋转显示不同的图标，可以减少字体图标库的体积。

但需注意：如果给图标设矩形或圆角矩形背景、边框，且旋转角度是45°，那么旋转时背景和边框也会跟随旋转变成菱形。
除非设成纯圆的圆角，或者外面再套一层，由外层设置圆角和边框。

## 注意事项

- 通过 `style` 设置的内联样式会覆盖组件默认样式。
- 使用全局 class 覆盖 `font-family` 时，可能需要使用 `!important`。




### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| type | IconsType | "" | Web: 5.36; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-icons&sector=miniprogram>): 5.36; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-icons&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.36<br/>Vapor: Android: 5.21; iOS: 5.21; HarmonyOS: 5.21<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 图标名称，取值范围见 icons.ts 导出的 IconsType，未传入或取值不存在时不显示图标 |

#### type 的属性描述

| 合法值 |
| :- |
| arrow-down |
| arrow-left |
| arrow-right |
| arrow-up |
| bars |
| bottom |
| camera |
| camera-filled |
| chatbubble |
| chatbubble-filled |
| checkbox |
| checkbox-filled |
| checkmarkempty |
| circle |
| circle-filled |
| clear |
| close |
| closeempty |
| cloud-upload |
| cloud-upload-filled |
| compose |
| contact |
| contact-filled |
| copy |
| down |
| download |
| eye |
| eye-filled |
| eye-slash |
| eye-slash-filled |
| first-page |
| font |
| gear |
| hand-down |
| hand-down-filled |
| hand-up |
| hand-up-filled |
| heart |
| heart-filled |
| help |
| help-filled |
| home |
| home-filled |
| images |
| images-filled |
| info |
| info-filled |
| last-page |
| left |
| list |
| location |
| location-filled |
| logout |
| map-pin |
| map-pin-ellipse |
| mic |
| mic-filled |
| micoff |
| micoff-filled |
| minus |
| minus-filled |
| more |
| more-filled |
| paperplane |
| paperplane-filled |
| person |
| person-filled |
| plus |
| plus-filled |
| plusempty |
| pulldown |
| reload |
| right |
| scan |
| search |
| share |
| sidebar |
| skip-left-line |
| skip-right-line |
| sound |
| sound-filled |
| sound-slash |
| sound-slash-filled |
| spinner-cycle |
| star |
| star-filled |
| starhalf |
| top |
| trash |
| up |
| weixin |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/icons/icons.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/icons/icons.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/icons/icons

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/icons/icons

>示例
```vue
<template>
	<text class="uni-info">图标名称保持不变，组件会根据当前平台自动选择内置字体或扩展字体，并复用可旋转的基础字形。</text>

	<view class="display-toolbar">
		<text class="display-toolbar-title">查看图标实现</text>
		<view class="display-mode">
			<text class="display-mode-text">{{ data.checked ? '实现' : '名称' }}</text>
			<switch :checked="data.checked" @change="change" />
		</view>
	</view>

	<view v-for="(group, groupIndex) in iconGroups" :key="group.title" class="icon-section">
		<text class="uni-h4">{{ group.title }}</text>
		<text class="uni-info">{{ group.description }}</text>
		<view class="icon-content">
			<view
				v-for="(item, index) in group.icons"
				:key="item.font_class"
				class="icon-item"
			>
				<uni-icons
					:type="item.font_class"
					class="uni-icon-normal"
					:class="{ 'uni-icon-normal-active': data.activeIndex == groupIndex * 1000 + index }"
					@click="switchActive(groupIndex * 1000 + index, item)"
					hover-class="uni-press-bg" hover-stay-time="70" hover-start-time="20"
					<!-- #ifdef WEB -->
					:tabindex="'0'"
					@keydown="onItemKeydown($event, groupIndex * 1000 + index, item)"
					<!-- #endif -->
				/>
				<text
					class="icon-label"
					:class="{ 'icon-label-active': data.activeIndex == groupIndex * 1000 + index }"
				>{{ data.checked ? implementationText(item) : item.font_class }}</text>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
	import { state } from '@/store/index.ts'
	import {
		builtinIconList,
		transformIconList,
		extensionIconList,
		iconType
	} from './icons_type.uts'

	type IconGroup = {
		title : string
		description : string
		icons : iconType[]
	}

	const iconGroups = [
		{
			title: '内置图标',
			description: '当前平台直接使用 uni-app x 内置的 uni-icon 字体，不额外加载对应扩展字形。',
			icons: builtinIconList
		},
		{
			title: 'Transform 与字形复用',
			description: '方向、加号和分页图标以当前平台的内置或扩展字形为基础，通过旋转得到不同外观。',
			icons: transformIconList
		},
		{
			title: '扩展字体图标',
			description: '其余没有内置来源的图标，由组件自动加载 uniicons 扩展字体。',
			icons: extensionIconList
		}
	] as IconGroup[]

	const data = reactive({
		activeIndex: -1,
		checked: false
	})

	const change = (event : UniSwitchChangeEvent) => {
		data.checked = event.detail.value
	}

	const implementationText = (item : iconType) : string => {
		const source = item.provider == 'builtin' ? '内置' : `扩展:${item.base}`
		const rotate = item.rotate == 0 ? '' : ` · ${item.rotate}°`
		return `${source} · U+${item.unicode.toUpperCase()}${rotate}`
	}

	const switchActive = (index : number, item : iconType) => {
		data.activeIndex = index
		uni.setClipboardData({
			data: data.checked ? implementationText(item) : item.font_class,
			showToast: false,
			success: () => {
				uni.showToast({
					icon: 'none',
					title: (data.checked ? '实现信息' : '图标名称') + '复制成功'
				})
			}
		})
	}

	// #ifdef WEB
	const onItemKeydown = (event : KeyboardEvent, index : number, item : iconType) : void => {
		const key = event.key as string
		if (key == 'Enter' || key == ' ') {
			event.preventDefault()
			switchActive(index, item)
		}
	}
	// #endif

	defineExpose({
		data
	})
</script>

<style>
  @import '../../../common/uni-ui-common.css';
	.uni-press-bg{
		background-color: var(--uni-pressed-bg);
		border-radius: 50%;
	}
	.uni-icon-normal {
		width: 44px;
		height: 44px;
		align-content: center;
		text-align: center;
		font-size: 24px;
		box-sizing: content-box;
		/* #ifdef WEB */
		cursor: pointer;
		outline: none;
		/* #endif */
	}
	/* #ifdef WEB */
	.uni-icon-normal:hover {
		background-color: var(--uni-hover-bg);
		border-radius: 50%;
	}
	.uni-icon-normal:focus-visible {
		box-shadow: 0 0 0 1px var(--uni-primary-focus, #007aff);
	}
	/* #endif */

	.uni-icon-normal-active {
		color: var(--uni-primary-color);
	}
	.display-toolbar {
		flex-wrap: wrap;
		margin-top: 10px;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.display-toolbar-title {
		font-size: 14px;
		color: var(--uni-secondary-text, rgba(60, 60, 67, 0.8));
	}

	.display-mode {
		flex-direction: row;
		align-items: center;
	}

	.display-mode-text {
		margin-right: 8px;
		font-size: 13px;
		color: var(--uni-secondary-text, rgba(60, 60, 67, 0.8));
	}

	.icon-section {
		margin-top: 20px;
	}

	.icon-content {
		width: 100%;
		min-width: 0;
		margin-top: 8px;
		flex-direction: row;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 4px;
	}

	.icon-item {
		width: 64px;
		align-items: center;
		justify-content: center;

	}

	.icon-label {
		word-break: break-all;
		font-size: 12px;
		text-align: center;
		color: var(--uni-secondary-text);
	}

	.icon-label-active {
		color: var(--uni-primary-color);
	}

	@media (prefers-color-scheme: dark) {

		.display-toolbar-title, .display-mode-text {
			color: var(--uni-secondary-text, rgba(255, 255, 255, 0.6));
		}
	}
</style>

```

:::


