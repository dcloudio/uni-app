<!-- ## switch -->

## switch

[issues](<https://issues.dcloud.net.cn/?mid=component.form-component.switch>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-form/components/switch>)


> 组件类型：UniSwitchElement 

 开关选择器


### 兼容性 <Help />
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 3.9 | 4.11 | 4.61 |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| name | string |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 表单的控件名称，作为键值对的一部分与表单(form组件)一同提交 |
| checked | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 当前是否选中，可用来设置默认选中 |
| type | string |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: x; iOS: x; HarmonyOS: x | 样式，有效值：switch, checkbox |
| background-color | string([string.ColorString](/uts/data-type.md#ide-string)) |   | Web: 4.18; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 4.18; iOS: 4.18; HarmonyOS: 4.61 | switch 的关闭状态背景颜色 |
| active-background-color | string([string.ColorString](/uts/data-type.md#ide-string)) |   | Web: 4.18; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 4.18; iOS: 4.18; HarmonyOS: 4.61 | switch 的开启状态背景颜色 |
| fore-color | string([string.ColorString](/uts/data-type.md#ide-string)) |   | Web: 4.18; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 4.18; iOS: 4.18; HarmonyOS: 4.61 | switch 的滑块背景颜色 |
| active-fore-color | string([string.ColorString](/uts/data-type.md#ide-string)) |   | Web: 4.18; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 4.18; iOS: 4.18; HarmonyOS: 4.61 | switch 的开启状态下的滑块背景颜色 |
| disabled | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 是否禁用 |
| thumb-class | string([string.ClassString](/uts/data-type.md#ide-string)) |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 开关选择器滑块的类名 |
| thumb-active-class | string([string.ClassString](/uts/data-type.md#ide-string)) |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 开关选择器滑块选中的类名 |
| switch-active-class | string([string.ClassString](/uts/data-type.md#ide-string)) |   | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 开关选择器选中的类名 |
| @change | (event: [UniSwitchChangeEvent](#uniswitchchangeevent)) => void |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | checked 改变时触发 change 事件，event.detail={ value:checked} |
| @update:checked | Event |   |   |   |
| ~~color~~ | string([string.ColorString](/uts/data-type.md#ide-string)) |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/switch.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=switch&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | switch 的颜色，同css的color |

#### type 的属性描述

| 合法值 | 兼容性 |
| :- |  :-: |
| switch | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: x; iOS: x; HarmonyOS: x |
| checkbox | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: x; iOS: x; HarmonyOS: x |

type为checkbox只有微信小程序和Web平台支持。一般建议使用标准的[checkbox组件](checkbox-group.md)


### 事件
#### UniSwitchChangeEvent

```mermaid
graph LR
  
UniSwitchChangeEvent -- Extends --> UniCustomEvent&ltUniSwitchChangeEventDetail&gt
  style UniCustomEvent&ltUniSwitchChangeEventDetail&gt color:#42b983
  click UniCustomEvent&ltUniSwitchChangeEventDetail&gt "https://doc.dcloud.net.cn/uni-app-x/component/common.html#unicustomevent"
```
##### UniSwitchChangeEventDetail


###### UniSwitchChangeEventDetail 的属性值
| 名称 | 类型 | 必填 |
| :- | :- | :- |
| value | boolean | 是 |







### 默认样式@defaultstyle

在 Web VDOM 模式和小程序端，`switch` 组件默认有 `5px` 的右外边距。在 Web 和 App 的蒸汽模式下，默认右外边距为 `0`。

### 注意事项：
- app-ios平台不支持padding style（padding-top、padding-left、padding-right、padding-bottom）

### 暗黑模式

HBuilderX 5.25 起，App 蒸汽模式下的 `switch` 默认样式支持暗黑模式。

HBuilderX 5.41 起，App 和 Web 蒸汽模式下，`switch` 轨道的默认背景色随主题变化。选中时使用 `--uni-primary-color`，未选中时使用 `--uni-noborder-click-fill`。可以在 [uni.css](../collocation/uni-css.md) 中定制这两个变量。

如果只想修改某个 `switch` 的选中颜色，可以设置该组件的 `color` 属性。

### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/switch/switch.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/switch/switch.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/switch/switch

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/switch/switch

>示例
```vue
<template>
		<view class="uni-padding-wrap uni-common-mt">
			<view class="uni-title">默认样式</view>
			<view class="flex-row">
				<switch class="switch-checked" :checked="data.checked" @change="switch1Change" />
				<switch @change="switch2Change" />
			</view>
			<!-- #ifndef MP-ALIPAY -->
			<view class="uni-title">暗黑样式</view>
			<view class="flex-row">
				<!-- #ifdef !VUE3-VAPOR || (VUE3-VAPOR && MP) -->
				<switch id="darkChecked" background-color="#1f1f1f" activeBackgroundColor="#007aff" foreColor="#f0f0f0"
					activeForeColor="#ffffff" :checked="data.checked" />
				<switch id="dark" background-color="#1f1f1f" activeBackgroundColor="#007aff" foreColor="#f0f0f0"
					activeForeColor="#ffffff" />
				<!-- #endif -->
				<!-- #ifdef VUE3-VAPOR && !MP -->
				<switch id="darkChecked" :class="{ 'dark-class': !data.darkChecked1 }" switch-active-class="custom-switch-active" thumb-active-class="custom-thumb-active1" thumb-class="custom-thumb1" :checked="data.checked" @change="switch3Change" />
				<switch id="dark" :class="{ 'dark-class': !data.darkChecked2 }" switch-active-class="custom-switch-active" thumb-active-class="custom-thumb-active1" thumb-class="custom-thumb1" @change="switch4Change" />
				<!-- #endif -->
			</view>
			<!-- #endif -->
			<view class="uni-title">禁用样式</view>
			<view class="flex-row">
				<switch class="switch-checked" :checked="data.checked" :disabled="true" />
				<switch :disabled="true" />
			</view>
			<view class="uni-title">不同颜色和尺寸的switch</view>
			<view class="flex-row">
				<!-- #ifdef !VUE3-VAPOR || (VUE3-VAPOR && MP) -->
				<switch style="transform:scale(0.7)" class="switch-color-checked" :color="data.color" :checked="true" />
				<switch style="transform:scale(0.7)" class="switch-color" :color="data.color" />
				<!-- #endif -->
				<!-- #ifdef VUE3-VAPOR && !MP -->
				<switch style="transform:scale(0.7)" switch-active-class="custom-switch-active-color"  :checked="true" />
				<switch style="transform:scale(0.7)" switch-active-class="custom-switch-active-color"  />
				<!-- #endif -->
			</view>
			<view class="uni-title">v-model 双向绑定</view>
			<view class="flex-row">
				<switch v-model="data.modelChecked" />
			</view>
			<text id="switch-model-value" style="margin-top: 8px;">当前绑定值：{{ data.modelChecked }}</text>
			<view class="uni-title">推荐展示样式</view>
		</view>
		<view class="uni-list">
			<boolean-data :value="true" title="开启中"></boolean-data>
			<boolean-data :value="false" title="关闭"></boolean-data>

			<!-- #ifdef VUE3-VAPOR && !MP -->
			<view class="uni-list-cell uni-list-cell-padding">
				<view class="uni-list-cell-db">自定义 thumb 样式</view>
				<switch thumb-class="custom-thumb" thumb-active-class="custom-thumb-active"  />
			</view>
			<!-- #endif -->
		</view>

		<!-- #ifdef APP && VUE3-VAPOR -->
			<navigator class="uni-common-mb" url="/pages/template/switch-100/switch-100">
				<button>组件性能测试</button>
			</navigator>
		<!-- #endif -->
</template>

<script setup lang="ts">
	type DataType = {
		title: string;
		modelChecked: boolean;
		checked: boolean;
		// #ifdef VUE3-VAPOR && !MP
		darkChecked1: boolean;
		darkChecked2: boolean;
		// #endif
		color: string;
		clickCheckedValue: boolean;
		testVerifyEvent: boolean;
	}
	// 使用reactive避免ref数据在自动化测试中无法访问
	const data = reactive({
		title: 'switch 开关',
		modelChecked: false,
		checked: true,
		// #ifdef VUE3-VAPOR && !MP
		darkChecked1: true,
		darkChecked2: false,
		// #endif
		color: '#FFCC33',
		clickCheckedValue: true,
		testVerifyEvent: false
	} as DataType)

	const switch1Change = (e: UniSwitchChangeEvent) => {
		data.clickCheckedValue = e.detail.value
		console.log('switch1 发生 change 事件，携带值为', e.detail.value)
		// 仅测试
		data.testVerifyEvent = (e.type == 'change' && e.target?.uniTagName == "SWITCH")
	}

	const switch2Change = (e: UniSwitchChangeEvent) => {
		console.log('switch2 发生 change 事件，携带值为', e.detail.value)
	}

	// #ifdef VUE3-VAPOR && !MP
	const switch3Change = (e: UniSwitchChangeEvent) => {
		data.darkChecked1 = e.detail.value
	}

	const switch4Change = (e: UniSwitchChangeEvent) => {
		data.darkChecked2 = e.detail.value
	}
	// #endif

	const toggleModelChecked = () => {
		data.modelChecked = !data.modelChecked
	}

	defineExpose({
		data,
		toggleModelChecked
	})
</script>

<style>
	.flex-row {
		flex-direction: row;
	}

	/* #ifdef VUE3-VAPOR && !MP */
	.dark-class {
		background-color: #1f1f1f;
		border-color: #1f1f1f;
	}

	.custom-switch-active {
		background-color: #007aff;
		border-color: #007aff;
	}

	.custom-switch-active-color {
		background-color: #FFCC33;
		border-color: #FFCC33;
	}

	.custom-thumb-active1 {
		background-color: #ffffff;
	}

	.custom-thumb1 {
		background-color: #f0f0f0;
	}

	.custom-thumb {
		background-color: #007aff;
	}

	.custom-thumb-active {
		background-color: #e64340;
	}
	/* #endif */
</style>

```

:::

### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/switch.html)

