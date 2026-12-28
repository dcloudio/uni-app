---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-refresh-box
---

## uni-refresh-box

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-refresh-box>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-refresh-box/components/uni-refresh-box>)


自定义下拉刷新组件

> 本 Component 是 uni ext component，需下载插件：[uni-refresh-box](https://ext.dcloud.net.cn/plugin?id=27848)


# uni-refresh-box 自定义下拉刷新

## 用途和场景

用于 `scroll-view`、`list-view` 等滚动容器的自定义下拉刷新。

将它放入滚动容器的 `refresher` 插槽中，即可得到"左侧 loading 圈 + 右侧提示文字"的自定义刷新样式；也可以完全自定义刷新提示，或通过 `loading` 插槽替换整个刷新区内容。

## 使用方式（职责分工）

- 组件内部负责：根据传入的 `pullingDistance`、`refreshing` 计算当前刷新状态（下拉中 / 松手刷新 / 刷新中 / 刷新完成 / 归位），维护提示文字与 loading 旋转角度，并根据系统语言提供内置文案。
- 使用者负责：
  - 在滚动容器上开启 `refresher-enabled`、设置 `refresher-triggered`，并把本组件放入 `refresher` 插槽（插槽放在组件外层标签上，不要写在组件内部根节点上）。
  - 接管 `@refresherpulling`、`@refresherrefresh`、`@refresherrestore`、`@refresherabort`，把下拉距离和刷新状态同步给组件，并在刷新完成后把 `refreshing` 置回 `false`。
  - 按需通过 `pulling-text`、`loosing-text`、`loading-text`、`complete-text` 覆盖提示文字；不再传入时跟随系统语言，传入空字符串则不显示文字。
  - 通过外部样式类 `loading-class`、`text-class` 自定义 loading 与提示文字样式。

## 基本用法

```vue
<template>
  <scroll-view
    style="flex: 1;"
    :refresher-enabled="true"
    :refresher-triggered="refreshing1"
    refresher-default-style="none"
    :refresher-threshold="45"
    refresher-max-drag-distance="200px"
    @refresherpulling="onRefresherpulling1"
    @refresherrefresh="onRefresherrefresh1"
    @refresherrestore="onRefresherrestore1"
    @refresherabort="onRefresherabort1"
  >
    <view v-for="i in listCount1" :key="i" class="content-item">
      <text class="text">item-{{ i }}</text>
    </view>

    <uni-refresh-box
      slot="refresher"
      :pulling-distance="pullingDistance1"
      :refreshing="refreshing1"
    ></uni-refresh-box>
  </scroll-view>
</template>

<script setup lang="ts">
const listCount1 = ref(3)
const refreshing1 = ref(false)
const pullingDistance1 = ref(0)

function onRefresherpulling1(e : RefresherEvent) {
  pullingDistance1.value = e.detail.dy
}

function onRefresherrefresh1() {
  refreshing1.value = true
  setTimeout(() => {
    listCount1.value += 5
    refreshing1.value = false
  }, 1500)
}

function onRefresherrestore1() {
  pullingDistance1.value = 0
}

function onRefresherabort1() {
  pullingDistance1.value = 0
}
</script>
```

### 自定义刷新内容

通过 `loading` 插槽替换默认 loading。插槽参数 `state` 为当前刷新状态，可用于切换图标：

```vue
<uni-refresh-box
  slot="refresher"
  :pulling-distance="pullingDistance"
  :refreshing="refreshing"
>
  <template #loading="{ state }">
    <image v-if="state == 2" src="/static/loading.gif" style="width: 20px; height: 20px;" />
    <image v-else src="/static/pull.png" style="width: 20px; height: 20px;" />
  </template>
</uni-refresh-box>
```

## 注意事项

- 提示文字不传入时默认文字跟随系统语言国际化（内置中文简体、中文繁体、英文、法文、拉丁文）；传入空字符串则对应状态不显示文字。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.07 | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| pulling-distance | number | 0 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 当前下拉距离（px），通常由外部 scroll-view 的 refresher 状态传入 |
| refreshing | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否正在刷新中，外部控制；为 true 时显示 loading 动画 |
| threshold | number | 45 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 触发刷新的下拉阈值（px），下拉距离超过该值时进入“松手刷新”状态 |
| pulling-text | string | "跟随系统语言（中文简体/中文繁体/英文/法文/拉丁文）" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 下拉过程中（未达到阈值）显示的提示文字。不传时跟随系统语言内置文案；传空字符串时不显示 |
| loosing-text | string | "跟随系统语言（中文简体/中文繁体/英文/法文/拉丁文）" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 下拉超过阈值后显示的提示文字。不传时跟随系统语言内置文案；传空字符串时不显示 |
| loading-text | string | "跟随系统语言（中文简体/中文繁体/英文/法文/拉丁文）" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 刷新中显示的提示文字。不传时跟随系统语言内置文案；传空字符串时不显示 |
| complete-text | string | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 刷新完成瞬间显示的提示文字，默认不展示 |
| text-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 提示文字的自定义样式类 |
| loading-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-refresh-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-refresh-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | loading 图标的自定义样式类 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/refresh-box/refresh-box.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/refresh-box/refresh-box.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/refresh-box/refresh-box

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/refresh-box/refresh-box

>示例
```vue
<template>
	<!-- #ifdef WEB && VUE3-VAPOR -->
	<!-- TODO 等web蒸汽的scroll-view支持下拉刷新后，再恢复 -->
	<text style="color: var(--uni-system-red);width: 100%;text-align: center;">web蒸汽暂不支持组件下拉刷新</text>
	<!-- #endif -->
	<scroll-view
		class="refresh-surface"
		:refresher-enabled="true"
		:refresher-triggered="data.refreshing1"
		refresher-default-style="none"
		:refresher-threshold="45"
		refresher-max-drag-distance="200px"
		@refresherpulling="onRefresherpulling1"
		@refresherrefresh="onRefresherrefresh1"
		@refresherrestore="onRefresherrestore1"
		@refresherabort="onRefresherabort1"
	> <!-- TODO Android不支持bool属性，:refresher-enabled="true" 不能简写为 refresher-enabled -->
		<!-- 列表内容 -->
		<view v-for="i in data.listCount1" :key="i" class="content-item">
			<text class="text">item-{{ i }}</text>
		</view>

		<!-- refresher 插槽使用 uni-refresh-box 组件 -->
		<uni-refresh-box
			slot="refresher"
			:pulling-distance="data.pullingDistance1"
			:refreshing="data.refreshing1"
		></uni-refresh-box> <!-- TODO web只认在组件外层使用slot="refresher"，不支持组件内根元素使用-->
	</scroll-view>
	<text class="uni-h4">样式定制和竖排提示</text>
	<scroll-view
		class="refresh-surface"
		:refresher-enabled="true"
		:refresher-triggered="data.refreshing2"
		refresher-default-style="none"
		:refresher-threshold="45"
		refresher-max-drag-distance="200px"
		@refresherpulling="onRefresherpulling2"
		@refresherrefresh="onRefresherrefresh2"
		@refresherrestore="onRefresherrestore2"
		@refresherabort="onRefresherabort2"
	>
		<!-- 列表内容 -->
		<view v-for="i in data.listCount2" :key="i" class="content-item">
			<text class="text">item-{{ i }}</text>
		</view>

		<!-- refresher 插槽使用 uni-refresh-box 组件 -->
		<uni-refresh-box
			slot="refresher"
			:pulling-distance="data.pullingDistance2"
			:refreshing="data.refreshing2"
			loading-class="custom-loading"
			text-class="custom-text"
			style="flex-direction: column;height: 46px;padding-top: 6px;"
			pulling-text="继续下拉可刷新"
			loosing-text="释放后会刷新"
			loading-text="奋力加载中..."
		></uni-refresh-box>
	</scroll-view>
	<text class="uni-h4">slot自定义下拉图标</text>
	<scroll-view
		class="refresh-surface"
		:refresher-enabled="true"
		:refresher-triggered="data.refreshing3"
		refresher-default-style="none"
		:refresher-threshold="45"
		refresher-max-drag-distance="200px"
		@refresherpulling="onRefresherpulling3"
		@refresherrefresh="onRefresherrefresh3"
		@refresherrestore="onRefresherrestore3"
		@refresherabort="onRefresherabort3"
	>
		<!-- 列表内容 -->
		<view v-for="i in data.listCount3" :key="i" class="content-item">
			<text class="text">item-{{ i }}</text>
		</view>

		<!-- refresher 插槽使用 uni-refresh-box 组件 -->
		<uni-refresh-box
			slot="refresher"
			:pulling-distance="data.pullingDistance3"
			:refreshing="data.refreshing3"
		>
			<template #loading="{ state }">
				<image
					v-if="state == 2"
					src="https://web-ext-storage.dcloud.net.cn/hello-uni-app-x/refresh-box-run.gif"
					style="width: 20px; height: 20px;"
				/> <!-- 刷新中的动图-->
				<image
					v-else
					src="https://web-ext-storage.dcloud.net.cn/hello-uni-app-x/refresh-box-run.gif"
					style="width: 20px; height: 20px;"
				/> <!-- 非刷新中的图，可以和刷新中的图是一张，也可以分开-->
			</template>
			<!-- <image src="https://web-ext-storage.dcloud.net.cn/hello-uni-app-x/refresh-box-run.gif" style="width:20px;height:20px;"></image> -->
		</uni-refresh-box>
	</scroll-view>
	<text class="uni-h4">无文字，纯loading</text>
	<scroll-view
		class="refresh-surface"
		:refresher-enabled="true"
		:refresher-triggered="data.refreshing4"
		refresher-default-style="none"
		:refresher-threshold="45"
		refresher-max-drag-distance="200px"
		@refresherpulling="onRefresherpulling4"
		@refresherrefresh="onRefresherrefresh4"
		@refresherrestore="onRefresherrestore4"
		@refresherabort="onRefresherabort4"
	>
		<!-- 列表内容 -->
		<view v-for="i in data.listCount4" :key="i" class="content-item">
			<text class="text">item-{{ i }}</text>
		</view>

		<!-- refresher 插槽使用 uni-refresh-box 组件 -->
		<uni-refresh-box
			slot="refresher"
			:pulling-distance="data.pullingDistance4"
			:refreshing="data.refreshing4"
			pulling-text=""
			loosing-text=""
			loading-text=""
			loading-class="loading-big-font"
		></uni-refresh-box>
	</scroll-view>
</template>

<script setup lang="ts">
type Data = {
  listCount1: number
  refreshing1: boolean
  pullingDistance1: number
  listCount2: number
  refreshing2: boolean
  pullingDistance2: number
  listCount3: number
  refreshing3: boolean
  pullingDistance3: number
  listCount4: number
  refreshing4: boolean
  pullingDistance4: number
}

const data = reactive<Data>({
  listCount1: 3,
  refreshing1: false,
  pullingDistance1: 0,
  listCount2: 3,
  refreshing2: false,
  pullingDistance2: 0,
  listCount3: 3,
  refreshing3: false,
  pullingDistance3: 0,
  listCount4: 3,
  refreshing4: false,
  pullingDistance4: 0
})

function onRefresherpulling1(e: RefresherEvent) {
  data.pullingDistance1 = e.detail.dy
}

function onRefresherrefresh1() {
  data.refreshing1 = true
  console.log('列表1 触发刷新')
  setTimeout(() => {
    data.listCount1 += 5
    data.refreshing1 = false
    console.log('列表1 刷新完成')
  }, 1500)
}

function onRefresherrestore1() {
  data.pullingDistance1 = 0
}

function onRefresherabort1() {
  data.pullingDistance1 = 0
}

function onRefresherpulling2(e: RefresherEvent) {
  data.pullingDistance2 = e.detail.dy
}

function onRefresherrefresh2() {
  data.refreshing2 = true
  console.log('列表2 触发刷新')
  setTimeout(() => {
    data.listCount2 += 5
    data.refreshing2 = false
    console.log('列表2 刷新完成')
  }, 1500)
}

function onRefresherrestore2() {
  data.pullingDistance2 = 0
}

function onRefresherabort2() {
  data.pullingDistance2 = 0
}

function onRefresherpulling3(e: RefresherEvent) {
  data.pullingDistance3 = e.detail.dy
}

function onRefresherrefresh3() {
  data.refreshing3 = true
  console.log('列表3 触发刷新')
  setTimeout(() => {
    data.listCount3 += 5
    data.refreshing3 = false
    console.log('列表3 刷新完成')
  }, 1500)
}

function onRefresherrestore3() {
  data.pullingDistance3 = 0
}

function onRefresherabort3() {
  data.pullingDistance3 = 0
}

function onRefresherpulling4(e: RefresherEvent) {
  data.pullingDistance4 = e.detail.dy
}

function onRefresherrefresh4() {
  data.refreshing4 = true
  console.log('列表4 触发刷新')
  setTimeout(() => {
    data.listCount4 += 5
    data.refreshing4 = false
    console.log('列表4 刷新完成')
  }, 1500)
}

function onRefresherrestore4() {
  data.pullingDistance4 = 0
}

function onRefresherabort4() {
  data.pullingDistance4 = 0
}

defineExpose({
  data
})
</script>

<style>
  @import '../../../common/uni-ui-common.css';
.refresh-surface {
	flex: 1;
  background-color: var(--uni-card-bg, #f2f2f7);
}

.content-item {
  margin: 5px 10px;
}
.text {
  font-size: 14px;
}

.custom-loading{
	border-color: var(--uni-primary-color, #007aff);
	width: 20px;
	height: 20px;
}
.custom-text{
	color: var(--uni-primary-color, #007aff);
	margin-top: 5px;
}

.loading-big-font{
	width: 24px;
	height: 24px;
}

@media (prefers-color-scheme: dark) {
  .refresh-surface {
    background-color: var(--uni-secondary-bg, #222222);
  }

  .custom-loading{
    border-color: var(--uni-primary-color, #409cff);
  }

  .custom-text {
    color: var(--uni-primary-color, #409cff);
  }
}
</style>

```

:::


