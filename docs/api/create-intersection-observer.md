## uni.createIntersectionObserver(component?, options?) @createintersectionobserver

[issues](<https://issues.dcloud.net.cn/?mid=api.ui.createIntersectionObserver>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-createIntersectionObserver>)


创建并返回一个 IntersectionObserver 对象实例


### createIntersectionObserver 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/wxml/IntersectionObserver.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=createIntersectionObserver&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 5.41 | 5.41 | 5.41 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| component | any | 否 |
| options | **CreateIntersectionObserverOptions** | 否 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| thresholds | Array&lt;any&gt; | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41 | 所有阈值 |
| initialRatio | number | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41 | 初始的相交比例 |
| observeAll | boolean | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41 | 是否同时观测多个参照节点（而非一个） |
| nativeMode | boolean | 否 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41 | 需要基础库： `3.5.7`<br/><br/>是否使用原生观察器模式。<br/> | 


### 返回值 

| 类型 |
| :- |
| [IntersectionObserver](#intersectionobserver-values) |

#### IntersectionObserver 的方法 @intersectionobserver-values 

#### relativeTo(selector: string, margins?: any): IntersectionObserver; @relativeto
relativeTo
使用选择器指定一个节点，作为参照区域之一

##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| selector | string | 是 |
| margins | any | 否 | 


##### 返回值 

| 类型 |
| :- |
| IntersectionObserver |
 

#### relativeToViewport(margins?: any): IntersectionObserver; @relativetoviewport
relativeToViewport
指定页面显示区域作为参照区域之一

##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| margins | any | 否 | 


##### 返回值 

| 类型 |
| :- |
| IntersectionObserver |
 

#### observe(targetSelector: string, callback: ObserveCallback): void; @observe
observe
指定目标节点并开始监听相交状态变化情况

##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| targetSelector | string | 是 |
| callback | (result: [ObserveResult](#observeresult-values)) => void | 是 | 

##### ObserveResult 的属性值 @observeresult-values 

| 名称 | 类型 | 必备 | 描述 |
| :- | :- | :- | :- |
| id | string | 是 | 节点 ID，没有设置时为空字符串 |
| intersectionRatio | number | 是 | 相交比例 |
| intersectionRect | **ObserveNodeRect** | 是 | 相交区域的边界。 |
| boundingClientRect | **ObserveNodeRect** | 是 | 相交区域的边界。 |
| relativeRect | **ObserveNodeRect** | 是 | 相交区域的边界。 |
| time | number | 是 | 相交检测时的时间戳 |

#### intersectionRect 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| left | number | 是 |
| right | number | 是 |
| top | number | 是 |
| bottom | number | 是 |
| width | number | 是 |
| height | number | 是 |

#### boundingClientRect 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| left | number | 是 |
| right | number | 是 |
| top | number | 是 |
| bottom | number | 是 |
| width | number | 是 |
| height | number | 是 |

#### relativeRect 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| left | number | 是 |
| right | number | 是 |
| top | number | 是 |
| bottom | number | 是 |
| width | number | 是 |
| height | number | 是 |



#### disconnect(): void; @disconnect
disconnect
停止监听



 


### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/create-intersection-observer/create-intersection-observer.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/create-intersection-observer/create-intersection-observer.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/create-intersection-observer/create-intersection-observer

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/create-intersection-observer/create-intersection-observer

>示例
```vue
<template>
	<view class="observer-page">
		<page-head :title="data.title"></page-head>
		<view class="uni-padding-wrap uni-common-mt">
			<view class="uni-title uni-common-mt">
				{{data.appear ? '小球出现' : '小球消失'}}
			</view>
			<scroll-view class="scroll-view" :scroll-top="data.scrollTop">
				<view class="scroll-area">
					<text class="notice">向下滚动让小球出现</text>
					<view class="ball"></view>
				</view>
			</scroll-view>
			<navigator url="/pages/API/create-intersection-observer/intersection-observer-batch"><button class="uni-common-mt">批量监听多个元素</button></navigator>
			<navigator url="/pages/API/create-intersection-observer/intersection-observer-multi-root"><button class="uni-common-mt">嵌套多根节点（嵌套滚动）</button></navigator>
		</view>
	</view>
</template>
<script setup lang="ts">
	let observer: IntersectionObserver | null = null;

	type DataType = {
		appear: boolean;
		title: string;
		testRes: ObserveResult | null;
		scrollTop: number;
	}

	const initData: DataType = {
		appear: false,
		title: 'intersectionObserver',
		testRes: null,
		scrollTop: 0
	}
	const data = reactive(initData)

	onReady(() => {
		observer = uni.createIntersectionObserver(getCurrentInstance()!.proxy!, {});
		observer.relativeTo('.scroll-view').observe('.ball', (res: ObserveResult) => {
			data.testRes = res;
			if (res.intersectionRatio > 0 && !data.appear) {
				data.appear = true;
			} else if (res.intersectionRatio <= 0 && data.appear) {
				data.appear = false;
			}
		})
	})

	onUnload(() => {
		if (observer) {
			observer.disconnect()
		}
	})

	defineExpose({
		data
	})
</script>
<style>
	.scroll-view {
		height: 200px;
		background-color: var(--list-background-color, #fff);
		border: 1px solid var(--border-color, #ccc);
		box-sizing: border-box;
	}

	.scroll-area {
		height: 650px;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.notice {
		margin-top: 75px;
		margin:75px 0 200px 0;
		color: var(--text-color, #333333);
	}

	.ball {
		width: 100px;
		height: 100px;
		background: #4cd964;
		border-radius: 100px;
	}
</style>

```

:::



## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

