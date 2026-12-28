## max-height



CSS属性 max-height 设置元素的最大高度。它防止height属性的使用值（used value）大于 max-height 的指定值。


### uni-app x 兼容性 <Help />
| Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- |
| 4.0 | 3.9 | 4.11 | 4.61 |


### App平台拍平（flatten）兼容性 <Help /> @flatten_compatibility

| Android(Vapor) | iOS(Vapor) | HarmonyOS(Vapor) |
| :- | :- | :- |
| 5.21 | 5.11 | 5.0 |



### 语法
```
max-height: <viewport-length>;
```



### 值限制
- length
- percentage



### max-height 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| fit-content | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 元素的最大高度根据内容可用高度自适应，当不会超过内容的最大高度 `max-content` 值。 |
| max-content | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 元素的最大高度可以扩展到内容的最大高度。 |
| min-content | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 元素的最大高度限制在内容的最小高度之内。 |
| auto | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 元素的高度可以根据其内容的高度自动扩展，但仍然受到其他相关属性（如 `height` 和 `min-height`）的影响。如果没有其他限制，元素的高度将扩展以适应内容。 |
| none | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 元素的高度不再受到任何最大高度的限制，即使元素的内容很多，也会根据内容的大小来自动扩展。 |


### 默认值 @default-value 
 `none`





### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/layout/max-height.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/layout/max-height.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/layout/max-height

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/layout/max-height

