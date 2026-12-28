---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-easyinput-x
---

## uni-easyinput

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-easyinput>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-easyinput-x/components/uni-easyinput>)


包装原生 input 和 textarea，提供清空、密码显隐、左右插槽和内部样式定制

> 本 Component 是 uni ext component，需下载插件：[uni-easyinput](https://ext.dcloud.net.cn/plugin?name=uni-easyinput-x)


# uni-easyinput 增强输入框

增强输入框组件。相比内置的输入框组件，本组件有如下价值和特点：
1. 统一封装了原生 `input` 和 `textarea`，可通过 type 属性切换
2. 原生输入框组件是无样式的，无边框、背景色透明。本组件补充了边框、背景色等样式，并根据背景色适配调整了place-holder的颜色，保证在light/dark下均能看清
3. 补充右侧的清空、密码显隐图标
4. 补充左右插槽

- 通过 `type` 指定输入类型，`textarea` 渲染多行输入框、`password` 渲染密码输入框，其余透传给原生单行输入。
- 所有布尔属性默认值均为 `false`。

## 使用方式

组件负责：

- 包装原生 `input` / `textarea`，提供边框、聚焦态、禁用态样式
- 按 `type` 切换单行、多行、密码输入
- 提供清空、密码显隐图标及左右插槽
- 通过 `field-class`、`value-class`、`placeholder-class`、`icon-class` 外部样式类暴露内部节点样式定制
- 通过 `focusInput()`、`blurInput()` 方法暴露焦点控制

使用者负责：

- 使用 `v-model` 绑定输入内容，或用 `value` 做兼容场景
- 监听输入、焦点、确认、清空、密码显隐等事件处理业务逻辑
- 通过组件 `class` / `style` 或外部样式类定制样式

## 基本用法

```html
<uni-easyinput v-model="value" clearable placeholder="请输入内容" />
```

## 单行与多行

```html
<!-- 单行密码 -->
<uni-easyinput v-model="password" type="password" password-icon placeholder="请输入密码" />

<!-- 多行文本，自动增高 -->
<uni-easyinput v-model="description" type="textarea" auto-height placeholder="请输入介绍" />
```

`type="textarea"` 时渲染 `textarea`，并使用 `auto-height` 控制自动增高。

组件不会裁剪输入内容。需要移除首尾空白时使用 Vue 的 `v-model.trim` 修饰符：

```html
<uni-easyinput v-model.trim="value" />
```

## 图标和插槽

清空图标由 `clearable` 控制，密码显隐图标由 `type="password"` + `password-icon` 控制，两者可同时显示。图标样式通过 `icon-class` 设置：

```html
<uni-easyinput
	v-model="keyword"
	clearable
	icon-class="my-icon"
	@clear="onClear"
/>

<uni-easyinput v-model="website">
	<template #left>
		<text>https://</text>
	</template>
	<template #right>
		<text>.com</text>
	</template>
</uni-easyinput>
```

## 自定义样式

根节点样式直接通过组件的 `class` 或 `style` 设置；内部节点通过 external classes 设置：

```html
<uni-easyinput
	class="custom-easyinput"
	v-model="value"
	value-class="custom-input"
	placeholder-class="custom-placeholder"
	icon-class="custom-icon"
/>
```

```css
.custom-easyinput {
	border-radius: 0;
	border-color: #0052cc;
}

.custom-input {
	color: #0052cc;
	font-size: 16px;
}

.custom-placeholder {
	color: #8c939d;
}

.custom-icon {
	color: #0052cc;
}
```

VDOM 模式需要在 `manifest.json` 中启用样式隔离策略 2.0。定义在全局 `App.uvue` 中的 external class 覆盖组件默认样式时，部分属性可能需要使用 `!important`。

组件默认使用 uni-spec 的颜色变量，包括 placeholder 和禁用文字；未提供变量时使用对应的浅色、暗色默认值。`placeholder-class` 可覆盖占位文字样式。

`field-class` 作用于根容器，`value-class` 定制值区的文字与外观：Web作用于值区外观区域，其余平台仍作用于 input / textarea。旧 `input-class` 保留兼容并作用于同一区域。请使用类选择器，避免限定输入标签或依赖宿主专有伪类；开启 `auto-height` 时高度由内容决定。将 `uni-bare` 设置到组件根节点或 `field-class` 时，背景透明、无边框，也不显示输入聚焦装饰。

操作图标的键盘焦点提示仅在 Web 生效；鼠标点击不改变输入边框或给图标填色。App 和小程序不增加这一视觉效果。

## 配合 uni-forms 使用

输入校验和错误信息由 `uni-forms-item` 负责，`uni-easyinput` 不提供 `error-message` 和 `error-class`。需要自定义错误样式时，在 `uni-forms-item` 上使用 external class：`error-message-class` 调整错误文字，校验信息使用 `undertext` 模式展示；`error-class` 调整 `toast` 模式下失败项的边框、背景等样式。表单项的 `name` 需要与绑定数据及校验规则的字段名一致：

```vue
<uni-forms v-model="formData" :rules="rules">
	<uni-forms-item name="account" label="账号" required>
		<uni-easyinput
			v-model="formData.account"
			clearable
			placeholder="请输入账号"
		/>
	</uni-forms-item>
</uni-forms>
```

## 值同步与交互

推荐使用 `v-model` 双向绑定输入内容。`value` 只用于不使用 `v-model` 的兼容场景；同时传入两者时，以 `modelValue` 为准，包括 `modelValue` 为 `null` 的情况。数字和 `null` 会分别显示为对应字符串和空字符串，组件更新时始终回传字符串。

`input` 在输入内容更新时触发。`change` 在失焦或点击键盘完成按钮时触发，同一次聚焦期间相同值只触发一次。点击清空图标会同步更新绑定值并触发 `input` 和 `clear`，随后失焦不会再为同一个空值重复触发 `change`。

禁用状态下不能输入，也不会执行清空和密码显隐操作。密码内容清空、组件禁用、切换到非密码类型或关闭 `password-icon` 时，组件会恢复密码隐藏状态；如果此前为显示状态，同时触发 `eyes(false)`。

## 程序控制焦点

需要从业务逻辑中控制焦点时，通过组件引用调用公开方法：

```vue
<template>
	<uni-easyinput ref="easyinputRef" v-model="value" />
	<button @click="focusInput">聚焦输入框</button>
	<button @click="blurInput">取消聚焦</button>
</template>

<script setup lang="uts">
const easyinputRef = ref<any>(null)

function focusInput() {
	easyinputRef.value?.focusInput()
}

function blurInput() {
	easyinputRef.value?.blurInput()
}
</script>
```

组件禁用时，调用 `focusInput()` 不生效。

## 在二次封装中复用属性类型

组件的 Props 类型已导出，可直接与自定义属性做类型合并，便于二次封装时保留代码提示：

```ts
import { UniEasyinputProps } from '@/uni_modules/uni-easyinput-x/components/uni-easyinput/types.uts'

export type MyInputProps = UniEasyinputProps & {
	label? : string
}
```

## 更新说明（不兼容调整）

- `clearable`、`password-icon` 默认值由 `true` 调整为 `false`。
- 移除 `input-border` 属性，默认始终显示边框，使用组件 `class` 覆盖即可。
- 移除 `prefix-icon`、`suffix-icon`、`prefix-icon-class`、`suffix-icon-class` 及 `iconClick` 事件；清空和密码显隐图标统一用 `icon-class` 设置样式。
- `action-icon-class` 重命名为 `icon-class`。
- 移除 `trim` 属性，输入内容处理改用 Vue trim 修饰符。[详见](https://doc.dcloud.net.cn/uni-app-x/vue/modifier.html#trim)
- 移除 `uni-easyinput` 的 `error-message` 和 `error-class`，输入校验和错误反馈改由 `uni-forms-item` 负责；错误样式仍可通过 `uni-forms-item` 的 `error-message-class`、`error-class` 自定义。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.07 | 5.31 | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| model-value | string \| number \| null | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 输入内容，支持 v-model；同时传入 value 时优先使用 modelValue |
| value | string \| number \| null | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 不使用 v-model 时传入的输入内容；同时传入 modelValue 时不生效，内容更新时不触发 update:value |
| name | string | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 原生表单控件名称，透传给 input / textarea |
| type | string | "text" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 输入类型。textarea 渲染多行输入框，password 渲染密码输入框，其余透传给原生单行输入 |
| placeholder | string | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 占位文字 |
| disabled | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否禁用 |
| maxlength | number | -1 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 最大输入长度，透传给 input / textarea |
| focus | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否聚焦 |
| confirm-type | string | "done" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 键盘右下角按钮类型；单行输入默认 done，多行输入在未设置或设置为 done 时使用 return |
| cursor-spacing | number | 0 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 光标与键盘的距离，单位 px，透传给 input / textarea |
| adjust-position | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 键盘弹起时是否自动上推页面，透传给 input / textarea |
| auto-height | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否自动增高，仅当 type 为 textarea 时生效 |
| clearable | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否显示清空图标，仅对单行 input 生效 |
| password-icon | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | type 为 password 时是否显示密码显隐图标 |
| field-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 输入框容器的自定义样式类 |
| value-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 值区的自定义样式类；Web作用于外观区域，其余平台作用于 input / textarea |
| input-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | valueClass 的兼容样式类，作用区域相同，推荐使用 valueClass |
| placeholder-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 占位文字的自定义样式类 |
| icon-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-easyinput&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-easyinput&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 清空和密码显隐图标的自定义样式类 |
| @input | Function |   |   | 输入时触发，参数为当前字符串值 |
| @focus | Function |   |   | 聚焦时触发，参数为原生 input 或 textarea 聚焦事件 |
| @blur | Function |   |   | 失焦时触发，参数为原生 input 或 textarea 失焦事件 |
| @confirm | Function |   |   | 点击键盘完成按钮时触发，参数为当前字符串值 |
| @change | Function |   |   | 失焦或点击键盘完成按钮时触发，同一次聚焦期间相同值只触发一次，参数为当前字符串值 |
| @clear | Function |   |   | 点击清空图标时触发 |
| @eyes | Function |   |   | 密码可见状态变化时触发；点击图标或可见密码因状态变化恢复隐藏时都会触发，参数为是否可见 |
| @keyboardheightchange | Function |   |   | 键盘高度变化时触发，参数为原生键盘高度事件 |
| @update:modelValue | Event |   |   | 输入内容更新时触发，用于 v-model，参数为当前字符串值 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/easyinput/easyinput.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/easyinput/easyinput.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/easyinput/easyinput

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/easyinput/easyinput

>示例
```vue
<template>
	<text class="uni-info">支持单行、多行、密码、清空、前后插槽和自定义内部样式。</text>

	<text class="uni-h4">基础输入</text>
	<uni-easyinput
		v-model="data.basicValue"
		clearable
		placeholder="请输入内容"
		value-class="test-basic-input"
		icon-class="test-clear-icon"
		@clear="onClear"
		@change="onChange"
		@confirm="onConfirm"
		@blur="handleBlur"
	/>
	<text
		class="uni-log test-basic-result"
		:data-change-count="data.changeCount"
		:data-confirm-count="data.confirmCount"
		:data-blur-count="data.blurCount"
	>当前值：{{ data.basicValue }}</text>

	<text class="uni-h4">name：原生表单控件名称</text>
	<uni-easyinput v-model="data.nameValue" name="account" placeholder="name 会透传给原生控件" />
	<text class="uni-log">当前值：{{ data.nameValue }}</text>

	<text class="uni-h4">maxlength：最大输入长度</text>
	<uni-easyinput v-model="data.maxlengthValue" :maxlength="6" placeholder="最多输入 6 个字符" />
	<text class="uni-log">当前长度：{{ data.maxlengthValue.length }}/6</text>

	<text class="uni-h4">focus：自动聚焦与程序控制焦点</text>
	<uni-easyinput
		ref="methodInputRef"
		v-model="data.focusValue"
		:focus="data.focusEnabled"
		placeholder="点击下方按钮控制焦点"
	/>
	<view class="button-row">
		<button class="small-button" size="mini" @click="toggleFocus">focus：{{ data.focusEnabled ? 'true' : 'false' }}</button>
		<button class="small-button" size="mini" @click="callFocusInput">focusInput()</button>
		<button class="small-button" size="mini" @click="callBlurInput">blurInput()</button>
	</view>

	<text class="uni-h4">confirm-type / cursor-spacing / adjust-position</text>
	<uni-easyinput v-model="data.keyboardValue" confirm-type="search" :cursor-spacing="24" :adjust-position="true" placeholder="回车显示搜索，键盘与光标间距 24px" />
	<text class="uni-log">confirm-type=search，cursor-spacing=24，adjust-position=true</text>

	<text class="uni-h4">外部值同步</text>
	<view class="button-row">
		<button class="small-button" size="mini" @click="setExternalValue(0)">设为 0</button>
		<button class="small-button" size="mini" @click="setExternalValue(null)">设为 null</button>
		<button class="small-button" size="mini" @click="setExternalValue('外部更新')">设为文本</button>
	</view>
	<uni-easyinput
		v-model="data.externalValue"
		value="后备值"
		placeholder="观察外部值同步"
		value-class="test-external-input"
	/>
	<text class="uni-log">当前值：{{ data.externalValue == null ? 'null' : data.externalValue }}</text>

	<text class="uni-h4">Vue 修饰符</text>
	<uni-easyinput
		v-model.trim="data.modifierValue"
		placeholder="首尾空格由 v-model.trim 处理"
		value-class="test-modifier-input"
	/>
	<text class="uni-log">当前值：[{{ data.modifierValue }}]</text>

	<text class="uni-h4">密码和清空</text>
	<uni-easyinput
		v-model="data.passwordValue"
		type="password"
		password-icon
		clearable
		placeholder="请输入密码"
		value-class="test-password-input"
		icon-class="test-password-icon"
		@eyes="onEyes"
	/>
	<text class="uni-log">密码显隐：{{ data.passwordVisible ? '显示' : '隐藏' }}</text>

	<text class="uni-h4">多行输入</text>
	<uni-easyinput
		v-model="data.textareaValue"
		type="textarea"
		auto-height
		placeholder="请输入多行内容"
		value-class="test-textarea"
	/>
	<text class="uni-log">当前值：{{ data.textareaValue }}</text>

	<text class="uni-h4">disable状态</text>
	<uni-easyinput
		class="state-input"
		value="disabled-secret"
		clearable
		disabled
		value-class="test-disabled-input"
		icon-class="test-disabled-icon"
	/>

	<text class="uni-h4">disable状态密码框</text>
	<uni-easyinput
		class="state-input"
		value="disabled-secret"
		type="password"
		password-icon
		clearable
		disabled
		value-class="test-disabled-input"
		icon-class="test-disabled-icon"
	/>

	<text class="uni-h4">无边框（uni-bare）</text>
	<uni-easyinput
		class="state-input"
		field-class="uni-bare"
		v-model="data.borderlessValue"
		placeholder="无边框（uni-bare）"
	/>

	<text class="uni-h4">左右插槽</text>
	<uni-easyinput v-model="data.slotValue" placeholder="请输入域名">
		<template #left>
			<text class="slot-prefix">https://</text>
		</template>
		<template #right>
			<text class="slot-suffix">.com</text>
		</template>
	</uni-easyinput>

	<text class="uni-h4">样式定制：260px 窄布局与方角</text>
	<uni-easyinput
		class="custom-root"
		v-model="data.customValue"
		clearable
		placeholder="宽度受限时保持输入区域可用"
		value-class="custom-field"
		placeholder-class="custom-placeholder"
		icon-class="custom-icon"
	/>

	<text class="uni-h4">样式定制：紫色清空图标</text>
	<uni-easyinput
		v-model="data.iconColorValue"
		clearable
		placeholder="示例：紫色清空图标"
		icon-class="custom-icon-purple"
	/>

	<text class="uni-h4">事件示例</text>
	<uni-easyinput
		v-model="data.eventValue"
		clearable
		placeholder="输入或清空观察事件"
		@update:modelValue="onUpdateModelValue"
		@input="onInput"
		@focus="onFocus"
		@blur="handleBlur"
		@confirm="onConfirm"
		@change="onChange"
		@clear="onClear"
		@keyboardheightchange="onKeyboardHeightChange"
	/>
	<text class="uni-log">update:modelValue：{{ data.eventValue }}\ninput 事件次数：{{ data.inputCount }}\nfocus 事件次数：{{ data.focusCount }}\nblur / change / confirm / clear 次数：{{ data.blurCount }} / {{ data.changeCount }} / {{ data.confirmCount }} / {{ data.clearCount }}\n键盘高度：{{ data.keyboardHeight }}</text>
</template>

<script setup lang="ts">
type Data = {
	basicValue : string,
	nameValue : string,
	maxlengthValue : string,
	focusValue : string,
	focusEnabled : boolean,
	keyboardValue : string,
	externalValue : string | number | null,
	modifierValue : string,
	passwordValue : string,
	passwordVisible : boolean,
	textareaValue : string,
	borderlessValue : string,
	slotValue : string,
	customValue : string,
	iconColorValue : string,
	eventValue : string,
	clearCount : number,
	eyesCount : number,
	changeCount : number,
	confirmCount : number,
	blurCount : number,
	inputCount : number,
	focusCount : number,
	keyboardHeight : number,
	lastChangeValue : string,
	lastConfirmValue : string
}

const data = reactive<Data>({
	basicValue: '初始内容',
	nameValue: '',
	maxlengthValue: '',
	focusValue: '',
	focusEnabled: false,
	keyboardValue: '',
	externalValue: '初始值',
	modifierValue: '',
	passwordValue: '123456',
	passwordVisible: false,
	textareaValue: '',
	borderlessValue: '',
	slotValue: '',
	customValue: '窄布局内容',
	iconColorValue: '',
	eventValue: '',
	clearCount: 0,
	eyesCount: 0,
	changeCount: 0,
	confirmCount: 0,
	blurCount: 0,
	inputCount: 0,
	focusCount: 0,
	keyboardHeight: 0,
	lastChangeValue: '',
	lastConfirmValue: ''
})

const methodInputRef = ref<any>(null)

function setExternalValue(value : string | number | null) {
	data.externalValue = value
}

function toggleFocus() {
	data.focusEnabled = !data.focusEnabled
}

function callFocusInput() {
	methodInputRef.value?.focusInput()
}

function callBlurInput() {
	methodInputRef.value?.blurInput()
}

function onUpdateModelValue(value : string) {
	data.eventValue = value
}

function onInput(value : string) {
	data.inputCount += 1
	console.log('easyinput input:', value)
}

function onFocus(event : UniInputFocusEvent | UniTextareaFocusEvent) {
	data.focusCount += 1
	console.log('easyinput focus:', event.detail.value)
}

function onClear() {
	data.clearCount += 1
}

function onEyes(visible : boolean) {
	data.passwordVisible = visible
	data.eyesCount += 1
}

function onChange(value : string) {
	data.lastChangeValue = value
	data.changeCount += 1
}

function onConfirm(value : string) {
	data.lastConfirmValue = value
	data.confirmCount += 1
}

function handleBlur(_event : UniInputBlurEvent | UniTextareaBlurEvent) {
	data.blurCount += 1
}

function onKeyboardHeightChange(event : UniInputKeyboardHeightChangeEvent) {
	data.keyboardHeight = event.detail.height
}

defineExpose({
	data,
	setExternalValue,
	toggleFocus,
	callFocusInput,
	callBlurInput
})
</script>

<style>
  @import '../../../common/uni-ui-common.css';
.button-row {
		margin-top: 10px;
		margin-bottom: 10px;
		flex-direction: row;
		flex-wrap: wrap;
		/* #ifdef WEB */
		overflow: visible;
		/* #endif */
	}

	.small-button {
		font-size: 14px;
		max-width: 100%;
		white-space: normal;
		margin: 0 8px 6px 0;
	}

	.state-input {
		margin-bottom: 10px;
	}

	.slot-prefix,
	.slot-suffix {
		font-size: 13px;
		color: var(--uni-secondary-text, rgba(60, 60, 67, 0.8));
	}

	.slot-prefix {
		padding: 0 8px 0 0;
		border-right-width: 1px;
		border-right-style: solid;
		border-right-color: var(--uni-border, #e5e5e5);
	}

	.slot-suffix {
		padding: 0 0 0 8px;
		border-left-width: 1px;
		border-left-style: solid;
		border-left-color: var(--uni-border, #e5e5e5);
	}

	.custom-root {
		width: 260px;
		border-color: var(--uni-primary-color, #007aff);
		border-radius: 0;
		background-color: var(--uni-secondary-bg, #f2f2f7);
	}

	.custom-field {
		color: var(--uni-text, #000000);
		font-size: 15px;
	}

	.custom-placeholder {
		color: var(--uni-placeholder-text, rgba(60, 60, 67, 0.3));
	}

	.custom-icon {
		color: var(--uni-primary-color, #007aff);
	}

	.custom-icon-purple {
		color: #7c3aed;
	}

	/* #ifdef WEB */

	.small-button {
		cursor: pointer;
	}

	/* #endif */

	@media (prefers-color-scheme: dark) {
		.custom-root {
			background-color: var(--uni-secondary-bg, #222222);
			border-color: var(--uni-primary-color, #409cff);
		}
		.custom-field {
			color: var(--uni-text, #d1d1d1);
		}
		.custom-placeholder {
			color: var(--uni-placeholder-text, rgba(255, 255, 255, 0.35));
		}
		.custom-icon {
			color: var(--uni-primary-color, #409cff);
		}
		.custom-icon-purple {
			color: #a78bfa;
		}
		.slot-prefix,
	.slot-suffix {
			color: var(--uni-secondary-text, rgba(255, 255, 255, 0.6));
		}
		.slot-prefix {
			border-right-color: var(--uni-border, #383838);
		}
		.slot-suffix {
			border-left-color: var(--uni-border, #383838);
		}

	}
</style>

```

:::

