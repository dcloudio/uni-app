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
