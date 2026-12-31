# uni-rate 评分组件

## 用途和场景

评分组件，多用于购买商品后对商品进行评价、服务态度评价、用户满意度打分等场景。支持只读展示和可交互评分。

rate组件包括只读和可交互2种模式，无论哪种模式都最小化组件数量、尽快使用拍平，保障高性能。

rate组件在各个平台适配了良好的体验。比如PC平台支持鼠标悬停预览、键盘方向键调整。手机平台支持触摸区域扩大、连续触摸预览。

## 设计说明

组件分两种模式，由 `editable` 切换（默认 `false`，即默认只读）：

### 只读模式（`editable` 为 false）

只读模式用于展示评星结果，常见于列表中。对性能要求较高。不可点击每颗星星，所以视觉紧凑。

不引入额外字体，使用 unicode 字符 ★/☆。

只读模式无默认字号。

只读模式又分是否显示背景灰星2种情况。

- 默认（`show-back-star`属性 为 false）

	此时组件仅有单个 `text` 显示整数颗亮星，性能最高，适合长列表；不支持小数，数值四舍五入后取整显示。
	修改样式时，只需在组件根上使用class设置文字样式即可。

- `show-back-star` 为 true 时：

	显示背景层的灰星，即 back-star。
	此时组件有一个父view，里面放了2个text在重叠的位置，active-star 盖在上面，通过text组件宽度变化来体现分数，此时可以表达小数。

	修改文字样式时，通过 `star-active-class` 和 `star-back-class`）设置，两类需同字号、同字间距，否则会上下错位。

### 可交互模式（`editable` 为 true）

editable 时，组件由1个父view和5个拍平的text组件组成，点击、按键时通过修改每个text组件的颜色来显示当前的选择分数。

在触屏设备上，为方便触摸，每颗星星的长宽扩大到40px，font-size默认24px。

