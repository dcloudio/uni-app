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

- `step` 支持小数。失焦或步进时，组件按 `step` 的小数位数格式化数值，提交的数值与显示结果一致。例如 `step` 为 0.1 时，输入 1.28 后失焦，显示并提交 1.3。若舍入会导致越界，则保留对应边界值。
- 清空输入框后失焦，会恢复上次提交或外部传入的值，并按当前 `[min, max]` 范围校正。
- 输入框失焦时会将有效数值限制在 `[min, max]` 范围内，并触发 `change`。
- 加减按钮在数值到达 `min`/`max` 时会自动置为不可用。
- 组件样式仅通过 `btn-class`、`input-class`、`icon-class` 外部样式类自定义，不通过属性直接控制 css。
- `input-class` 定制输入框本身的外观。请使用类选择器设置文字、尺寸、边框和留白，避免限定 `input` 标签或依赖输入宿主专有伪类。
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
| input-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-number-box&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-number-box&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 输入框的自定义样式类 |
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
	<text class="uni-h4">基础用法</text>
	<uni-number-box v-model="data.value1" @change="onChange" />
	<text class="uni-log">当前值：{{ data.value1 }}</text>

	<text class="uni-h4">数值范围：5–20</text>
	<uni-number-box v-model="data.value2" :min="5" :max="20" />
	<text class="uni-log">当前值：{{ data.value2 }}</text>

	<text class="uni-h4">整数步长：5</text>
	<uni-number-box v-model="data.value3" :step="5" />
	<text class="uni-log">当前值：{{ data.value3 }}</text>

	<text class="uni-h4">小数步长：0.1</text>
	<uni-number-box v-model="data.value4" :step="0.1" :min="0" :max="10" />
	<text class="uni-log">当前值：{{ data.value4 }}</text>

	<text class="uni-h4">禁用状态</text>
	<uni-number-box :value="5" :disabled="true" />

	<text class="uni-h4">样式定制：32px 高度</text>
	<uni-number-box :value="5" btn-class="uni-number-box-big-btn" input-class="uni-number-box-big-input"/>

	<text class="uni-h4">样式定制：边框与透明按钮</text>
	<uni-number-box :value="5" class="uni-number-box-plain" btn-class="uni-number-box-plain-btn"/>

	<text class="uni-h4">样式定制：按钮背景</text>
	<uni-number-box v-model="data.value5" btn-class="custom-btn" />

	<text class="uni-h4">样式定制：输入区宽度</text>
	<uni-number-box v-model="data.value6" input-class="custom-input" />

	<text class="uni-h4">样式定制：主色数值与图标</text>
	<uni-number-box v-model="data.value7" btn-class="blue-btn" input-class="blue-input" icon-class="blue-icon" />

	<text class="uni-h4">事件：focus / blur</text>
	<uni-number-box v-model="data.value8" @focus="onFocus" @blur="onBlur" />
	<text class="uni-log">最近一次事件：{{ data.eventLog }}</text>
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
	eventLog : string
}

const data = reactive<Data>({
	value1: 1,
	value2: 10,
	value3: 0,
	value4: 0.5,
	value5: 1,
	value6: 1,
	value7: 1,
	value8: 1,
	eventLog: '无'
})

const onChange = (value : number) : void => {
	console.log('number-box change:', value)
}

const onFocus = (event : UniInputFocusEvent) : void => {
	data.eventLog = 'focus: ' + event.detail.value
}

const onBlur = (event : UniInputBlurEvent) : void => {
	data.eventLog = 'blur: ' + event.detail.value
}

defineExpose({
	data
})
</script>

<style>
	@import '../../../common/uni-ui-common.css';
.uni-number-box-big-btn {
	height: 32px;
	width: 32px;
}

.uni-number-box-big-input {
	height: 32px;
}

.uni-number-box-plain{
	border: 1px solid var(--uni-border);
	border-radius: 5px;
}

.uni-number-box-plain-btn {
	background-color: transparent;
}

.custom-btn,
.blue-btn,
.custom-input,
.blue-input {
	/* #ifdef uniVersion <5.41 */
	background-color: #f2f2f7;
	/* #endif */
	/* #ifdef uniVersion >=5.41 */
	background-color: var(--uni-secondary-bg, #f2f2f7);
	/* #endif */
}

.custom-input {
	/* #ifdef uniVersion <5.41 */
	color: #000000;
	/* #endif */
	/* #ifdef uniVersion >=5.41 */
	color: var(--uni-text, #000000);
	/* #endif */
	width: 80px;
}

.blue-input {
	/* #ifdef uniVersion <5.41 */
	color: #007aff;
	/* #endif */
	/* #ifdef uniVersion >=5.41 */
	color: var(--uni-primary-color, #007aff);
	/* #endif */
}

.blue-icon {
	/* #ifdef uniVersion <5.41 */
	background-color: #007aff;
	/* #endif */
	/* #ifdef uniVersion >=5.41 */
	background-color: var(--uni-primary-color, #007aff);
	/* #endif */
}

@media (prefers-color-scheme: dark) {

	.custom-btn,
	.blue-btn,
	.custom-input,
	.blue-input {
		/* #ifdef uniVersion <5.41 */
		background-color: #222222;
		/* #endif */
		/* #ifdef uniVersion >=5.41 */
		background-color: var(--uni-secondary-bg, #222222);
		/* #endif */
	}

	.custom-input {
		/* #ifdef uniVersion <5.41 */
		color: #d1d1d1;
		/* #endif */
		/* #ifdef uniVersion >=5.41 */
		color: var(--uni-text, #d1d1d1);
		/* #endif */
	}

	.blue-input {
		/* #ifdef uniVersion <5.41 */
		color: #409cff;
		/* #endif */
		/* #ifdef uniVersion >=5.41 */
		color: var(--uni-primary-color, #409cff);
		/* #endif */
	}

	.blue-icon {
		/* #ifdef uniVersion <5.41 */
		background-color: #409cff;
		/* #endif */
		/* #ifdef uniVersion >=5.41 */
		background-color: var(--uni-primary-color, #409cff);
		/* #endif */
	}
}
</style>

```

:::


