---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-index-bar
---

## uni-index-bar

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-index-bar>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-index-bar/components/uni-index-bar>)


索引列表组件

> 本 Component 是 uni ext component，需下载插件：[uni-index-bar](https://ext.dcloud.net.cn/plugin?id=27847)


# uni-index-bar 索引列表组件

## 用途和场景

uni-index-bar 以竖排方式显示字母索引，常悬浮或固定于列表右侧。用户点击或滑动索引条上的字母时触发 `select` 事件，由使用者在事件中驱动列表滚动到对应字母的位置。

本组件为绝对定位，默认垂直居中于父容器右侧，适合城市列表、联系人列表等带字母分组的场景。

本组件包括一个气泡指示器（indicator）子组件。当用户手指触摸在索引条上的某个字母时，在触摸的字母左边悬浮显示一个水滴形气泡，箭头指向当前触摸的字母。鼠标点击场景不会出现气泡指示器。

## 使用方式（职责分工）

组件内部负责：

- 渲染竖排索引字符（`indexs` 按换行符分行）。
- 处理触摸/点击/键盘选择，并触发 `select` 事件。
- 触摸时在索引条左侧显示水滴形气泡指示器，展示当前触摸的索引字符，并可经外部样式类定制。（注意鼠标环境下不显示指示器）

使用者负责：

- 提供一个相对定位的父容器，将本组件与列表放在一起。
- 使用 `list-view` 渲染列表，并为可跳转的分组设置带 `id` 的 `list-item`。
- 在 `select` 事件中通过 `scroll-into-view` 或 `scrollTop` 驱动列表跳转。
- 按需通过外部样式类定制气泡指示器和文字样式。索引条文字样式直接在组件根上设置style或class。气泡指示器使用externalClass。

本组件不包含列表组件，必须配合 `list-view` 使用。

## 基本用法

```html
<view style="flex: 1; position: relative;">
  <list-view ref="listRef" style="flex: 1;">
    <!-- 列表内容，分组项需要有 id -->
  </list-view>
  <uni-index-bar @select="onSelect"></uni-index-bar>
</view>
```

```ts
const onSelect = (index : string) => {
  // 处理索引选择，滚动列表到对应位置
}
```

自定义索引字符，使用换行符 `\n` 分隔：

```html
<uni-index-bar :indexs="'☆\nA\nB\nC\n#'" @select="onSelect"></uni-index-bar>
```

自定义气泡指示器样式，通过外部样式类 `indicator-view-class`、`indicator-text-class`：

```html
<uni-index-bar
  indicator-view-class="custom-indicator"
  indicator-text-class="custom-indicator-text"
  @select="onSelect">
</uni-index-bar>
```

配合 `list-view` 使用的完整示例：

```html
<view style="flex: 1; position: relative;">
  <list-view ref="listRef" style="flex: 1;" :scroll-into-view="indexViewID">
    <template v-for="group in cityGroups" :key="group.index">
      <list-item :id="'idx-' + group.index" type="header">
        <view class="group-header">
          <text>{{ group.index }}</text>
        </view>
      </list-item>
      <list-item v-for="city in group.cities" :key="city.id" type="city">
        <view class="city-item">
          <text>{{ city.name }}</text>
        </view>
      </list-item>
    </template>
  </list-view>
  <uni-index-bar :indexs="indexList" @select="onSelect"></uni-index-bar>
</view>
```

```ts
const indexList = cityGroups.map((g) : string => g.index).join('\n')
const indexViewID = ref('')

const onSelect = (index : string) => {
  indexViewID.value = 'idx-' + index
}
```

## 注意事项

- 组件为绝对定位，需要放在相对定位的父容器内，否则索引条位置会基于页面定位。
- 列表中的可跳转分组需要有可作为 `scroll-into-view` 目标的 `id`。
- 在 Web 平台，索引条支持键盘操作：获得焦点后可用上下方向键切换索引，按回车或空格确认选择。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-index-bar&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-index-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.08 | 5.31 | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| indexs | string | "A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-index-bar&sector=miniprogram>): 5.08; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-index-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 索引字符列表，使用换行符 \n 分隔，每行作为一个索引项 |
| indicator-view-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-index-bar&sector=miniprogram>): 5.08; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-index-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 指示器容器的自定义样式类，触摸时显示当前索引的气泡 |
| indicator-text-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-index-bar&sector=miniprogram>): 5.08; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-index-bar&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 指示器内文字的自定义样式类 |
| @select | Event |   |   | 选择索引时触发，参数为当前选择的索引字符，类型为 string |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/index-bar/index-bar.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/index-bar/index-bar.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/index-bar/index-bar

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/index-bar/index-bar

