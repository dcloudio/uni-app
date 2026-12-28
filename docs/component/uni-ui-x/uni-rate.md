---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-rate-x
---

## uni-rate

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-rate>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-rate-x/components/uni-rate>)


评分组件，使用 unicode 字符 ★/☆ 实现，分高性能只读版与可点击评分版

> 本 Component 是 uni ext component，需下载插件：[uni-rate](https://ext.dcloud.net.cn/plugin?id=27900)


# uni-rate 评分组件

## 用途和场景

评分组件，多用于购买商品后对商品进行评价、服务态度评价、用户满意度打分等场景。

## 使用方式（职责分工）

- 组件内部负责：使用 unicode 字符 ★/☆ 实现评分展示，通过修改字体样式实现各种效果；处理评分取值（0~5）、点击定位与 `v-model` 双向绑定；web 端支持鼠标点击与键盘方向键调整评分。
- 组件分两个版本，由属性 `full` 切换：
  - 高性能版（`full` 为 false）：只有一层 `text`，不显示灰星，仅显示亮星，亮星不支持小数点，不能点击，适合长列表中显示。
  - 普通版（`full` 为 true）：由背景灰星与前景亮星叠加而成，支持小数点，支持点击评分。
- 使用者负责：
  - 通过 `v-model` 或 `value` 传入评分；`readonly` 为 true 时不响应点击（`full` 为 false 时始终只读）。
  - 按需设置 `plain`（灰星镂空）、`letter-spacing`（字间距）。
  - 需要自定义样式时，通过 `star-class`（灰星）与 `star-active-class`（亮星）两个外部样式类传入样式。

## 基本用法

```html
<template>
	<!-- 可点击评分，双向绑定 -->
	<uni-rate v-model="rateValue" full :letter-spacing="10" @change="onRateChange" />

	<!-- 只读，显示灰星 -->
	<uni-rate full readonly :value="4.3" />

	<!-- 高性能只读，仅显示亮星 -->
	<uni-rate :value="4.6" />
</template>

<script setup lang="ts">
	const rateValue = ref(0)

	function onRateChange(value : number) {
		console.log('当前评分：', value)
	}
</script>
```

## 注意事项

- 高性能版只显示亮星，不支持小数，`value` 会被四舍五入为整数颗星。
- 普通版通过点击星星的横向位置计算评分，支持 0.5 等小数。
- `change` 事件回调会给出点击/键盘触发的新评分值。
- 组件样式仅通过 `star-class`、`star-active-class` 两个外部样式类自定义，不通过属性直接控制 css。
- 示例页面路径：`/pages/uni-ui/rate/rate.uvue`。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-rate&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-rate&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.07 | 5.31 | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| value | number | 0 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-rate&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-rate&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 当前评分，取值范围 0~5 的数字 |
| model-value | number | 0 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-rate&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-rate&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | v-model 绑定值，支持双向绑定，优先级高于 value |
| full | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-rate&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-rate&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否显示完整 5 颗星。为 true 时用灰星填充未选中位置；为 false 时仅显示亮星，性能更高但不支持点击交互 |
| readonly | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-rate&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-rate&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否只读，为 true 时不响应点击评分（full 为 false 时始终只读） |
| plain | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-rate&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-rate&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 灰星是否使用镂空样式（☆），为 false 时使用实心灰星（★） |
| star-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-rate&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-rate&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 灰星（未选中）的自定义样式类 |
| star-active-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-rate&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-rate&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 亮星（选中）的自定义样式类 |
| letter-spacing | number | 0 | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-rate&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-rate&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 字间距 (px) |
| @change | Function |   |   | 评分变化事件 |
| @update:modelValue | Event |   |   | v-model 绑定值变化事件 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/rate/rate.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/rate/rate.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/rate/rate

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/rate/rate

>示例
```vue
<template>
	<text class="uni-info">
	评分组件用于商品评价打分、服务态度评价、用户满意度等场景。\n
	高性能模式仅有一个text组件，不可修改评分，适合长列表中显示的场景。\n
	普通模式可以通过点击星星进行评分，且专门调大字号、调宽间距以适合点击。
	</text>

	<text class="uni-h4">高性能：只读，不显示灰星，不支持小数</text>
		<uni-rate :value="3.6"/>
	<text class="uni-h4">只读，显示灰星</text>
		<uni-rate full readonly/>
	<text class="uni-h4">只读，小数4.3</text>
		<uni-rate full readonly :value="4.3"/>
	<text class="uni-h4">只读，value大于5超限测试</text>
		<uni-rate full readonly :value="100"/>
	<text class="uni-h4">只读，value小于0超限测试</text>
		<uni-rate full readonly :value="-1"/>
	<text class="uni-h4">未选中的星星为镂空状态 + letterSpacing组件属性</text>
		<uni-rate full :value="3.5" :plain="true" :letter-spacing="10" star-class="big-font" star-active-class="big-font" />
	<text class="uni-h4">未选中的星星为实心且响应change事件</text>
		<uni-rate full :letter-spacing="10" star-class="big-font" star-active-class="big-font" @change="onRateChange" />
	<text class="uni-h4">响应点击并双向绑定响应式变量</text>
		<uni-rate full :letter-spacing="10" v-model="data.vModelRateValue" star-class="big-font" star-active-class="big-font" />
		<text class="uni-log">{{data.vModelRateValue}}</text>
	<text class="uni-h4">向右偏移 100px，点击评分</text>
		<view id="rate-offset-test" class="offset-rate">
			<uni-rate full v-model="data.offsetRateValue" :letter-spacing="10" star-class="big-font" star-active-class="big-font" />
		</view>
		<text class="uni-log">当前评分：{{ data.offsetRateValue }}</text>
	<text class="uni-h4">只读，不触发change</text>
		<uni-rate readonly :value="5" @change="onRateChange" />
	<text class="uni-h4">高性能只读，自定义大小和颜色（class方式），此时小数不生效</text>
		<uni-rate :value="4.6" star-active-class="high-perf-custom" />
	<text class="uni-h4">高性能只读，自定义间隔letter-spacing（class方式）</text>
		<uni-rate :value="4" star-active-class="big-letter-spacing"/>
	<text class="uni-h4">自定义默认颜色和选中颜色 class方式</text>
		<uni-rate :value="3" full star-class="custom-default big-font" star-active-class="custom-selected big-font"/>
	<text class="uni-h4">只读，程序动态赋值，不触发change</text>
		<uni-rate :value="data.rateValue" @change="onRateChange"/>
</template>
<script setup lang="ts">
	type Data = {
		vModelRateValue: number
		rateValue: number
		offsetRateValue: number
	}

	const data = reactive<Data>({
		vModelRateValue: 0,
		rateValue: 0,
		offsetRateValue: 0
	})

	let interval = 0

	function onRateChange(value: number) {
		console.log('onRateChange received value:', value, 'type:', typeof value)

		// 检查值是否有效
		if (isNaN(value)) {
			console.error('Invalid value received:', value)
			uni.showToast({
				title: '无效值: ' + value,
				position: "bottom"
			})
			return
		}

		uni.showToast({
			title: 'rate改变:' + value,
			position: "bottom"
		})
	}

	// 动态赋值示例
	onMounted(() => {
		// 每2秒改变一次评分值
		interval = setInterval(() => {
			data.rateValue = Math.floor(Math.random() * 6) // 0-5之间的随机整数
		}, 2000)
	})

	onUnmounted(() => {
		if (interval != 0) {
			clearInterval(interval)
		}
	})

	defineExpose({
		data,
		onRateChange
	})
</script>
<style>
	@import '../../../common/uni-ui-common.css';
.offset-rate {
	margin-left: 100px;
	align-self: flex-start;
}
.custom-default {
	color: var(--uni-system-gray-2, #aeaeb2);
}
.custom-selected {
	color: var(--uni-primary-color, #007aff);
}
.high-perf-custom {
	font-size: 32px;
	color: var(--uni-primary-color, #007aff);
}
.big-letter-spacing {
	letter-spacing: 10px;
}
.big-font {
	font-size: 24px;
}
@media (prefers-color-scheme: dark) {
	.custom-default {
		color: var(--uni-system-gray-2, #777777);
	}
	.custom-selected,
	.high-perf-custom {
		color: var(--uni-primary-color, #409cff);
	}
}
</style>

```

:::


