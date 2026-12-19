---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-number-box-x
---

## uni-number-box

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-number-box>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-number-box-x/components/uni-number-box>)


带加减按钮的数字输入框，常见于购物车商品数量选择

> 本 Component 是 uni ext component，需下载插件：[uni-number-box](https://ext.dcloud.net.cn/plugin?id=27896)


# uni-number-box 数字输入框组件

## 用途和场景

带加减按钮的数字输入框，常见于购物车商品数量选择、票数选择等需要通过步进调整数值的场景。

## 使用方式（职责分工）

- 组件内部负责：渲染减号按钮、输入框、加号按钮；处理数值范围（`min`/`max`）、步长（`step`）、小数精度格式化、禁用态与 `v-model` 双向绑定；web 端为加减按钮提供鼠标与键盘（Enter/Space）操作。
- 使用者负责：
  - 通过 `v-model` 绑定数值（不双向绑定时可通过 `value` 传入初始值）。
  - 按需设置 `min`、`max`、`step`、`disabled`。
  - 需要自定义外观时，通过 `btn-class`、`input-class`、`icon-class` 三个外部样式类传入样式。

## 基本用法

```html
<template>
	<uni-number-box v-model="value" />

	<!-- 设置范围 -->
	<uni-number-box v-model="value" :min="5" :max="20" />

	<!-- 整数步长 -->
	<uni-number-box v-model="value" :step="5" />

	<!-- 小数步长 -->
	<uni-number-box v-model="value" :step="0.1" />

	<!-- 禁用状态 -->
	<uni-number-box :value="5" :disabled="true" />
</template>

<script setup lang="ts">
	const value = ref(1)
</script>
```

自定义样式（通过外部样式类）：

```html
<uni-number-box v-model="value" btn-class="custom-btn" input-class="custom-input" icon-class="custom-icon" />
```

```css
.custom-btn {
	background-color: #007aff;
}
.custom-input {
	background-color: #e8f4ff;
	color: #007aff;
}
.custom-icon {
	background-color: #fff;
}
```

## 注意事项

- `step` 支持小数，组件会按 `step` 的小数位数格式化显示数值。
- 输入框失焦时会自动把数值裁剪到 `[min, max]` 范围内，并触发 `change`。
- 加减按钮在数值到达 `min`/`max` 时会自动置为不可用。
- 组件样式仅通过 `btn-class`、`input-class`、`icon-class` 外部样式类自定义，不通过属性直接控制 css。
- Web 的 `input-class` 定制输入区域的外观，其余平台仍定制输入框。请使用类选择器设置文字、尺寸、边框和留白，避免限定 `input` 标签或依赖输入宿主专有伪类。
- 示例页面路径：`/pages/uni-ui/number-box/number-box.uvue`。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.07 | 5.31 | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| value | number | 1 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 输入框当前值，不使用 v-model 时通过该属性传入初始值 |
| model-value | number | 1 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | v-model 绑定值，支持双向绑定 |
| min | number | 0 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 允许输入的最小值 |
| max | number | 100 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 允许输入的最大值 |
| step | number | 1 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 每次点击加/减按钮改变的步长，支持小数 |
| disabled | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否禁用组件，禁用时输入框和加减按钮都不可操作 |
| btn-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 加减按钮的自定义样式类 |
| input-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 输入区域的自定义样式类；Web作用于外观区域，其余平台作用于输入框 |
| icon-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 加减按钮内部图标的自定义样式类 |
| @change | Function |   |   | 值改变时触发 |
| @focus | Function |   |   | 输入框聚焦时触发 |
| @blur | Function |   |   | 输入框失焦时触发 |
| @update:modelValue | Event |   |   | v-model 绑定值变化事件 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/number-box/number-box.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/number-box/number-box.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/number-box/number-box

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/number-box/number-box

>示例
```vue
<template>
	<!-- #ifdef APP -->
	<scroll-view class="uni-theme-root" style="flex: 1; padding: 15px;">
	<!-- #endif -->
	<!-- #ifndef APP -->
	<view class="uni-theme-root" style="padding: 15px;">
	<!-- #endif -->
		<text class="page-title">NumberBox 数字输入框</text>

		<!-- 基础用法 -->
		<view style="margin-bottom: 20px;">
			<text class="label">基础用法：</text>
			<uni-number-box v-model="data.value1" @change="onChange" />
			<text class="hint">当前值：{{ data.value1 }}</text>
		</view>

		<!-- 设置最小值和最大值 -->
		<view style="margin-bottom: 20px;">
			<text class="label">设置范围 (min=5, max=20)：</text>
			<uni-number-box v-model="data.value2" :min="5" :max="20" />
			<text class="hint">当前值：{{ data.value2 }}</text>
		</view>

		<!-- 设置步长 -->
		<view style="margin-bottom: 20px;">
			<text class="label">步长为5 (step=5)：</text>
			<uni-number-box v-model="data.value3" :step="5" />
			<text class="hint">当前值：{{ data.value3 }}</text>
		</view>

		<!-- 小数步长 -->
		<view style="margin-bottom: 20px;">
			<text class="label">小数步长 (step=0.1)：</text>
			<uni-number-box v-model="data.value4" :step="0.1" :min="0" :max="10" />
			<text class="hint">当前值：{{ data.value4 }}</text>
		</view>

		<!-- 禁用状态 -->
		<view style="margin-bottom: 20px;">
			<text class="label">禁用状态：</text>
			<uni-number-box :value="5" :disabled="true" />
		</view>

		<!-- 自定义样式 btn-class -->
		<view style="margin-bottom: 20px;">
			<text class="label">自定义按钮样式 (btn-class)：</text>
			<uni-number-box v-model="data.value5" btn-class="custom-btn" />
		</view>

		<!-- 自定义样式 input-class -->
		<view style="margin-bottom: 20px;">
			<text class="label">自定义输入框样式 (input-class)：</text>
			<uni-number-box v-model="data.value6" input-class="custom-input" />
		</view>

		<!-- 自定义样式组合 -->
		<view style="margin-bottom: 20px;">
			<text class="label">自定义样式组合 (蓝色主题)：</text>
			<uni-number-box v-model="data.value7" btn-class="blue-btn" input-class="blue-input" icon-class="blue-icon" />
		</view>

		<!-- 暗黑模式外观演示：此区域固定展示深色外观，不跟随系统主题 -->
		<view style="margin-bottom: 20px; background-color: #1a1a1a; padding: 15px; border-radius: 8px;">
			<text style="color: #fff; margin-bottom: 10px;">暗黑模式：</text>
			<uni-number-box v-model="data.value8" btn-class="dark-btn" input-class="dark-input" icon-class="dark-icon" />
			<text style="color: #999; margin-top: 5px;">当前值：{{ data.value8 }}</text>
		</view>

	<!-- #ifdef APP -->
	</scroll-view>
	<!-- #endif -->
	<!-- #ifndef APP -->
	</view>
	<!-- #endif -->
</template>

<script setup lang="ts">
type Data = {
	value1 : number
	value2 : number
	value3 : number
	value4 : number
	value5 : number
	value6 : number
	value7 : number
	value8 : number
}

const data = reactive<Data>({
	value1: 1,
	value2: 10,
	value3: 0,
	value4: 0.5,
	value5: 1,
	value6: 1,
	value7: 1,
	value8: 1
})

const onChange = (value : number) : void => {
	console.log('number-box change:', value)
}

defineExpose({
	data
})
</script>

<style>
.page-title {
	font-size: 18px;
	font-weight: bold;
	color: var(--text-color, #333333);
	margin-bottom: 20px;
}

.label {
	color: var(--text-color, #333333);
	opacity: 0.75;
	margin-bottom: 10px;
}

.hint {
	color: var(--text-color, #333333);
	opacity: 0.6;
	margin-top: 5px;
}

.custom-btn {
	background-color: #28a745;
}

.custom-input {
	background-color: #fff3cd;
	color: #856404;
	width: 80px;
}

.dark-btn {
	background-color: #333;
}

.dark-input {
	background-color: #333;
	color: #fff;
}

.dark-icon {
	background-color: #fff;
}

.blue-btn {
	background-color: #007aff;
}

.blue-input {
	background-color: #e8f4ff;
	color: #007aff;
}

.blue-icon {
	background-color: #fff;
}
</style>

```

:::