>示例
```vue
<template>
	<view class="uni-theme-root" style="flex: 1; flex-direction: column; position: relative;">
		<!-- 控制条 -->
			<view class="control-bar">
				<button class="control-btn" @click="toggleStyle">{{ data.useCustomStyle ? '默认样式' : '自定义样式' }}</button>
				<button class="control-btn" @click="toggleIndexs">{{ data.useCustomIndexs ? '根据数据设索引' : '自定义索引' }}</button>
			</view>
			<list-view ref="listRef" style="flex: 1;" class="city-list" :scroll-into-view="data.indexViewID" :scroll-with-animation="data.scrollWithAnimation">
			<sticky-section v-for="group in cityGroups" :key="group.index" :id="'idx-' + group.index"
			<!-- #ifdef APP && VUE3-VAPOR -->
			:preload="true"
			<!-- #endif -->
			>
				<sticky-header>
					<view class="group-header">
						<text class="group-header-text">{{ group.index }}</text>
					</view>
				</sticky-header>
				<!-- 每个城市作为独立的 list-item -->
				<list-item v-for="city in group.cities" :key="city.pinyin" type="city">
					<view class="city-item">
						<text class="city-name">{{ city.name }}</text>
					</view>
				</list-item>
			</sticky-section>
		</list-view>
			<uni-index-bar
				:indexs="currentIndexs"
				:indicator-view-class="data.useCustomStyle ? 'custom-indicator' : ''"
				:indicator-text-class="data.useCustomStyle ? 'custom-indicator-text' : ''"
				:style="data.useCustomStyle ? 'color: aqua;' : ''"
				@select="onSelect">
			</uni-index-bar>
	</view>
</template>

<script lang="ts" setup>
	import { cityGroups } from './cities.ts'

	// 默认索引列表
	const defaultIndexs = cityGroups.map((g) : string => g.index).join('\n')
	// 自定义索引列表
	const customIndexs = '☆\nA\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ\n#'

	type Data = {
		useCustomStyle: boolean
		useCustomIndexs: boolean
		indexViewID: string
		scrollWithAnimation: boolean
	}

	const data = reactive<Data>({
		useCustomStyle: false,
		useCustomIndexs: false,
		indexViewID: "",
		scrollWithAnimation: false
	})

	// 当前使用的索引
	const currentIndexs = computed(() : string => data.useCustomIndexs ? customIndexs : defaultIndexs)

	const listRef = ref<UniListViewElement | null>(null)

	const toggleStyle = () => {
		data.useCustomStyle = !data.useCustomStyle
	}

	const toggleIndexs = () => {
		data.useCustomIndexs = !data.useCustomIndexs
	}

	const onSelect = (index : string) => {
		const list = listRef.value
		if (list == null) {
			return
		}
		// console.log('选择了索引：', index)
		data.scrollWithAnimation = false
		const childId = 'idx-' + index
		data.indexViewID = childId
	}

	defineExpose({
		data,
		currentIndexs,
		toggleStyle,
		toggleIndexs,
		onSelect
	})
</script>

<style>
	.control-bar {
		flex-direction: row;
		padding: 10px;
		background-color: var(--background-color, #f5f5f5);
	}

	.control-btn {
		flex: 1;
		margin: 0 5px;
		font-size: 14px;
	}

	.group-header {
		background-color: var(--background-color, #f5f5f5);
		padding-left: 16px;
		padding-top: 8px;
		padding-bottom: 8px;
	}

	.group-header-text {
		font-size: 14px;
		color: var(--text-color, #333333);
		opacity: 0.7;
		font-weight: bold;
	}

	.city-list {
		background-color: var(--list-background-color, #ffffff);
		/* scrollbar-width: thin; */
	}

	.city-item {
		padding-left: 16px;
		padding-top: 14px;
		padding-bottom: 14px;
		background-color: var(--list-background-color, #ffffff);
		border-bottom-width: 1px;
		border-bottom-color: var(--border-color, #eeeeee);
		border-bottom-style: solid;
	}

	.city-name {
		font-size: 16px;
		color: var(--text-color, #333333);
	}

	.custom-indicator {
		background-color: #007aff;
	}

	.custom-indicator-text {
		color: #ffff00;
	}
</style>

```

:::


