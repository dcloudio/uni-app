<!-- ## radio -->

## radio

[issues](<https://issues.dcloud.net.cn/?mid=component.form-component.radio.radio>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-form/components/radio>)


> 组件类型：UniRadioElement 

 单选项。在1组radio-group中只能选中1个


### 兼容性 <Help />
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 3.9 | 4.11 | 4.61 |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| disabled | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 是否禁用 |
| value | string |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 表单的控件名称，作为键值对的一部分与表单(form组件)一同提交 |
| checked | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 当前是否选中，可用来设置默认选中 |
| background-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "#ffffff" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | radio默认的背景颜色 |
| border-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "#d1d1d1" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | radio默认的边框颜色 |
| active-background-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "#007AFF" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | radio选中时的背景颜色，优先级大于color属性 |
| active-border-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | radio选中时的边框颜色 |
| fore-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "#ffffff" | Web: 4.18; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 4.18; iOS: 4.18; HarmonyOS: 4.18 | radio的图标颜色 |
| radio-class | string([string.ClassString](/uts/data-type.md#ide-string)) |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 单选框未选中的类名 |
| radio-active-class | string([string.ClassString](/uts/data-type.md#ide-string)) |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 单选框选中的类名 |
| ~~color~~ | string([string.ColorString](/uts/data-type.md#ide-string)) | "#007AFF" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | radio 的颜色，同css的color |
| ~~icon-color~~ | string([string.ColorString](/uts/data-type.md#ide-string)) | "#ffffff" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | radio的图标颜色 (使用foreColor替代) |
| ~~icon-class~~ | string([string.ClassString](/uts/data-type.md#ide-string)) |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 单选框图标区域的公共类名 |







### 注意事项

- Web 和 App 蒸汽模式，单选圆圈默认有 `5px` 的右外边距，用于与右侧文字留出间隔。当 `radio` 与选项文字作为同级节点上下排列时，这段外边距会使圆圈看起来偏左。要让圆心与文字的水平中心对齐，请在纵向排列的父容器上设置 `align-items: center`，并在 `radio` 上设置 `margin-right: 0`。
- 支付宝小程序不支持将文本或 `text` 组件放在 `radio` 组件内部。选项文本应与 `radio` 作为同级节点放置，通常可使用 `label` 包裹同级的 `radio` 和文本。

### 暗黑模式

HBuilderX 5.25 起，App 蒸汽模式下的 `radio` 默认样式支持暗黑模式。

HBuilderX 5.41 起，`radio` 未选中时的默认背景色在浅色模式下为 `#e9e9e9`，在暗黑模式下为 `#343434`。暗黑模式下，选中时的背景色和边框色均由 `#007aff` 改为 `#409cff`，图标颜色仍为 `#ffffff`。

暗黑模式下，未选中时的边框色为 `#656565`。禁用时，边框色为 `#373737`，图标颜色为 `#656565`。

### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/radio/radio.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/radio/radio.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/radio/radio

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/radio/radio

>示例
```vue
<script setup lang="ts">
	type ItemType = {
		value: string
		name: string
	}

	type DataType = {
		// #ifdef VUE3-VAPOR && !MP
		modelValue: string;
		// #endif
		items: ItemType[];
		current: number;
		eventTest: boolean;
		value: string;
		text: string;
		wrapText: string;
		disabled: boolean;
		checked: boolean;
		color: string;
		checked_boolean: boolean;
		disabled_boolean: boolean;
		color_input: string;
		backgroundColor_input: string;
		borderColor_input: string;
		activeBackgroundColor_input: string;
		activeBorderColor_input: string;
		iconColor_input: string;
	}
	// 使用reactive避免ref数据在自动化测试中无法访问
	const data = reactive({
		// #ifdef VUE3-VAPOR && !MP
		modelValue: 'A',
		// #endif
		items: [
			{
				value: 'CHN',
				name: '中国',
			},
			{
				value: 'USA',
				name: '美国',
			},

			{
				value: 'BRA',
				name: '巴西',
			},
			{
				value: 'JPN',
				name: '日本',
			},
			{
				value: 'ENG',
				name: '英国',
			},
			{
				value: 'FRA',
				name: '法国',
			},
		],
		current: 0,
		eventTest: false,
		value: '',
		text: '未选中',
		wrapText: 'uni-app x，终极跨平台方案 uts，大一统语言',
		disabled: true,
		checked: true,
		color: '#007aff',
		// 组件属性 autotest
		checked_boolean: false,
		disabled_boolean: false,
		color_input: "#007AFF",
		backgroundColor_input: "#ffffff",
		borderColor_input: "#d1d1d1",
		activeBackgroundColor_input: "#007AFF",
		activeBorderColor_input: "",
		iconColor_input: "#ffffff"
	} as DataType)

	const radioChange = (e: UniRadioGroupChangeEvent) => {
		// 自动化测试
		console.log('test: radio event detail', e.target?.uniTagName, e.type)
		data.eventTest = e.type == 'change' && e.target?.uniTagName == 'RADIO-GROUP'

		const selected = data.items.find((item): boolean => {
			return item.value == e.detail.value
		})
		uni.showToast({
			icon: 'none',
			title: '当前选中:' + selected?.name,
		})
	}

	const testChange = (e: UniRadioGroupChangeEvent) => {
		data.value = e.detail.value
	}

	const radio_click = () => {
		console.log("组件被点击时触发")
	}

	const radio_touchstart = () => {
		console.log("手指触摸动作开始")
	}

	const radio_touchmove = () => {
		console.log("手指触摸后移动")
	}

	const radio_touchcancel = () => {
		console.log("手指触摸动作被打断，如来电提醒，弹窗")
	}

	const radio_touchend = () => {
		console.log("手指触摸动作结束")
	}

	const radio_tap = () => {
		console.log("手指触摸后马上离开")
	}

	const radio_longpress = () => {
		console.log("如果一个组件被绑定了 longpress 事件，那么当用户长按这个组件时，该事件将会被触发。")
	}

	const change_checked_boolean = (checked: boolean) => {
		data.checked_boolean = checked
	}

	const change_disabled_boolean = (checked: boolean) => {
		data.disabled_boolean = checked
	}

	const confirm_color_input = (value: string) => {
		data.color_input = value
	}

	const confirm_backgroundColor_input = (value: string) => {
		data.backgroundColor_input = value
	}

	const confirm_borderColor_input = (value: string) => {
		data.borderColor_input = value
	}

	const confirm_activeBackgroundColor_input = (value: string) => {
		data.activeBackgroundColor_input = value
	}

	const confirm_activeBorderColor_input = (value: string) => {
		data.activeBorderColor_input = value
	}

	const confirm_iconColor_input = (value: string) => {
		data.iconColor_input = value
	}

	// #ifdef VUE3-VAPOR && !MP
	const resetModelValue = () => {
		data.modelValue = 'A'
	}
	// #endif

	defineExpose({
		// #ifdef VUE3-VAPOR && !MP
		resetModelValue,
		// #endif
		data
	})
</script>

<template>
	<view class="main">
		<view class="control-row">
			<radio :disabled="data.disabled_boolean" :checked="data.checked_boolean" :color="data.color_input"
				:backgroundColor="data.backgroundColor_input" :borderColor="data.borderColor_input"
				:activeBackgroundColor="data.activeBackgroundColor_input" :activeBorderColor="data.activeBorderColor_input"
				:iconColor="data.iconColor_input" @click="radio_click" @touchstart="radio_touchstart" @touchmove="radio_touchmove"
				@touchcancel="radio_touchcancel" @touchend="radio_touchend" @tap="radio_tap" @longpress="radio_longpress" />
			<text class="control-row-text">uni-app-x</text>
		</view>
	</view>

	<scroll-view style="flex: 1">
		<view class="content">
			<page-head title="组件属性"></page-head>
			<boolean-data :value="false" title="<radio/> 当前是否选中" @change="change_checked_boolean"></boolean-data>
			<boolean-data :value="false" title="是否禁用" @change="change_disabled_boolean"></boolean-data>
			<input-data defaultValue="#007AFF" title="radio的颜色" type="text" @confirm="confirm_color_input"></input-data>
		</view>

		<view>
			<page-head title="默认及使用"></page-head>
			<view class="uni-padding-wrap">
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text"> 默认样式 </text>
				</view>
				<radio-group class="uni-row radio-group" @change="testChange" style="flex-wrap: wrap">
					<view style="margin-right: 15px" class="radio">
						<radio class="r" id="trigger-change" value="r" :checked="data.checked" :color="data.color">选中</radio>
						<!-- #ifdef MP-ALIPAY -->
						<text>选中</text>
						<!-- #endif -->
					</view>
					<view style="margin-right: 15px" class="radio">
						<radio class="r1" value="r1">{{ data.text }}</radio>
						<!-- #ifdef MP-ALIPAY -->
						<text>{{ data.text }}</text>
						<!-- #endif -->
					</view>
					<view class="radio">
						<radio class="r2" value="r2" :disabled="data.disabled">禁用</radio>
						<!-- #ifdef MP-ALIPAY -->
						<text>禁用</text>
						<!-- #endif -->
					</view>
					<view class="radio r3" style="margin-top: 10px">
						<radio value="r3" />
						<text>{{ data.wrapText }}</text>
					</view>
				</radio-group>
			</view>

			<view class="uni-padding-wrap">
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text"> 不同颜色和尺寸的radio </text>
				</view>
				<radio-group class="uni-row radio-group">
					<!-- #ifdef !VUE3-VAPOR || (VUE3-VAPOR && MP) -->
					<view style="transform: scale(0.7); margin-right: 15px" class="radio">
						<radio value="r1" :checked="true" foreColor="#FFCC33"
							<!-- #ifdef MP -->
              color="#FFCC33"
              <!-- #endif -->
            />
            <text>选中</text>
					</view>
					<view style="transform: scale(0.7)" class="radio"><radio value="r2" color="#FFCC33" /><text>未选中</text></view>
					<!-- #endif -->
					<!-- #ifdef VUE3-VAPOR && !MP -->
					<view style="transform: scale(0.7); margin-right: 15px" class="radio">
						<radio value="r1" :checked="true" radio-active-class="radio-active" />
						<text>选中</text>
					</view>
					<view style="transform: scale(0.7)" class="radio"><radio value="r2" id="radio-vapor" radio-class="custom-radio" radio-active-class="radio-active" /><text>未选中</text></view>
					<!-- #endif -->
				</radio-group>
			</view>


			<view class="uni-padding-wrap">
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text"> 两端对齐样式测试 </text>
				</view>
				<radio-group class="uni-row radio-group">
					<view class="justify-test"><radio /><text>justify-content样式测试</text></view>
				</radio-group>
			</view>

			<!-- #ifdef VUE3-VAPOR && !MP -->
			<view class="uni-padding-wrap">
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text">v-model 双向绑定</text>
				</view>
				<radio-group class="uni-row radio-group" v-model="data.modelValue">
					<radio id="radio-model-a" value="A" style="margin-right: 15px;">选项 A</radio>
					<radio id="radio-model-b" value="B">选项 B</radio>
				</radio-group>
				<text id="radio-model-value" style="margin-top: 8px;">当前绑定值：{{ data.modelValue }}</text>
			</view>
			<!-- #endif -->

			<view class="uni-padding-wrap">
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text"> 推荐展示样式 </text>
				</view>
			</view>
			<view class="uni-list uni-common-pl">
				<radio-group id="recommend-radio-group" @change="radioChange" class="radio-group">
					<view class="uni-list-cell uni-list-cell-pd radio" v-for="(item, index) in data.items" :key="item.value"
						:class="index < data.items.length - 1 ? 'uni-list-cell-line' : ''">
						<radio class="recommend" :value="item.value" :checked="index === data.current" />
						<text>{{ item.name }}</text>
					</view>
				</radio-group>
			</view>
		</view>

		<!-- #ifndef MP-ALIPAY -->
		<!-- #ifdef !VUE3-VAPOR || (VUE3-VAPOR && MP) -->
		<view>
			<input-data defaultValue="#ffffff" title="radio默认的背景颜色" type="text"
				@confirm="confirm_backgroundColor_input"></input-data>
			<input-data defaultValue="#d1d1d1" title="radio默认的边框颜色" type="text"
				@confirm="confirm_borderColor_input"></input-data>
			<input-data defaultValue="#007AFF" title="radio选中时的背景颜色，优先级大于color属性" type="text"
				@confirm="confirm_activeBackgroundColor_input"></input-data>
			<input-data defaultValue="" title="radio选中时的边框颜色" type="text"
				@confirm="confirm_activeBorderColor_input"></input-data>
			<input-data defaultValue="#ffffff" title="radio的图标颜色" type="text" @confirm="confirm_iconColor_input"></input-data>
		</view>
		<!-- #endif -->
		<!-- #endif -->

		<!-- #ifdef APP && VUE3-VAPOR -->
			<navigator class="uni-common-mb" url="/pages/template/radio-200/radio-200">
				<button class="uni-common-mt">组件性能测试</button>
			</navigator>
		<!-- #endif -->
	</scroll-view>
</template>

<style>
	.main {
		max-height: 250px;
		padding: 5px 0;
		border-bottom: 1px solid var(--border-color, rgba(0, 0, 0, 0.06));
		flex-direction: row;
		justify-content: center;
	}

	.uni-list-cell {
		justify-content: flex-start;
	}

	.radio,
	.control-row {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.control-row-text {
		margin-left: 5px;
	}

	.justify-test {
		display: flex;
		flex-direction: row;
		align-items: center;
		width: 100%;
		justify-content: space-between;
	}

	.radio {
		color: var(--text-color, #333333);
	}

	/* #ifdef VUE3-VAPOR && !MP */
	.radio-active {
		background-color: #FFCC33;
		border-color: #FFCC33;
	}
	/* #endif */
.custom-radio { border-width: 5px; }
</style>

```

:::

### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/radio.html#radio)

