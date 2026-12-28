---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-badge-view
---

## uni-badge-view

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-badge-view>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-badge-view/components/uni-badge-view>)


数字角标（徽章）组件

> 本 Component 是 uni ext component，需下载插件：[uni-badge-view](https://ext.dcloud.net.cn/plugin?id=27844)


# uni-badge-view 数字角标

## 用途和场景

数字角标（徽章）组件，用于在元素周围展示消息提醒，包括红点、数字或文字角标。常见于按钮、列表项、九宫格图标等需要提示“有新内容”的位置。

## 使用方式

badge组件有多种用法：

1. 独立显示
	如果没有slot内容，视为要显示独立的红点和数字，此时不是角标，就是普通的红点和圆背景数字。
	在按钮或列表项的右侧，独立显示数字。也可以显示红点，但这种场景数字更多一些。

2. 作为一个容器组件，包含一个slot，在包裹内容的右上角显示一个角标view。
	badge组件包裹一个目标view时，badge组件内部的角标view的中心点位于目标view的右上角顶点。
	此时角标view是通过transform位移到右上角的，实际内容已经超出了容器本身。
	所以需要注意容器的父级的设置，留出超出容器的尺寸（即top和right边距需要留出角标view的高度和宽度的一半），避免被父级裁剪。

## 职责分工
- 组件内部负责：
  - 无 slot 内容时，独立显示红点或数字/文字，此时不是角标，而是普通的红点或圆底数字。
  - 有 slot 内容时，作为容器包裹目标内容，并把角标定位到目标内容的右上角（角标中心位于目标内容右上角顶点）。
- 使用者负责：
  - 角标是通过 `transform` 位移到右上角的，实际绘制已超出容器本身。包裹内容时，务必给角标的父级预留出超出容器的空间（top、right 各留出角标尺寸的一半），避免角标被父级裁剪。
  - 通过 `badge-class` 外部样式类定制角标外观（前景、背景、位置等）。角标本质是一个 `text` 组件，可覆盖其各类样式。

## text 属性的语义

`text` 的不同取值代表不同效果：

- 值为 `"0"`：不显示角标，此时默认直接显示 slot 子内容、不包裹外层，减少层级、提升性能。
- 值为 `""`（空字符串）：显示一个长宽为 8px 的红色圆点。
- 其他文字：显示为圆角红底圈套文字的角标。

## 基本用法

```vue
<template>
  <!-- 独立红点 -->
  <uni-badge-view />

  <!-- 独立数字 -->
  <uni-badge-view text="9" />

  <!-- 作为容器，在内容右上角显示角标 -->
  <uni-badge-view text="99+">
    <view class="avatar"></view>
  </uni-badge-view>
</template>
```

## 自定义样式

通过 `badge-class` 外部样式类定制角标：

```vue
<uni-badge-view text="HOT" badge-class="my-badge">
  <view class="content"></view>
</uni-badge-view>
```

```css
.my-badge {
  background-color: #6f42c1;
  color: #ffff00;
}
```

## 注意事项

- 组件包裹内容时，角标绘制会超出容器，务必给父级预留空间，避免被 `overflow: hidden` 裁剪。
- `text` 为 `"0"` 时默认不包裹内容；若存在多个子 slot 且需要保留包裹层以稳定 flex 方向，可将 `always-wrap-with-content` 设为 `true`。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-badge-view&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-badge-view&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.08 | 5.31 | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| text | string | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-badge-view&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-badge-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | badge 的内容。为 "0" 时不显示 badge；为空字符串时显示圆点；有文字则显示文字 |
| badge-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-badge-view&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-badge-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | badge 的样式类，用于覆盖内置 class |
| always-wrap-with-content | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-badge-view&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-badge-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 当有 slot 内容时，即使 text 为 "0" 也保留包裹层（badge-wrap），避免多个子 slot 时 flex 方向错乱 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/badge-view/badge-view.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/badge-view/badge-view.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/badge-view/badge-view

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/badge-view/badge-view

>示例
```vue
<template>
	<text class="uni-h4">设置margin-top和margin-right避免被父裁剪</text>
	<view>
		<uni-badge-view text="99+" style="margin-top: 8px;margin-right: 8px;">
			<view style="width: 50px; height: 20px; background-color: green;"></view>
		</uni-badge-view>
	</view>
	<text class="uni-h4">badge动态设置text属性：</text>
	<text class="uni-info">输入0不显示badge，空字符串显示红点，输入其他显示文字</text>
	<input v-model="data.dynamicBadgeText" placeholder="输入badge text属性" class="demo-input" />
	<uni-badge-view :text="data.dynamicBadgeText" style="margin-top: 8px;margin-right: 8px;">
		<view style="width: 20px;height: 20px;background-color: green;"></view>
	</uni-badge-view>

	<text class="uni-h4">不显示badge：</text>
	<uni-badge-view text="0">
		<view style="width: 20px;height: 16px;background-color: green;"></view>
	</uni-badge-view>

	<!-- always-wrap-with-content：text 为 "0" 时仍保留包裹层（badge-wrap），避免多个子 slot 时 flex 方向错乱 -->
	<text class="uni-h4">always-wrap-with-content（text 为 0 仍保留包裹层）：</text>
	<uni-badge-view text="0" always-wrap-with-content>
		<view style="width: 20px;height: 16px;background-color: green;"></view>
		<view style="width: 20px;height: 16px;background-color: orange;"></view>
	</uni-badge-view>

	<text class="uni-h4">不包裹内容的圆点：</text>
	<uni-badge-view text="">
	</uni-badge-view>

	<text class="uni-h4">不包裹内容的文字：</text>
	<uni-badge-view text="1" badge-class="align-self-start" /> <!-- 在flex方向为竖时，默认横向拉伸，需要设flex-start避免 -->

	<text class="uni-h4">文字样式：</text>
	<uni-badge-view text="3">
		<view style="width: 80px;">
			<text>20px区域</text>
		</view>
	</uni-badge-view>

	<view style="margin-bottom: 10px;overflow: visible;"> <!--  添加 overflow: visible 兼容内部宽度不够使角标被裁剪 -->
		<text class="uni-h4">99+是自己写的，不会自动计算max</text>
		<uni-badge-view text="99+">
			<view style="width: 80px; background-color: #6c757d; ">
				<text style="color: white;">50px区域</text>
			</view>
		</uni-badge-view>
	</view>

	<text class="uni-h4">窄内容角标示例</text>
	<uni-badge-view text="99+">
		<view style="width: 10px; height: 20px; background-color: green;"></view>
	</uni-badge-view>

	<text class="uni-h4">自定义badge-class（绿色badge）：</text>
	<uni-badge-view text="NEW" badge-class="custom-badge-text">
		<view style="height: 24px; background-color: #ffc107; ">
			<text>24px区域</text>
		</view>
	</uni-badge-view>

	<text class="uni-h4">自定义样式badge-class（紫色badge）：</text>
	<uni-badge-view text="HOT" badge-class="custom-badge-purple">
		<view style="height: 24px; background-color: #dc3545; ">
			<text style="color: white;">24px区域</text>
		</view>
	</uni-badge-view>

	<text class="uni-h4">红点默认样式：</text>
	<uni-badge-view>
		<button size="mini">按钮</button>
	</uni-badge-view>

	<text class="uni-h4">空文字（红点模式）：</text>
	<uni-badge-view text="">
		<view style="height: 24px; background-color: #17a2b8; border-radius: 4px; ">
			<text style="color: white;">24px区域</text>
		</view>
	</uni-badge-view>

	<text class="uni-h4">button组件中badge文字：</text>
	<button size="mini">按钮&nbsp;<uni-badge-view text="9" badge-class="button-badge"/></button>
	<!-- TODO: 安卓不渲染。 -->

	<text class="uni-h4">模拟按钮中badge文字：</text>
	<view class="demo-button">
		<text>模拟按钮&nbsp;</text>
		<uni-badge-view text="9" />
	</view>

	<text class="uni-h4">模拟按钮中badge红点：</text>
	<view class="demo-button">
		<text>模拟按钮&nbsp;</text>
		<uni-badge-view />
	</view>

</template>

<script setup lang="ts">
	type Data = {
		dynamicBadgeText : string
	}

	const data = reactive<Data>({
		dynamicBadgeText: "0"
	})

	defineExpose({
		data
	})
</script>

<style>
	@import '../../../common/uni-ui-common.css';
.demo-input {
		width: 100%;
		height: var(--uni-field-min-height, 32px);
		box-sizing: border-box;
		border: 1px solid var(--uni-border, #e5e5e5);
		border-radius: var(--uni-field-border-radius, 5px);
		background-color: var(--uni-field-fill, #ffffff);
		padding: 0px var(--uni-field-padding-left, 8px);
		font-size: 14px;
		/* #ifdef uniVersion <5.36 */
		color: var(--uni-text, #000000);
		/* #endif */
	}
	.align-self-start { align-self: flex-start; }

	/* #ifdef WEB */
	.button-badge { display: inline-block; }
	/* #endif */

	.custom-badge-purple {
		background-color: var(--uni-system-indigo, #5856d6);
		color: #ffffff;
	}

	.custom-badge-text {
		background-color: var(--uni-system-green, #34c759);
		color: black;
	}

	.custom-badge-dot {
		background-color: var(--uni-system-green, #34c759);
		width: 16px;
		height: 16px;
		border-radius: 16px;
	}

	.demo-button {
		width: 150px;
		height: 30px;
		background-color: var(--uni-button-fill, #f8f8f8);
		border-radius: var(--uni-field-border-radius, 5px);
		align-items: center;
		justify-content: center;
		flex-direction: row;
	}

	@media (prefers-color-scheme: dark) {
		.demo-input {
			background-color: var(--uni-field-fill, #232323);
			border-color: var(--uni-border, #383838);
			/* #ifdef uniVersion <5.36 */
			color: var(--uni-text, #d1d1d1);
			/* #endif */
		}
		.custom-badge-purple { background-color: var(--uni-system-indigo, #818cff); }
		.custom-badge-text,
		.custom-badge-dot { background-color: var(--uni-system-green, #40d878); }
		.demo-button { background-color: var(--uni-button-fill, #343434); }
	}
</style>

```

:::


