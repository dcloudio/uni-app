## uni-combobox

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-combobox>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-combobox/components/uni-combobox>)




> 本 Component 是 uni ext component，需下载插件：[uni-combobox](https://ext.dcloud.net.cn/plugin?id=30347)


# uni-combobox 组合框组件

## 用途和场景

uni-combobox 是可输入可选择的组合组件。其弹出层悬浮在组件下方，区域有限，适合等选项数量较少、可输入的场景。

默认是单选模式，只能选择不能输入。此时交互形态类似HTML的select标签。

通过 `input` 具名插槽传入 input 组件后，切换为可输入、可选择的组合模式。
通过插槽传入 input，可以避免在本组件中封装太多 input 的属性、事件，方便使用者使用所有 input 功能。

## 使用方式（职责分工）

- 组件内部负责：
  - 渲染选择框、单选模式的占位文字、右侧箭头与候选浮层。
  - 计算浮层位置，下方空间不足且上方更充足时自动向上展开；浮层通过 `teleport` 渲染到页面层，不受组件尺寸裁剪。
  - 默认只读选择；组合模式下按输入内容过滤候选并高亮匹配项。
  - 同一页面最多展开一个组合框。打开另一个组合框时，当前浮层会自动关闭。
  - 点击浮层和触发器以外的区域会关闭浮层。Web 端键盘焦点移到组件外时也会关闭。
  - 小程序点击另一个组合框的触发器可直接切换，点击空白处由透明遮罩关闭浮层。
  - Web 端页面或祖先容器滚动时，浮层保持展开并跟随触发器，窗口尺寸变化时也会重新定位。支持 CSS 锚点定位的浏览器使用原生滚动跟随；旧浏览器回退到 JavaScript 坐标定位，快速滚动时可能有跟随延迟。App 端页面滚动会关闭浮层。
  - 按 Esc（Web）、返回键（App/MP）也会关闭浮层。
  - web 端键盘交互：`Tab` 聚焦后可用 `ArrowUp`/`ArrowDown` 移动高亮项、`Enter` 选中、`Esc` 关闭。
  - 候选项为空时的提示文案跟随应用语言（简体中文、繁体中文、英文、法文、拉丁文）。
- 使用者负责：
  - 传入候选字符串数组 `options`，并用 `v-model` 绑定当前值。
  - 组合模式下自行提供 input（或其它输入组件）作为 `input` 插槽内容，并把插槽提供的 `value`、`input`、`focus`、`disabled` 接到输入组件上。占位文字和样式需在输入组件上设置。
  - 通过外部样式类定制各区域外观。
  - 通过组件 ref 调用对外方法。

## 基本用法

```html
<uni-combobox :options="options" placeholder="请选择" v-model="value" />
```

```ts
const options : string[] = ['一年级', '二年级', '三年级']
const value = ref('')
```

普通单选模式下点击主体或右侧箭头打开完整候选列表，再次点击关闭浮层；点击候选项即选中并关闭浮层。

## 组合模式（可输入、可选择）

```html
<uni-combobox :options="cities" v-model="city">
  <template #input="{ value, input, focus, disabled }">
    <input
      :value="value"
      :disabled="disabled"
      :confirm-hold="true"
      placeholder="选择或输入城市"
      @input="input"
      @focus="focus"
    />
  </template>
</uni-combobox>
```

组件的 `placeholder` 和 `placeholder-class` 仅在单选模式下生效。使用 `input` 插槽时，请在插槽内的输入组件上设置 `placeholder` 和 `placeholder-class`；即使输入组件未设置占位文字，也不会使用组件的 `placeholder`。

点击输入框时打开候选浮层，已展开时再次点击保持展开，方便调整光标。输入时按包含关系过滤候选项。点击右侧箭头切换浮层开关，打开时展示完整候选列表，并高亮当前输入匹配项。禁用后不可输入、展开或选择候选项。

组合模式下的输入组件需设置 `confirm-hold`（Web 端 `confirm-hold`、App 端 `confirm-hold`）。Web 端内置 input 组件默认 `confirm-hold` 为 `false`，会在按回车时触发确认并主动失焦（`input.blur()`）；开启后回车不再失焦，用键盘选中候选后焦点仍保留在输入框中。该行为在输入组件内部于 `keyup` 阶段执行，`keydown` 中的 `preventDefault()` 无法阻止，因此必须由输入组件自身开启。

## 自定义样式

选择框、箭头、浮层与候选文字均通过外部样式类定制，组件不通过属性传递内联 css，也不对外暴露 css 变量：

```html
<uni-combobox
  :options="options"
  v-model="value"
  field-class="demo-field"
  arrow-class="demo-arrow"
  dropdown-class="demo-dropdown"
  option-text-class="demo-option-text"
  option-text-highlight-class="demo-option-highlight"
  value-class="demo-result-text"
  placeholder-class="demo-placeholder-text"
/>
```

- `field-class`：非弹出区域（选择框本体）。
- `arrow-class`：右侧箭头。
- `dropdown-class`：下拉浮层（滚动容器）。
- `option-text-class`：候选项文字；也应用于空列表提示。
- `option-text-highlight-class`：同时作用于高亮选项行和文字，可设置文字颜色、字重和整行背景；文字节点保持透明背景，避免重复叠加背景色。
- `value-class`：单选模式的结果文字和占位文字。
- `placeholder-class`：仅在单选模式未选中任何值时应用于占位文字。使用 `input` 插槽时，在插槽内的输入组件上设置 `placeholder-class`。

候选项保留行容器，文字超出时省略，选中对勾独立显示在右侧。浮层的定位、最大高度以及候选项的布局由组件内部控制，外部样式类不应覆盖这些属性。

## 事件与组件方法

`update:modelValue` 在值更新时触发，`selectChange` 仅在从候选项中选中时触发。

```html
<uni-combobox ref="comboboxRef" :options="options" v-model="value" @selectChange="onSelectChange" />
<button @click="open">打开候选</button>
<button @click="close">关闭候选</button>
<button @click="setValue">设置值并过滤</button>
```

```ts
const comboboxRef = ref<CallEasyMethodComponentPublicInstance | null>(null)

function open() {
  comboboxRef.value?.openOptions()
}

function close() {
  comboboxRef.value?.closeOptions()
}

function setValue() {
  comboboxRef.value?.setInputValue('杭州')
}
```

## 注意事项

- 候选项数组变化后需整体替换数组才会刷新过滤结果，原地修改数组元素不会触发。
- 候选较多时可在弹层内滚动。
- 组件已做暗黑适配；通过外部样式类自定义颜色时，请同步考虑暗黑下的可读性。
- 示例页面路径：`/pages/uni-ui/combobox/combobox.uvue`。




### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| options | string\[\] | \[\] | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 候选字符串数组 |
| model-value | string | "" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 当前值，支持 v-model 双向绑定 |
| placeholder | string | "" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 单选模式下无选中值时的占位文字；使用 input 插槽时请在输入组件上设置 |
| placeholder-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 单选模式下无选中值时，占位文字的自定义样式类 |
| disabled | boolean | false | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否禁用 |
| bare | boolean | false | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否让选择框使用透明背景，并去掉边框和聚焦样式 |
| field-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 非弹出区域自定义样式类 |
| arrow-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 右侧箭头自定义样式类 |
| dropdown-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 下拉浮层自定义样式类 |
| option-text-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 候选项文字自定义样式类 |
| option-text-highlight-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 候选项高亮自定义样式类，同时作用于选项行和文字，可设置整行背景和文字样式 |
| value-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-combobox&sector=miniprogram>): 5.31; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-combobox&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 单选模式结果文字自定义样式类 |
| @update:modelValue | Event |   |   | 值更新时触发 |
| @selectChange | Event |   |   | 从候选项选中时触发 |
| @selectchange | Event |   |   |   |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/combobox/combobox.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/combobox/combobox.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/combobox/combobox

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/combobox/combobox