>示例
```vue
<template>
		<view class="css-page" style="flex-grow: 1;">
			<view>
				<text class="theme-label">max-height: 100px</text>
				<view class="common" style="max-height: 100px;">
					<text class="cyan-label">height: 400px</text>
				</view>
				<text class="theme-label">拍平</text>
				<view class="common" style="max-height: 100px;" flatten>
					<text class="cyan-label">height: 400px</text>
				</view>
			</view>

			<view class="uni-common-mt">
				<text class="theme-label">max-height: 50%（父容器 height: 200px）</text>
				<text class="theme-label">普通，预期 height: 100px</text>
				<view class="percentage-box">
					<view class="common" style="height: 300px; max-height: 50%; flex-shrink: 0;">
						<text class="cyan-label">height: 300px</text>
					</view>
				</view>
				<text class="theme-label">拍平，预期 height: 100px</text>
				<view class="percentage-box">
					<view class="common" style="height: 300px; max-height: 50%; flex-shrink: 0;" flatten>
						<text class="cyan-label">height: 300px</text>
					</view>
				</view>
			</view>

			<view class="uni-common-mt">
				<text class="uni-title-text">scroll-view 组件</text>
			</view>

			<view class="demo-box">
				<scroll-view class="common" style="max-height: 80px; background-color: cyan;width:100px;">
					<text class="scroll-view-label">max-height: 80px</text>
				</scroll-view>
				<scroll-view class="common" style="max-height: 120px; background-color: cyan;width:100px;">
					<text class="scroll-view-label">max-height: 120px</text>
				</scroll-view>
			</view>

			<view class="uni-common-mt">
				<text class="uni-title-text">setProperty 设置与 getPropertyValue 获取</text>
			</view>

			<!-- 普通版本 -->
			<view class="test-container">
				<view class="test-item">
					<text class="uni-subtitle-text">view 组件</text>
					<text class="uni-info">设置值: {{data.maxHeight}}</text>
					<text class="uni-info">获取值: {{data.maxHeightActual}}</text>
					<view class="test-box">
						<view ref="viewRef" class="common-dynamic test-view" :style="{ maxHeight: data.maxHeight }">
							<text class="cyan-label" style="font-size: 12px;">view</text>
						</view>
					</view>
				</view>

				<view class="test-item">
					<text class="uni-subtitle-text">text 组件</text>
					<text class="uni-info">设置值: {{data.maxHeight}}</text>
					<text class="uni-info">获取值: {{data.maxHeightActualText}}</text>
					<view class="test-box">
						<text ref="textRef" class="common-dynamic test-text" :style="{ maxHeight: data.maxHeight }">text</text>
					</view>
				</view>

				<view class="test-item">
					<text class="uni-subtitle-text">image 组件</text>
					<text class="uni-info">设置值: {{data.maxHeight}}</text>
					<text class="uni-info">获取值: {{data.maxHeightActualImage}}</text>
					<view class="test-box">
						<image ref="imageRef" class="common-dynamic test-image" :style="{ maxHeight: data.maxHeight }"
							src="/static/test-image/logo.png"></image>
					</view>
				</view>
			</view>

			<!-- 拍平版本 -->
			<view class="test-container">
				<view class="test-item">
					<text class="uni-subtitle-text">view 组件拍平</text>
					<text class="uni-info">设置值: {{data.maxHeight}}</text>
					<text class="uni-info">获取值: {{data.maxHeightActualFlat}}</text>
					<view class="test-box">
						<view ref="viewRefFlat" class="common-dynamic test-view-flatten" :style="{ maxHeight: data.maxHeight }"
							flatten>
							<text class="cyan-label" style="font-size: 12px;">view</text>
						</view>
					</view>
				</view>

				<view class="test-item">
					<text class="uni-subtitle-text">text 组件拍平</text>
					<text class="uni-info">设置值: {{data.maxHeight}}</text>
					<text class="uni-info">获取值: {{data.maxHeightActualTextFlat}}</text>
					<view class="test-box">
						<text ref="textRefFlat" class="common-dynamic test-text-flatten" :style="{ maxHeight: data.maxHeight }"
							flatten>text</text>
					</view>
				</view>

				<view class="test-item">
					<text class="uni-subtitle-text">image 组件拍平</text>
					<text class="uni-info">设置值: {{data.maxHeight}}</text>
					<text class="uni-info">获取值: {{data.maxHeightActualImageFlat}}</text>
					<view class="test-box">
						<image ref="imageRefFlat" class="common-dynamic test-image-flatten" :style="{ maxHeight: data.maxHeight }"
							flatten src="/static/test-image/logo.png"></image>
					</view>
				</view>
			</view>

			<view class="uni-common-mt uni-common-mb">
				<text class="uni-tips">第一个枚举值，'' (空字符串) - 空值情况</text>
				<enum-data-checkbox :items="maxHeightEnum" title="max-height 枚举值" @change="radioChangeMaxHeight"
					:compact="true"></enum-data-checkbox>
				<input-data :defaultValue="data.maxHeight" title="max-height 自定义值" type="text"
					@confirm="inputChangeMaxHeight"></input-data>
			</view>

			<!-- #ifndef MP-ALIPAY -->
			<view class="uni-common-mb">
				<text class="theme-label">native-view组件: max-height: 80px 和 max-height: 120px</text>
				<view class="demo-box-native">
					<view class="container-native">
						<native-view style="max-height: 80px; width:100px; height: 400px;"></native-view>
					</view>
					<view class="container-native">
						<native-view style="max-height: 120px; width:100px; height: 400px;"></native-view>
					</view>
				</view>
			</view>
			<!-- #endif -->
		</view>
</template>

<script setup lang="ts">
	import { ItemType } from '@/components/enum-data-checkbox/enum-data-checkbox-types'

	const maxHeightEnum : ItemType[] = [
		{ value: 0, name: '' },
		{ value: 1, name: '0' },
		{ value: 2, name: '0px' },
		{ value: 3, name: '100px' },
		{ value: 4, name: '150px' },
		{ value: 5, name: '80rpx' },
		{ value: 6, name: 'none' },
		{ value: 7, name: '0%' },
		{ value: 8, name: '50%' },
		{ value: 9, name: '100%' },
	]

	const data = reactive({
		maxHeight: '50px',
		maxHeightActual: '',
		maxHeightActualText: '',
		maxHeightActualImage: '',
		maxHeightActualFlat: '',
		maxHeightActualTextFlat: '',
		maxHeightActualImageFlat: ''
	})
	const viewRef = ref(null as UniElement | null)
	const textRef = ref(null as UniTextElement | null)
	const imageRef = ref(null as UniImageElement | null)
	const viewRefFlat = ref(null as UniElement | null)
	const textRefFlat = ref(null as UniTextElement | null)
	const imageRefFlat = ref(null as UniImageElement | null)

	const getPropertyValues = () => {
		data.maxHeightActual = viewRef.value?.style.getPropertyValue('max-height') ?? ''
		data.maxHeightActualFlat = viewRefFlat.value?.style.getPropertyValue('max-height') ?? ''
		data.maxHeightActualText = textRef.value?.style.getPropertyValue('max-height') ?? ''
		data.maxHeightActualTextFlat = textRefFlat.value?.style.getPropertyValue('max-height') ?? ''
		data.maxHeightActualImage = imageRef.value?.style.getPropertyValue('max-height') ?? ''
		data.maxHeightActualImageFlat = imageRefFlat.value?.style.getPropertyValue('max-height') ?? ''
	}


	const changeMaxHeight = (value : string) => {
		data.maxHeight = value
		viewRef.value?.style.setProperty('max-height', value)
		viewRefFlat.value?.style.setProperty('max-height', value)
		textRef.value?.style.setProperty('max-height', value)
		textRefFlat.value?.style.setProperty('max-height', value)
		imageRef.value?.style.setProperty('max-height', value)
		imageRefFlat.value?.style.setProperty('max-height', value)
		// 使用 nextTick 确保样式已应用后再获取值
		nextTick(() => {
			getPropertyValues()
		})
	}

	const radioChangeMaxHeight = (index : number) => {
		const selectedItem = maxHeightEnum.find((item) : boolean => item.value === index)
		if (selectedItem != null) {
			changeMaxHeight(selectedItem.name)
		}
	}

	const inputChangeMaxHeight = (value : string) => {
		changeMaxHeight(value)
	}

	onReady(() => {
		getPropertyValues()
	})

	defineExpose({
		radioChangeMaxHeight,
		data
	})
</script>

<style>
	.theme-label {
		color: var(--text-color, #333333);
	}

	.cyan-label,
	.scroll-view-label {
		color: #1a1a1a;
	}

	.common {
		width: 200px;
		height: 400px;
		background-color: cyan;
		justify-content: center;
		align-items: center;
	}

	.percentage-box {
		width: 200px;
		height: 200px;
		flex-direction: row;
		background-color: gray;
	}

	.common-dynamic {
		width: 100px;
		height: 150px;
		background-color: cyan;
	}

	.test-container {
		flex-direction: row;
		justify-content: space-between;
		margin-top: 10px;
	}

	.test-item {
		flex: 1;
		margin: 0 5px;
	}

	.test-box {
		width: 100%;
		height: 150px;
		background-color: gray;
	}

	.demo-box {
		flex-direction: row;
		margin-top: 10px;
		justify-content: space-around;
	}

	.scroll-view-label {
		font-size: 12px;
		text-align: center;
	}

	.demo-box-native {
		flex-direction: row;
		margin-top: 10px;
		justify-content: space-around;
		align-items: center;
	}

	.container-native {
		background-color: cyan;
	}
</style>

```

:::


### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/max-height)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.height.max-height)

