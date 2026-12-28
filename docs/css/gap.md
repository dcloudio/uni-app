## gap



CSS gap 属性是用来设置网格行与列之间的间隙（gutters），该属性是 row-gap 和 column-gap 的简写形式。


### uni-app x 兼容性 <Help />
| 运行环境 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- |
| Vapor | 4.0 | 5.33 | 5.33 | 5.33 |
| VDOM |  | x | x | x |


### App平台拍平（flatten）兼容性 <Help /> @flatten_compatibility

| Android(Vapor) | iOS(Vapor) | HarmonyOS(Vapor) |
| :- | :- | :- |
| 5.33 | 5.33 | 5.33 |



### 语法
```
gap: <'row-gap'> <'column-gap'>?;
```



### 值限制
- length
- percentage




### 默认值 @default-value 
 `0`





### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/grid/gap.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/grid/gap.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/grid/gap

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/grid/gap

>示例
```vue
<template>
	<scroll-view class="page" direction="vertical">
		<GridTest :cases="cases" :reset-styles="resetStyles" />
	</scroll-view>
</template>

<script setup lang="ts">
	import GridTest from './grid-test.uvue'
	import { GridCase, GridWrite } from './grid-cases'

	const resetStyles: GridWrite[] = ['gap', 'row-gap', 'column-gap', 'grid-row-gap', 'grid-column-gap']
		.map((property): GridWrite => ({ property, value: '4px' }))

	const sideValues = ['10px', '20rpx', '5%', 'calc(3% + 4px)', '0', '4px 8px']
	const sideInvalid = ['normal', '-8px', '4px 8px 12px']
	const readGap = ['gap', 'row-gap', 'column-gap']
	const observeGap = '观察 A 与 D 之间的行距，以及 A 与 B 之间的列距。'

	const sideNote = '用双值 4px 8px 检查当前运行时如何处理长属性。' + observeGap

	const cases: GridCase[] = [
		{
			property: 'gap',
			note: '单值作用于两轴，双值按行、列顺序写入。' + observeGap,
			values: ['8px', '6px 12px', '20rpx 4%', 'calc(2% + 4px) 8px', '0', '0 12px', 'calc(2% + 4px) 20rpx'],
			read: readGap, invalid: ['normal', '-8px', '4px 8px 12px']
		},
		{ property: 'row-gap', note: sideNote, values: sideValues, read: readGap, invalid: sideInvalid },
		{ property: 'column-gap', note: sideNote, values: sideValues, read: readGap, invalid: sideInvalid },
		{
			property: 'grid-row-gap',
			note: '检查行间距别名是否与 row-gap 使用同一值。' + sideNote,
			values: sideValues, read: ['grid-row-gap', 'row-gap'], invalid: sideInvalid
		},
		{
			property: 'grid-column-gap',
			note: '检查列间距别名是否与 column-gap 使用同一值。' + sideNote,
			values: sideValues, read: ['grid-column-gap', 'column-gap'], invalid: sideInvalid
		},
		{
			title: '拒绝 grid-gap', property: 'grid-gap',
			note: '应用旧简写后，两轴间距应保持原值。',
			values: [], read: readGap, invalid: ['12px 18px']
		}
	]
</script>

<style>
	.page {
		flex: 1;
	}
</style>

```

:::


### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/gap)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.gap)

