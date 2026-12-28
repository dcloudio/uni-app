<!-- ## label -->

## label

[issues](<https://issues.dcloud.net.cn/?mid=component.form-component.label>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-form/components/label>)


用来改进表单组件的可用性，使用for属性找到对应的id，或者将控件放在该标签下，当点击时，就会触发对应的控件


### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/label.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=label&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.21 | 5.11 | 4.71 |
| VDOM |  |  |  | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |  |


App平台VDOM模式可以用view加事件来替代label。

### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| disabled | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/label.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=label&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; HarmonyOS: 4.71<br/>Vapor: Android: 5.21; iOS: 5.11<br/>VDOM: Android: x; iOS: x | 是否禁用 |
| for | string |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/label.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=label&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; HarmonyOS: 4.71<br/>Vapor: Android: 5.21; iOS: 5.11<br/>VDOM: Android: x; iOS: x | 绑定控件的 id |







### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/label/label.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/label/label.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/label/label

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/label/label

>示例
```vue
<template>
		<page-head :title="data.title"></page-head>
		<view class="uni-common-mt">
			<view class="uni-form-item uni-column">
				<view class="title">表单组件在label内</view>
				<checkbox-group class="uni-list" @change="checkboxChange">
					<label class="uni-list-cell uni-list-cell-pd checkboxItemsTest label" v-for="item in data.checkboxItems"
						:key="item.name">
						<view>
							<checkbox :value="item.name" :checked="item.checked" />
						</view>
						<view>{{item.value}}</view>
					</label>
				</checkbox-group>
			</view>

			<view class="uni-form-item uni-column">
				<view class="title">label用for标识表单组件</view>
				<radio-group class="uni-list radio-group" @change="radioChange">
					<view class="uni-list-cell uni-list-cell-pd" v-for="(item,index) in data.radioItems" :key="index">
						<view>
							<radio :id="item.name" :value="item.name" :checked="item.checked" />
						</view>
						<label class="label-2-text" :for="item.name">
							<text>{{item.value}}</text>
						</label>
					</view>
				</radio-group>
			</view>

			<view class="uni-form-item uni-column">
				<view class="title">label内有多个时选中第一个</view>
				<checkbox-group class="uni-list" @change="checkboxForChange">
					<label class="label-3 label">
						<view class="uni-list-cell uni-list-cell-pd">
							<checkbox value="for1" /><text>选项一</text>
						</view>
						<view class="uni-list-cell uni-list-cell-pd">
							<checkbox value="for2" /><text>选项二</text>
						</view>
						<view class="uni-center" style="margin:10px 0;">
							<text class="uni-link">点击该label下的文字默认选中第一个checkbox</text>
						</view>
					</label>
				</checkbox-group>
			</view>
		</view>

		<!-- #ifdef APP || WEB -->
		<view class="uni-form-item uni-column">
			<text class="title">禁用 label 联动</text>
			<text class="uni-info label">禁用 label 联动后，点击文字不会切换复选框状态，直接点击复选框仍可勾选或取消勾选。</text>
			<view class="uni-list">
				<boolean-data :value="data.labelDisabledExample" title="禁用 label 联动"
					@change="changeLabelDisabledExample"></boolean-data>
				<checkbox-group class="label-disabled-row uni-list-cell-pd label" @change="checkboxDisabledChange">
					<checkbox id="label-disabled-checkbox" value="disabled-example" />
					<label id="label-disabled-example" class="label-2-text" for="label-disabled-checkbox" :disabled="data.labelDisabledExample">
						<text class="label-disabled-text">点击这里切换复选框</text>
					</label>
				</checkbox-group>
			</view>
		</view>
		<!-- #endif -->

		<!-- #ifdef APP && VUE3-VAPOR -->
			<navigator class="uni-common-mb" url="/pages/template/label-100/label-100">
				<button>组件性能测试</button>
			</navigator>
		<!-- #endif -->

</template>
<script setup lang="ts">
	type controlItem = {
		name : string,
		value : string,
		checked ?: boolean
	}

	type DataType = {
		title: string;
		checkboxItems: controlItem[];
		radioItems: controlItem[];
		hidden: boolean;
		checkboxValue: string[];
		labelDisabledExample: boolean;
		checkboxDisabledValue: string[];
		checkboxForValue: string[];
		radioValue: string;
	}

	// 使用reactive避免ref数据在自动化测试中无法访问
	const data = reactive({
		title: 'label',
		checkboxItems: [{
			name: 'USA',
			value: '美国'
		},
		{
			name: 'CHN',
			value: '中国',
			checked: true
		}
		],
		radioItems: [{
			name: 'USA',
			value: '美国'
		},
		{
			name: 'CHN',
			value: '中国',
			checked: true
		}
		],
		hidden: false,
		checkboxValue: [] as string[],
		labelDisabledExample: true,
		checkboxDisabledValue: [] as string[],
		checkboxForValue: [] as string[],
		radioValue: ''
	} as DataType)

	const checkboxChange = (e : UniCheckboxGroupChangeEvent) => {
		console.log(e.detail.value)
		data.checkboxValue = e.detail.value
	}
	const checkboxForChange = (e : UniCheckboxGroupChangeEvent) => {
		console.log(e.detail.value)
		data.checkboxForValue = e.detail.value
	}
	const radioChange = (e : UniRadioGroupChangeEvent) => {
		console.log(e.detail.value)
		data.radioValue = e.detail.value
	}
	// #ifdef APP || WEB
	const checkboxDisabledChange = (e : UniCheckboxGroupChangeEvent) => {
		data.checkboxDisabledValue = e.detail.value
	}
	const changeLabelDisabledExample = (value : boolean) => {
		data.labelDisabledExample = value
	}
	// #endif

	defineExpose({
		data
	})
</script>

<style>
	.uni-list-cell {
		justify-content: flex-start;
		color: var(--text-color, #333333);
	}

	.label-3 {
		padding: 0;
		width: auto;
		align-self: stretch;
	}

	.label-2-text {
		flex: 1;
	}

	.uni-form-item {
		display: flex;
		width: 100%;
		padding: 5px 0;
	}

	.title {
		padding: 5px 12px;
	}

	.radio-group {
		padding: 0 10px;
	}

	.label {
		margin: 0 10px;
	}
	.label-disabled-row {
		display: flex;
		flex-direction: row;
		align-items: center;
	}
	.label-disabled-text {
		white-space: nowrap;
	}
</style>

```

:::

### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/label.html)