为保证不同设备中严格水平对齐控制，editable 模式使用 [uni-icons](https://doc.dcloud.net.cn/uni-app-x/component/uni-ui-x/uni-icons.html) 字体图标的实心星展示评分。
与只读状态的星星样式并不一样。

如果独立字体加载失败，会回退到unicode 字符 ★。

支持触摸拖动预览、松手提交，Web PC 端支持鼠标悬停预览、点击提交及键盘方向键调整。

仅支持整数评分。

支持 v-modal。

`disable` 为 true 时禁用交互，外观与尺寸保持可编辑态。

## 使用方式（职责分工）

- 组件内部负责：
	组件负责初始值显示；在 editable 时负责对外提供用户的选择。
- 使用者负责：
  - 通过 `v-model` 或 `model-value` 传入评分（0~5）；`value` 为废弃别名，内部取值优先级为 `modelValue ?? value`。
  - 按模式设置 `show-back-star`（仅只读生效）、`back-star-plain`、`editable`、`disable`。
  - 自定义颜色、字号、间距通过两个外部样式类：`star-back-class`（未选中星/背景灰星，兼容旧 `star-class`）与 `star-active-class`（选中星/前景亮星）。
  - 外部样式类需让两类保持**相同字号**和**对称的水平间距**（如左右 `padding` 相同），以保证 5 格等宽与命中准确。

## 基本用法

```html
<template>
	<!-- 只读（默认）：单层亮星，性能最高，不支持小数 -->
	<uni-rate :model-value="4" />

	<!-- 只读，显示灰星并支持小数 -->
	<uni-rate show-back-star :model-value="4.3" />

	<!-- 只读，未选中星为镂空 -->
	<uni-rate show-back-star back-star-plain :model-value="3.5" />

	<!-- 可交互评分，双向绑定，监听 change -->
	<uni-rate editable v-model="rateValue" @change="onRateChange" />

	<!-- 可交互，禁用交互 -->
	<uni-rate editable disable :model-value="3" />

	<!-- 自定义颜色、字号与间距（两类 class 需同字号与对称间距） -->
	<uni-rate
		editable
		v-model="rateValue"
		star-back-class="my-back my-gap"
		star-active-class="my-active my-gap"
	/>
</template>

<script setup lang="ts">
	const rateValue = ref(0)

	function onRateChange(value : number) {
		console.log('当前评分：', value)
	}
</script>

<style>
	.my-back {
		color: #aeaeb2;
	}
	.my-active {
		color: #007aff;
	}
	.my-gap {
		font-size: 20px;
		padding-left: 6px;
		padding-right: 6px;
	}
</style>
```

## 注意事项

- **取值与 0 分**：`modelValue` / `value` 超出 0~5 会被截断到边界，非法值按 0 处理。0 分只能由外部赋值（或 Web 键盘方向键从 1 减到 0）；触摸、鼠标点击按星格计算，左起第一格为 1 分，最小 1 分，不会产生 0 分。`change` 与 `update:modelValue` 仅在用户交互提交时触发，程序修改 `modelValue` 不会触发。
- **只读模式**：`show-back-star` 为 false 时只显示亮星（整数，四舍五入），不支持小数；为 true 时支持小数显示，`back-star-plain` 控制未选中/背景星是否使用镂空 `☆`（选中星始终为实心 `★`）。只读模式不响应任何触摸/鼠标/键盘事件，也不拦截页面滚动。
- **可交互模式**：
  - 仅支持整数 1~5 评分；触摸拖动时实时预览变色，松手时提交并触发一次 `change` 和 `update:modelValue`；Web 鼠标悬停只预览不触发事件，移出恢复，点击才提交；Web 键盘方向键/上下键每次增减 1，减到 0 也可提交。
  - 触屏布局（App、小程序及 Web 触屏设备）由内联样式锁定：容器 `200px × 40px`，5 个星格各 `40px × 40px`，星间距固定为 0。外部 class 无法修改触屏星格宽高，也不会响应外部字间距/边距；触屏设备不区分外部间距，如需缩小星星应使用字号。交互态拖动时会阻止页面滚动，`disable` 或只读时不拦截滚动。
  - PC 布局（Web 上 `(hover: hover) and (pointer: fine)` 判定）不设置高度与宽度，由文字与外部样式自然撑开，星间距、字号、padding 由外部 class 控制。建议给 `star-back-class` 与 `star-active-class` 设置相同字号与对称的水平间距，否则会导致五格不等宽和命中偏差。触屏布局星格固定为 `40×40`，默认字号 24px，外部字号不要超过星格高度 40px，否则会被裁剪。
  - Web PC 端可交互容器支持 Tab 聚焦与 `:focus-visible` 焦点框（`--uni-primary-focus` 1px）；`disable` 时不可聚焦、无指针样式，不响应任何交互。
- **禁用与只读差异**：`disable` 仅对 `editable` 生效；只读模式设置 `disable` 无额外效果。`disable` 时外观、尺寸、灰星保持可编辑态不变，仅不响应交互。
- **废弃别名与移除属性**：
  - 废弃别名：`value` → `modelValue`、`plain` → `backStarPlain`、`star-class` → `star-back-class`；新属性优先，别名仅为兼容保留，请尽快迁移。
  - 已移除：`readonly`（改为 `editable`，默认只读）、`full`（改为 `show-back-star`）、`letter-spacing`（不再提供，间距统一通过外部 class 控制）。
- 组件样式仅通过 `star-back-class`、`star-active-class` 外部样式类自定义，不通过属性直接控制 css；默认亮星/灰星颜色已适配暗黑模式。只读模式不设置 `font-size`，默认显示大小跟随父级/宿主默认文字大小。
- 示例页面路径：`/pages/uni-ui/rate/rate.uvue`。

## 变更说明

相对 1.0.2 的破坏性变更：

- 移除属性 `readonly`、`full`、`letter-spacing` 及相关平台宽度补偿逻辑。迁移方式：旧 `<uni-rate :value="4.3" full />` → `<uni-rate show-back-star :model-value="4.3" />`；旧可点击评分 `<uni-rate v-model="rate" full :readonly="false" />` → `<uni-rate editable v-model="rate" />`。
- 新增 `editable`（默认 false，改为默认只读）、`show-back-star`（默认 false）、`back-star-plain`、`disable`、`star-back-class`；保留 `star-active-class`；`modelValue` 成为主属性并支持 `v-model`。
- 废弃 `value`、`plain`、`star-class`，保留为兼容别名（JSDoc 已标记 `@deprecated`）。
- 可交互模式重构为单层 5 个等宽星格：仅整数评分，支持触摸拖动预览/松手提交、Web PC 鼠标悬停预览/点击提交/键盘方向键；触屏 `200×40`、星格 `40×40` 内联锁定，PC 不设高度与宽度、由文字与外部样式自然撑开；不再需要 `letter-spacing` 补偿。
- 只读模式维持两种展示结构：默认单层亮星（不支持小数）；`show-back-star` 双层灰亮星叠加支持小数；只读模式不再内置默认 `font-size`，字号由父级继承或外部样式类指定。`back-star-plain` 替代 `plain` 控制未选中/背景星镂空。
