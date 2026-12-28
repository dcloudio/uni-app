<!-- ## picker-view -->

## picker-view

[issues](<https://issues.dcloud.net.cn/?mid=component.form-component.picker-view.picker-view>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-form/components/picker-view>)


> 组件类型：UniPickerViewElement 

 嵌入页面的滚动选择器


### 兼容性 <Help />
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 3.9 | 4.11 | 4.61 |


### 属性 
| 名称 | 类型 | 兼容性 | 描述 |
| :- | :- |  :-: | :- |
| name | string | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 表单的控件名称，作为键值对的一部分与表单(form组件)一同提交 |
| value | number\[\] | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 表单的控件值，作为键值对的一部分与表单(form组件)一同提交 |
| indicator-style | string([string.CSSString](/uts/data-type.md#ide-string)) | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 指示器样式 |
| indicator-class | string([string.ClassString](/uts/data-type.md#ide-string)) | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.36; iOS: 5.36; HarmonyOS: 5.36<br/>VDOM: Android: x; iOS: x; HarmonyOS: 4.61 | 指示器类 |
| mask-style | string([string.CSSString](/uts/data-type.md#ide-string)) | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: 4.61 | 蒙层的样式 |
| mask-top-style | string([string.CSSString](/uts/data-type.md#ide-string)) | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 蒙层顶部样式 |
| mask-bottom-style | string([string.CSSString](/uts/data-type.md#ide-string)) | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 蒙层底部样式 |
| mask-class | string([string.ClassString](/uts/data-type.md#ide-string)) | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; HarmonyOS: 4.61<br/>Vapor: Android: 5.21; iOS: 5.11<br/>VDOM: Android: x; iOS: x | 蒙层类 |
| @change | (event: [UniPickerViewChangeEvent](#unipickerviewchangeevent)) => void | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 当滚动选择，value 改变时触发 change 事件，event.detail = {value: value}；value为数组，表示 picker-view 内的 picker-view-column 当前选择的是第几项（下标从 0<br/>		开始） |
| @pickstart | eventhandle | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: x; iOS: x; HarmonyOS: x | *(eventhandle)*<br/>当滚动选择开始时候触发事件 |
| @pickend | eventhandle | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: x; iOS: x; HarmonyOS: x | *(eventhandle)*<br/>当滚动选择结束时候触发事件 |
| @update:value | Event |   |   |


### 事件
#### UniPickerViewChangeEvent

```mermaid
graph LR
  
UniPickerViewChangeEvent -- Extends --> UniCustomEvent&ltUniPickerViewChangeEventDetail&gt
  style UniCustomEvent&ltUniPickerViewChangeEventDetail&gt color:#42b983
  click UniCustomEvent&ltUniPickerViewChangeEventDetail&gt "https://doc.dcloud.net.cn/uni-app-x/component/common.html#unicustomevent"
```
##### UniPickerViewChangeEventDetail


###### UniPickerViewChangeEventDetail 的属性值
| 名称 | 类型 | 必填 |
| :- | :- | :- |
| value | Array&lt;number&gt; | 是 |





### 子组件 @children-tags
| 子组件 | 兼容性 |
| :- | :- |
| [picker-view-column](picker-view-column.md) | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 |

### Tips

支付宝小程序动态设置 `picker-view` 指示器样式时可能出现偏移，建议使用静态配置，避免运行时修改指示器样式。

### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/picker-view/picker-view.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/picker-view/picker-view.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/picker-view/picker-view

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/picker-view/picker-view

>示例
```vue
<template>
		<page-head :title="data.title"></page-head>
		<view class="uni-padding-wrap">
			<view class="uni-title">
        日期：{{data.year}}年{{data.month}}月{{data.day}}日
      </view>
		</view>
		<picker-view class="picker-view" :value="data.value" @change="bindChange" :indicator-style="data.indicatorStyle"
			:indicator-class="data.indicatorClass" :mask-style="data.maskStyle" :mask-class="data.maskClass" :mask-top-style="data.maskTopStyle"
			:mask-bottom-style="data.maskBottomStyle">
			<picker-view-column class="date-column">
				<view class="item" v-for="(item,index) in data.years" :key="index"><text class="text">{{item}}年</text></view>
			</picker-view-column>
			<picker-view-column class="date-column">
				<view class="item" v-for="(item,index) in data.months" :key="index"><text class="text">{{item}}月</text>
				</view>
			</picker-view-column>
			<picker-view-column class="date-column">
				<view class="item" v-for="(item,index) in data.days" :key="index"><text class="text">{{item}}日</text></view>
			</picker-view-column>
		</picker-view>
		<!-- #ifndef MP-ALIPAY -->
		<boolean-data :value="data.indicatorStyle == activeIndicatorStyle" title="设置选择器中间选中框的样式" @change="setIndicatorStyle"></boolean-data>
		<boolean-data :value="data.indicatorClass != ''" title="设置选择器中间选中框的类名" @change="setIndicatorClass"></boolean-data>
		<boolean-data :value="data.maskStyle != ''" title="设置蒙层的样式" @change="setMaskStyle"></boolean-data>
		<boolean-data :value="data.maskClass != ''" title="设置蒙层的类名" @change="setMaskClass"></boolean-data>
		<!-- #endif -->
		<!-- #ifdef APP || WEB -->
		<boolean-data :value="data.maskTopStyle != ''" title="设置蒙层上半部分的样式" @change="setMaskTopStyle"></boolean-data>
		<boolean-data :value="data.maskBottomStyle != ''" title="设置蒙层下半部分的样式" @change="setMaskBottomStyle"></boolean-data>
		<!-- #endif -->

		<view class="uni-padding-wrap">
			<view class="uni-title uni-common-mt">v-model 双向绑定</view>
			<picker-view id="picker-view-model" class="picker-view-model" v-model="data.modelValue" indicator-style="height: 50px;">
				<picker-view-column class="time-column">
					<view class="item" v-for="hour in data.hours" :key="hour">
						<text class="text">{{ hour }}时</text>
					</view>
				</picker-view-column>
				<picker-view-column class="time-column">
					<view class="item" v-for="minute in data.minutes" :key="minute">
						<text class="text">{{ minute }}分</text>
					</view>
				</picker-view-column>
			</picker-view>
			<view class="uni-row uni-common-mt uni-common-mb">
				<button id="picker-view-model-morning" size="mini" style="margin-right: 10px;" @click="data.modelValue = [9, 2]">设为 09:30</button>
				<button id="picker-view-model-afternoon" size="mini" @click="data.modelValue = [14, 3]">设为 14:45</button>
			</view>
		</view>
</template>

<script setup lang="ts">
	import { state, setEventCallbackNum } from '@/store/index.ts'

	type DataType = {
		title: string;
		years: number[];
		year: number;
		months: number[];
		month: number;
		days: number[];
		day: number;
		value: number[];
		result: number[];
		hours: string[];
		minutes: string[];
		modelValue: number[];
		indicatorStyle: string;
		indicatorClass: string;
		maskStyle: string;
		maskClass: string;
		maskTopStyle: string;
		maskBottomStyle: string;
	}

	// 初始化数据
	// 20180112 HBuilderX内测开始 :)
	const _years : number[] = []
	const _year = 2018
	const _months : number[] = []
	const _month : number = 1
	const _days : number[] = []
	const _day = 12
	for (let i = 2000; i <= _year; i++) {
		_years.push(i)
	}
	for (let i = 1; i <= 12; i++) {
		_months.push(i)
	}
	for (let i = 1; i <= 31; i++) {
		_days.push(i)
	}

	const _hours : string[] = []
	for (let i = 0; i < 24; i++) {
		_hours.push(i.toString().padStart(2, '0'))
	}

	// 使用reactive避免ref数据在自动化测试中无法访问
	const data = reactive({
		title: 'picker-view',
		years: _years,
		year: _year,
		months: _months,
		month: _month,
		days: _days,
		day: _day,
		value: [_year - 2000, _month - 1, _day - 1],
		result: [],
		hours: _hours,
		minutes: ['00', '15', '30', '45'],
		modelValue: [9, 2],
		indicatorStyle: 'height: 50px;',
		indicatorClass: '',
		maskStyle: '',
		maskClass: '',
		maskTopStyle: '',
		maskBottomStyle: ''
	} as DataType)

	const activeIndicatorStyle = 'height: 50px;border:#ff5500 solid 1px;background:rgba(182, 179, 255, 0.4);'
	const setIndicatorStyle = (checked : boolean) => {
		data.indicatorStyle = checked ? activeIndicatorStyle : "height: 50px;"
	}

	const setIndicatorClass = (checked : boolean) => {
		data.indicatorClass = checked ? "indicator-test" : ""
	}

	const setMaskStyle = (checked : boolean) => {
		const extraMaskStyle = "background-image: linear-gradient(to bottom, #d8e5ff, rgba(216, 229, 255, 0));"
		data.maskStyle = checked ? extraMaskStyle : ""
	}

	const setMaskClass = (checked : boolean) => {
		data.maskClass = checked ? "mask-test" : ""
	}

	const setMaskTopStyle = (checked : boolean) => {
		const linearToTop = "background-image: linear-gradient(to bottom, #f4ff73, rgba(216, 229, 255, 0));"
		data.maskTopStyle = checked ? linearToTop : ""
	}

	const setMaskBottomStyle = (checked : boolean) => {
		const linearToBottom = "background-image: linear-gradient(to top, #f4ff73, rgba(216, 229, 255, 0));"
		data.maskBottomStyle = checked ? linearToBottom : ""
	}

	// 自动化测试
	const getEventCallbackNum = () : number => {
		return state.eventCallbackNum
	}

	// 自动化测试
	const setEventCallbackNumTest = (num : number) => {
		setEventCallbackNum(num)
	}

	const bindChange = (e : UniPickerViewChangeEvent) => {
		// 自动化测试 触发事件元素、type 类型
		// console.log(e.target?.uniTagName, e.type);
		if (e.target?.uniTagName == 'PICKER-VIEW') {
			setEventCallbackNumTest(state.eventCallbackNum + 1)
		}
		if (e.type === 'change') {
			setEventCallbackNumTest(state.eventCallbackNum + 2)
		}
		const val = e.detail.value
		data.result = val
		data.year = data.years[val[0]]
		data.month = data.months[val[1]]
		data.day = data.days[val[2]]
	}

	const setValue = () => {
		data.value = [0, 1, 30] as number[]
	}

	const setValue1 = () => {
		data.value = [10, 10, 10] as number[]
	}

	defineExpose({
		data,
		setIndicatorStyle,
		setIndicatorClass,
		setMaskStyle,
		setMaskClass,
		setMaskTopStyle,
		setMaskBottomStyle,
		getEventCallbackNum,
		setEventCallbackNumTest,
		setValue,
		setValue1
	})
</script>

<style>
	.picker-view {
		width: 100%;
		height: 320px;
		margin-top: 10px;
		margin-bottom: 20px;
	}

	.picker-view-model {
		width: 100%;
		height: 150px;
	}

	.item {
		height: 50px;
	}

	.text {
		line-height: 50px;
		text-align: center;
	}

	/* 自动化测试 */
	.indicator-test {
		height: 50px;
		border: #ff5500 solid 1px;
		background:rgba(182, 179, 255, 0.4);
	}

	.mask-test {
		background-image: linear-gradient(to bottom, #d8e5ff, rgba(216, 229, 255, 0));
	}
</style>

```

:::

### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/picker-view.html)


<!-- ## picker-view-column -->

## picker-view-column

[issues](<https://issues.dcloud.net.cn/?mid=component.form-component.picker-view.picker-view-column>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-form/components/picker-view-column>)


仅可放置于 picker-view 中，其子节点未继承 picker-view 的选中框的高度，需要自己设置高度并居中


### 兼容性 <Help />
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view-column.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view-column&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 3.9 | 4.11 | 4.61 |


### 属性 
| 名称 | 类型 | 兼容性 |
| :- | :- |  :-: |
| value | number | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/picker-view-column.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=picker-view-column&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS:  |









### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/picker-view.html#picker-view-column)


## tips
- picker里如放置较长内容，应该使用list-view而不是scroll-view。
- uni ui的[uni-data-picker](https://ext.dcloud.net.cn/plugin?id=3796)，是封装好的弹出式、分列加载的、DataCom规范的多列选择组件，适用于地址选择等场景。
- 注意 `<picker-view-column>` 仅可放置于 `<picker-view />`