>示例
```vue
<template>
	<text class="uni-h4">仅选择 options：候选字符串数组</text>
	<uni-combobox class="test-grade" :options="gradeOptions" placeholder="请选择年级" v-model="optionsValue" />
	<text class="uni-log test-grade-result">当前选择：{{ optionsValue }}</text>

	<text class="uni-h4">仅选择 placeholder演示</text>
	<text class="uni-info">未选择时展示占位文字</text>
	<uni-combobox :options="cityOptions" placeholder="这里展示 placeholder" v-model="placeholderValue" />

	<text class="uni-h4">仅选择 modelValue / v-model：双向绑定</text>
	<uni-combobox :options="cityOptions" v-model="modelValue" placeholder="请选择城市" />
	<text class="uni-log">当前选择：{{ modelValue }}</text>

	<text class="uni-h4">disabled：禁用状态</text>
	<uni-combobox class="test-disabled" :options="gradeOptions" v-model="disabledValue" disabled />
	<text class="uni-log test-disabled-result">禁用时不可展开或修改：{{ disabledValue }}</text>

	<text class="uni-h4">input 插槽：可输入可选择</text>
	<text class="uni-info">插槽提供 value、input、focus、disabled 四个参数，输入时按包含关系过滤候选。</text>
	<uni-combobox class="test-city" ref="cityComboboxRef" :options="cityOptions" v-model="city" @selectChange="onCityChange">
		<template #input="{ value, input, focus, disabled }">
			<input class="custom-input test-city-input" placeholder-class="custom-placeholder" :value="value" :disabled="disabled"
				:confirm-hold="true" placeholder="选择或输入城市" @focus="focus" @input="input" />
		</template>
	</uni-combobox>
	<text class="uni-log test-city-result">当前输入：{{ city }}</text>

	<text class="uni-h4">bare：透明无边框</text>
	<uni-forms v-model="bareForm">
		<uni-forms-item class="bare-form-item" name="city" label="城市" label-class="bare-form-label">
			<uni-combobox
				bare
				:options="cityOptions"
				v-model="bareForm.city"
				placeholder="请选择城市"
				placeholder-class="bare-form-placeholder"
			/>
		</uni-forms-item>
	</uni-forms>
	<text class="uni-log">当前选择：{{ bareForm.city }}</text>

	<text class="uni-h4">bare + input 插槽：透明无边框，可输入可选择</text>
	<uni-combobox bare :options="cityOptions" v-model="bareInputValue">
		<template #input="{ value, input, focus, disabled }">
			<input class="custom-input" placeholder-class="custom-placeholder" :value="value" :disabled="disabled"
				:confirm-hold="true" placeholder="选择或输入城市" @focus="focus" @input="input" />
		</template>
	</uni-combobox>
	<text class="uni-log">当前输入：{{ bareInputValue }}</text>

	<text class="uni-h4">field-class：选择框样式</text>
	<uni-combobox field-class="borderless-combobox" :options="cityOptions" v-model="borderlessValue"
		placeholder="无边框组合框" />
	<text class="uni-log">当前选择：{{ borderlessValue }}</text>

	<text class="uni-h4">arrow-class：右侧箭头样式</text>
	<uni-combobox :options="statusOptions" placeholder="请选择状态" v-model="arrowClassValue" arrow-class="demo-arrow" />
	<text class="uni-log">当前选择：{{ arrowClassValue }}</text>

	<text class="uni-h4">dropdown-class：候选浮层样式</text>
	<uni-combobox :options="cityOptions" placeholder="打开查看浮层样式" v-model="dropdownClassValue"
		dropdown-class="demo-dropdown" />
	<text class="uni-log">当前选择：{{ dropdownClassValue }}</text>

	<text class="uni-h4">option-text-class：候选项文字样式</text>
	<uni-combobox :options="statusOptions" placeholder="打开查看候选文字" v-model="optionTextClassValue"
		option-text-class="demo-option-text" />
	<text class="uni-log">当前选择：{{ optionTextClassValue }}</text>

	<text class="uni-h4">option-text-highlight-class：高亮项文字和背景样式</text>
	<uni-combobox :options="cityOptions" v-model="optionTextHighlightClassValue"
		option-text-highlight-class="demo-option-highlight" />
	<text class="uni-log">打开后当前匹配项会同时使用高亮文字和背景样式：{{ optionTextHighlightClassValue }}</text>

	<text class="uni-h4">value-class：单选结果文字样式</text>
	<uni-combobox :options="gradeOptions" v-model="valueClassValue" value-class="demo-result-text" />
	<text class="uni-log">当前选择：{{ valueClassValue }}</text>

	<text class="uni-h4">大量候选</text>
	<uni-combobox :options="largeOptions" placeholder="请选择编号" v-model="largeValue" />
	<text class="uni-log">当前选择：{{ largeValue }}</text>

	<text class="uni-h4">update:modelValue：值更新时触发</text>
	<uni-combobox class="test-update" :options="cityOptions" :model-value="updateEventValue" placeholder="请选择城市"
		@update:modelValue="onUpdateModelValue" />
	<text class="uni-log test-update-result">事件值：{{ updateEventText }}</text>

	<text class="uni-h4">selectChange：从候选项选中时触发</text>
	<uni-combobox class="test-select" :options="statusOptions" v-model="selectEventValue" placeholder="请选择状态"
		@selectChange="onSelectChange" />
	<text class="uni-log test-select-result">事件值：{{ selectEventText }}</text>

	<text class="uni-h4">组件方法：setInputValue / openOptions / closeOptions</text>
	<text class="uni-info">通过 ref 调用 openOptions 打开候选、closeOptions 关闭候选、setInputValue 设置值并以过滤模式打开。</text>
	<view class="button-row">
		<button class="demo-btn" size="mini" @click="callOpenOptions">打开候选</button>
		<button class="demo-btn" size="mini" @click="callCloseOptions">关闭候选</button>
		<button class="demo-btn" size="mini" @click="callSetInputValue">设为杭州</button>
	</view>
	<uni-combobox class="test-method" ref="comboboxRef" :options="cityOptions" v-model="methodValue" placeholder="通过方法控制" />
	<text class="uni-log test-method-result">当前值：{{ methodValue }}</text>
</template>

<script setup lang="ts">
	const optionsValue = ref<string>('')
	const placeholderValue = ref<string>('')
	const modelValue = ref<string>('')
	const disabledValue = ref<string>('三年级')
	const bareForm = ref({ city: '' })
	const bareInputValue = ref<string>('')
	const borderlessValue = ref<string>('')
	const arrowClassValue = ref<string>('')
	const dropdownClassValue = ref<string>('')
	const optionTextClassValue = ref<string>('')
	const optionTextHighlightClassValue = ref<string>('杭州')
	const valueClassValue = ref<string>('三年级')
	const updateEventValue = ref<string>('')
	const updateEventText = ref<string>('未触发')
	const selectEventValue = ref<string>('')
	const selectEventText = ref<string>('未触发')
	const city = ref<string>('杭州')
	const largeValue = ref<string>('')
	const methodValue = ref<string>('')

	const cityComboboxRef = ref<CallEasyMethodComponentPublicInstance | null>(null)
	const comboboxRef = ref<CallEasyMethodComponentPublicInstance | null>(null)

	const gradeOptions : string[] = [
		'一年级',
		'二年级',
		'三年级',
		'四年级',
		'五年级',
		'六年级',
		'初一',
		'初二',
		'初三'
	]

	const cityOptions : string[] = [
		'北京',
		'上海',
		'广州',
		'深圳',
		'杭州',
		'南昌',
		'南京',
		'苏州',
		'成都',
		'重庆',
		'武汉',
		'西安',
		'郑州'
	]

	const statusOptions : string[] = [
		'待处理',
		'处理中',
		'已完成',
		'已取消'
	]

	const largeOptions = computed(() : string[] => {
		const list : string[] = []
		for (let i = 1; i <= 120; i++) {
			const value = i < 10 ? `编号 00${i}` : (i < 100 ? `编号 0${i}` : `编号 ${i}`)
			list.push(value)
		}
		return list
	})

	function onUpdateModelValue(value : string) {
		updateEventValue.value = value
		updateEventText.value = value == '' ? '空字符串' : value
		console.log('combobox update:modelValue:', value)
	}

	function onSelectChange(value : string) {
		selectEventText.value = value
		console.log('combobox selectChange:', value)
	}

	function onCityChange(value : string) {
		console.log('city selectChange:', value)
	}

	function callOpenOptions() {
		comboboxRef.value?.openOptions()
	}

	function callCloseOptions() {
		comboboxRef.value?.closeOptions()
	}

	function callSetInputValue() {
		comboboxRef.value?.setInputValue('杭州')
	}

	function setCityInputForTest(value : string) {
		cityComboboxRef.value?.setInputValue(value)
	}

	defineExpose({ setCityInputForTest, callCloseOptions })
</script>

<style>
  @import '../../../common/uni-ui-common.css';
	.custom-input {
		flex: 1;
		width: 100%;
		font-size: 14px;
		/* #ifdef uniVersion <5.41 */
		/* 新版本组件默认会适配暗黑，无需手动控制 */
		color: var(--uni-text, #000000);
		/* #endif */
		background-color: transparent;
	}

	.custom-placeholder {
		color: var(--uni-placeholder-text, rgba(60, 60, 67, 0.3));
	}

	.bare-form-item {
		padding: 0 0 0 12px;
		border-radius: 5px;
	}

	.bare-form-label {
		font-size: 14px;
	}

	.borderless-combobox {
		border-width: 0;
	}

	.demo-arrow {
		color: var(--uni-primary-color, #007aff);
		/* #ifdef uniVersion <5.36 */
		border-right-color: var(--uni-primary-color, #007aff);
		border-bottom-color: var(--uni-primary-color, #007aff);
		/* #endif */
	}

	.demo-dropdown {
		border-color: var(--uni-primary-color, #007aff);
		border-width: 2px;
		background-color: var(--uni-dropdown-bg, #ffffff);
	}

	.demo-option-text {
		color: var(--uni-primary-color, #007aff);
		font-weight: bold;
	}

	.demo-option-highlight {
		color: var(--uni-primary-color, #007aff);
		font-weight: bold;
		background-color: var(--uni-hover-bg, rgba(0, 0, 0, 0.04));
	}

	.demo-result-text {
		color: var(--uni-primary-color, #007aff);
		font-weight: bold;
	}

	.button-row {
		flex-direction: row;
		flex-wrap: wrap;
		margin-bottom: 8px;
		/* #ifdef WEB */
		overflow: visible;
		/* #endif */
	}

	.demo-btn {
		margin-right: 8px;
		margin-bottom: 8px;
	}

	/* #ifdef WEB */

	.demo-btn {
		cursor: pointer;
	}

	.demo-btn:focus-visible {
		box-shadow: 0 0 0 1px var(--uni-primary-focus, #007aff);
	}

	/* #endif */

	@media (prefers-color-scheme: dark) {
		.custom-placeholder {
			color: var(--uni-placeholder-text, rgba(255, 255, 255, 0.35));
		}
		.demo-option-highlight {
			background-color: var(--uni-hover-bg, rgba(255, 255, 255, 0.06));
		}
		.demo-arrow,
		.demo-option-text,
		.demo-option-highlight,
		.demo-result-text {
			color: var(--uni-primary-color, #409cff);
		}
		.demo-arrow {
			/* #ifdef uniVersion <5.36 */
			border-right-color: var(--uni-primary-color, #409cff);
			border-bottom-color: var(--uni-primary-color, #409cff);
			/* #endif */
		}
		.demo-dropdown {
			border-color: var(--uni-primary-color, #409cff);
			background-color: var(--uni-dropdown-bg, #252525);
		}
		/* #ifdef WEB */
		.demo-btn:focus-visible {
			box-shadow: 0 0 0 1px var(--uni-primary-focus, #007aff);
		}
		/* #endif */
	}
</style>

```

:::



