<!-- ## checkbox -->

## checkbox

[issues](<https://issues.dcloud.net.cn/?mid=component.form-component.checkbox.checkbox>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-form/components/checkbox>)


> 组件类型：UniCheckboxElement 

 多选项。在1组check-group中可选择多个


### 兼容性 <Help />
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 3.9 | 4.11 | 4.61 |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| disabled | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 是否禁用 |
| value | string |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 表单的控件名称，作为键值对的一部分与表单(form组件)一同提交 |
| checked | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 当前是否选中，可用来设置默认选中 |
| background-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "#ffffff" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | checkbox默认的背景颜色 |
| border-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "#d1d1d1" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | checkbox默认的边框颜色 |
| active-background-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "#ffffff" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | checkbox选中时的背景颜色 |
| active-border-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "#d1d1d1" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | checkbox选中时的边框颜色 |
| fore-color | string([string.ColorString](/uts/data-type.md#ide-string)) | "#007aff" | Web: 4.18; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 4.18; iOS: 4.18; HarmonyOS: 4.61 | checkbox的图标颜色，优先级大于color属性 |
| checkbox-class | string([string.ClassString](/uts/data-type.md#ide-string)) |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 复选框未选中的类名 |
| checkbox-active-class | string([string.ClassString](/uts/data-type.md#ide-string)) |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 复选框选中的类名 |
| ~~color~~ | string([string.ColorString](/uts/data-type.md#ide-string)) | "#007aff" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | checkbox 的颜色，同css的color |
| ~~icon-color~~ | string([string.ColorString](/uts/data-type.md#ide-string)) | "#007aff" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | checkbox的图标颜色，优先级大于color属性 (使用foreColor替代) |
| ~~icon-class~~ | string([string.ClassString](/uts/data-type.md#ide-string)) |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 复选框图标区域的公共类名 |







### 支付宝小程序注意事项

支付宝小程序不支持将文本或 `text` 组件放在 `checkbox` 组件内部。选项文本应与 `checkbox` 作为同级节点放置，通常可使用 `label` 包裹同级的 `checkbox` 和文本。

### 暗黑模式

HBuilderX 5.25 起，App 蒸汽模式下的 `checkbox` 默认样式支持暗黑模式。

HBuilderX 5.41 起，`checkbox` 的默认背景色在浅色模式下为 `#e9e9e9`，在暗黑模式下为 `#343434`。暗黑模式下，选中时的图标颜色由 `#007aff` 改为 `#409cff`。

暗黑模式下，默认边框色为 `#656565`。禁用时，边框色为 `#373737`，图标颜色为 `#656565`。

### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/checkbox/checkbox.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/checkbox/checkbox.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/checkbox/checkbox

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/checkbox/checkbox

>示例
```vue
<script setup lang="ts">
	type ItemType = {
		value: string
		name: string
		checked: boolean
	}

	type DataType = {
		// #ifdef VUE3-VAPOR && !MP
		modelValues: string[];
		// #endif
		items: ItemType[];
		testEvent: boolean;
		text: string;
		wrapText: string;
		value: string[];
		customCheckboxValues: string[];
		disabled: boolean;
		checked: boolean;
		color: string;
		iconColor: string;
		foreColor: string;
		checked_boolean: boolean;
		disabled_boolean: boolean;
		color_input: string;
		backgroundColor_input: string;
		borderColor_input: string;
		activeBackgroundColor_input: string;
		activeBorderColor_input: string;
		iconColor_input: string;
		foreColor_input: string;
	}
	// 使用reactive避免ref数据在自动化测试中无法访问
	const data = reactive({
		// #ifdef VUE3-VAPOR && !MP
		modelValues: ['A'],
		// #endif
		items: [
			{
				value: 'CHN',
				name: '中国',
				checked: true,
			},
			{
				value: 'USA',
				name: '美国',
				checked: false,
			},
			{
				value: 'BRA',
				name: '巴西',
				checked: false,
			},
			{
				value: 'JPN',
				name: '日本',
				checked: false,
			},
			{
				value: 'ENG',
				name: '英国',
				checked: false,
			},
			{
				value: 'FRA',
				name: '法国',
				checked: false,
			},
		],
		testEvent: false,
		text: '未选中',
		wrapText: 'uni-app x，终极跨平台方案 uts，大一统语言',
		value: [],
		customCheckboxValues: [],
		disabled: true,
		checked: true,
		color: '#007aff',
		iconColor: '#211cfe',
		foreColor: '#ff0000',
		// 组件属性 autotest
		checked_boolean: false,
		disabled_boolean: false,
		color_input: "#007aff",
		backgroundColor_input: "#ffffff",
		borderColor_input: "#d1d1d1",
		activeBackgroundColor_input: "#ffffff",
		activeBorderColor_input: "#d1d1d1",
		iconColor_input: "#007aff",
		foreColor_input: '#ff0000'
	} as DataType)

	// #ifdef WEB && VUE3-VAPOR
	data.color = data.foreColor
	// #endif

	const checkboxChange = (e: UniCheckboxGroupChangeEvent) => {
		// 自动化测试
		data.testEvent = e.type == 'change' && e.target?.uniTagName == 'CHECKBOX-GROUP'

		const selectedNames: string[] = []
		data.items.forEach((item) => {
			if (e.detail.value.includes(item.value)) {
				selectedNames.push(item.name)
			}
		})
		uni.showToast({
			icon: 'none',
			title: '当前选中:' + selectedNames.join(','),
		})
	}

	const testChange = (e: UniCheckboxGroupChangeEvent) => {
		data.value = e.detail.value
	}

	const customCheckboxChange = (e: UniCheckboxGroupChangeEvent) => {
		data.customCheckboxValues = e.detail.value
	}

	const checkbox_click = () => {
		console.log("组件被点击时触发")
	}

	const checkbox_touchstart = () => {
		console.log("手指触摸动作开始")
	}

	const checkbox_touchmove = () => {
		console.log("手指触摸后移动")
	}

	const checkbox_touchcancel = () => {
		console.log("手指触摸动作被打断，如来电提醒，弹窗")
	}

	const checkbox_touchend = () => {
		console.log("手指触摸动作结束")
	}

	const checkbox_tap = () => {
		console.log("手指触摸后马上离开")
	}

	const checkbox_longpress = () => {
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

	const confirm_foreColor_input = (value: string) => {
		data.foreColor_input = value
	}

	// #ifdef VUE3-VAPOR && !MP
	const resetModelValue = () => {
		data.modelValues = ['A']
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
			<checkbox :disabled="data.disabled_boolean" :checked="data.checked_boolean" :color="data.color_input"
				:iconColor="data.iconColor_input" :foreColor="data.foreColor_input" :backgroundColor="data.backgroundColor_input"
				:borderColor="data.borderColor_input" :activeBackgroundColor="data.activeBackgroundColor_input"
				:activeBorderColor="data.activeBorderColor_input" @click="checkbox_click" @touchstart="checkbox_touchstart"
				@touchmove="checkbox_touchmove" @touchcancel="checkbox_touchcancel" @touchend="checkbox_touchend"
				@tap="checkbox_tap" @longpress="checkbox_longpress" />
			<text class="control-row-text">uni-app-x</text>
		</view>
	</view>

	<scroll-view style="flex: 1">
		<view class="content">
			<page-head title="组件属性"></page-head>
			<boolean-data :value="false" title="当前是否选中，可用来设置默认选中" @change="change_checked_boolean"></boolean-data>
			<boolean-data :value="false" title="是否禁用" @change="change_disabled_boolean"></boolean-data>
			<input-data defaultValue="#007aff" title="checkbox的颜色" type="text" @confirm="confirm_color_input"></input-data>
		</view>

		<view>
			<page-head title="默认及使用"></page-head>
			<view class="uni-padding-wrap uni-common-mt">
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text"> 默认样式 </text>
				</view>
				<view>
					<checkbox-group class="uni-row checkbox-group" @change="testChange" style="flex-wrap: wrap">
						<view style="margin-right: 15px" class="checkbox">
							<checkbox class="cb" value="cb" :checked="data.checked" :color="data.color" :iconColor="data.iconColor"
								:foreColor="data.foreColor">选中</checkbox>
							<!-- #ifdef MP-ALIPAY -->
							<text>选中</text>
							<!-- #endif -->
						</view>
						<view style="margin-right: 15px" class="checkbox">
							<checkbox class="cb1" value="cb1">{{ data.text }}</checkbox>
							<!-- #ifdef MP-ALIPAY -->
							<text>{{ data.text }}</text>
							<!-- #endif -->
						</view>
						<view class="checkbox">
							<checkbox class="cb2" value="cb2" :disabled="data.disabled">禁用</checkbox>
							<!-- #ifdef MP_ALIPAY -->
							<text>禁用</text>
							<!-- #endif -->
						</view>
						<view style="margin-top: 10px" class="checkbox cb3">
							<checkbox value="cb3" />
							<text>{{ data.wrapText }}</text>
						</view>
					</checkbox-group>
				</view>
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text"> 不同颜色和尺寸的checkbox </text>
				</view>
				<view>
					<checkbox-group class="uni-row checkbox-group">
						<!-- #ifdef !VUE3-VAPOR || (VUE3-VAPOR && MP) -->
						<view style="transform: scale(0.7); margin-right: 15px" class="checkbox">
							<checkbox value="cb1" :checked="true" color="#FFCC33" />
							<text>选中</text>
						</view>
						<view style="transform: scale(0.7)" class="checkbox">
							<checkbox value="cb" color="#FFCC33" />
							<text>未选中</text>
						</view>
						<!-- #endif -->

						<!-- #ifdef VUE3-VAPOR && !MP -->
						<view style="transform: scale(0.7); margin-right: 15px" class="checkbox">
							<checkbox value="cb1" :checked="true" icon-class="custom-icon" />
							<text>选中</text>
						</view>
						<view style="transform: scale(0.7)" class="checkbox">
							<checkbox value="cb" icon-class="custom-icon" />
							<text>未选中</text>
						</view>
						<!-- #endif -->
					</checkbox-group>
				</view>
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text"> 两端对齐样式测试 </text>
				</view>
				<view>
					<checkbox-group class="uni-row checkbox-group">
						<view class="justify-test">
							<checkbox />
							<text>justify-content样式测试</text>
						</view>
					</checkbox-group>
				</view>
			</view>

			<!-- #ifdef VUE3-VAPOR && !MP -->
			<view class="uni-padding-wrap">
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text"> 自定义 checkbox </text>
				</view>
				<checkbox-group class="uni-row checkbox-group" @change="customCheckboxChange">
					<checkbox checkbox-class="custom-checkbox" checkbox-active-class="custom-checkbox-active"
						value="custom" id="checkbox-vapor"> 自定义 checkbox </checkbox>
				</checkbox-group>
			</view>

			<view class="uni-padding-wrap">
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text">v-model 双向绑定</text>
				</view>
				<checkbox-group class="uni-row checkbox-group" v-model="data.modelValues">
					<checkbox id="checkbox-model-a" value="A" style="margin-right: 15px;">选项 A</checkbox>
					<checkbox id="checkbox-model-b" value="B">选项 B</checkbox>
				</checkbox-group>
				<text id="checkbox-model-value" style="margin-top: 8px;">当前绑定值：{{ data.modelValues.length == 0 ? '无' : data.modelValues.join('、') }}</text>
			</view>
			<!-- #endif -->

			<view class="uni-padding-wrap">
				<view class="uni-title uni-common-mt">
					<text class="uni-title-text"> 推荐展示样式 </text>
				</view>
			</view>
			<view class="uni-list uni-common-pl">
				<checkbox-group @change="checkboxChange" class="checkbox-group" id="trigger-change">
					<view class="uni-list-cell uni-list-cell-pd checkbox" v-for="(item, index) in data.items"
						:key="item.value" :class="[
              index < data.items.length - 1 ? 'uni-list-cell-line' : '',
            ]">
						<checkbox :class="'checkbox-item-' + index" :value="item.value" :checked="item.checked" />
						<text>{{ item.name }}</text>
					</view>
				</checkbox-group>
			</view>
		</view>

		<!-- #ifndef MP-ALIPAY -->
		<!-- #ifdef !VUE3-VAPOR || (VUE3-VAPOR && MP) -->
		<view>
			<input-data defaultValue="#ffffff" title="checkbox默认的背景颜色" type="text"
				@confirm="confirm_backgroundColor_input"></input-data>
			<input-data defaultValue="#d1d1d1" title="checkbox默认的边框颜色" type="text"
				@confirm="confirm_borderColor_input"></input-data>
			<input-data defaultValue="#ffffff" title="checkbox选中时的背景颜色" type="text"
				@confirm="confirm_activeBackgroundColor_input"></input-data>
			<input-data defaultValue="#d1d1d1" title="checkbox选中时的边框颜色" type="text"
				@confirm="confirm_activeBorderColor_input"></input-data>
			<input-data defaultValue="#007aff" title="iconColor: checkbox的图标颜色，优先级大于color属性" type="text"
				@confirm="confirm_iconColor_input"></input-data>
			<input-data defaultValue="#ff0000" title="foreColor: checkbox的图标颜色，优先级大于color属性" type="text"
				@confirm="confirm_foreColor_input"></input-data>
		</view>
		<!-- #endif -->
		<!-- #endif -->

		<!-- #ifdef APP && VUE3-VAPOR -->
			<navigator class="uni-common-mb" url="/pages/template/checkbox-200/checkbox-200">
				<button class="uni-common-mt">组件性能测试</button>
			</navigator>
		<!-- #endif -->
	</scroll-view>
</template>

<style>
	.main {
		max-height: 250px;
		padding: 5px 0;
		border-bottom: 1px solid rgba(0, 0, 0, 0.06);
		flex-direction: row;
		justify-content: center;
	}

	.uni-list-cell {
		justify-content: flex-start;
	}

	.checkbox,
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

	/* #ifdef VUE3-VAPOR && !MP */
	.custom-icon {
		color: #FFCC33;
	}

	.custom-checkbox {
		background-color: #e1e1e180;
		border-color: #ffffff;
	}
	.custom-checkbox-active {
		background-color: #cce8ff;
		border-color: #007aff;
	}
	/* #endif */
</style>

```

:::

### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/checkbox.html#checkbox)

