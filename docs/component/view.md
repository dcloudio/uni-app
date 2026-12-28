<!-- ## view -->

## view

[issues](<https://issues.dcloud.net.cn/?mid=component.view-container.view>)


> 组件类型：UniViewElement 

 基本视图容器

view组件是 uni-app x 最基本的视图容器，它的作用类似于HTML中的div标签。


### 兼容性 <Help />
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/view.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=view&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 3.9 | 4.11 | 4.61 |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| hover-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "none" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 指定按下去的样式类。当 hover-class="none" 时，没有点击态效果 |
| hover-stop-propagation | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 指定是否阻止本节点的祖先节点出现点击态(祖先节点：指根节点到该节点路径上的所有节点都是这个节点的祖先节点) |
| hover-start-time | number | 50 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 按住后多久出现点击态，单位毫秒 |
| hover-stay-time | number | 400 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 手指松开后点击态保留时间，单位毫秒 |
| flatten | boolean | false | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/view.html>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=view&pageIndex=1&pageSize=10&source=doc_top&type=all>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 是否拍平组件。拍平后存在事件、截图及 CSS 等限制，详见[拍平限制说明](https://doc.dcloud.net.cn/uni-app-x/component/common.html#flatten)。 |

#### hover-class说明@hover-class

- 为什么使用`hover-class`？使用 css :active伪类来实现点击态，很容易触发，并且滚动或滑动时点击态不会消失，体验较差。小程序平台均给view引入了`hover-class`，考虑到跨端兼容和体验，建议使用 `hover-class` 属性来实现点击态效果。并且App平台目前暂不支持css伪类。
- HBuilder 5.36+ ios/harmony 开始支持透传属性 `hover-stop-propagation`、`hover-start-time`、`hover-stay-time`
- 微信小程序/支付宝小程序 暂不支持透传

设置hover-class，默认效果是按下时延迟50ms启动，松手后维持时间400ms消失，这会导致延迟感比较明显。
这些默认值保持了与小程序相同，但推荐开发者手动设置hover-start-time、hover-stay-time。
以Button组件为例，这两个值分别是 hover-start-time="20"、hover-stay-time="70"。





#### 默认文字颜色 @text-color

HBuilder 5.41+，Web 蒸汽模式下，`view` 默认使用 `color: var(--uni-text)`，不会继承父节点的文字颜色。直接写在 `view` 中的文字（如 `<view>你好</view>`）使用该 `view` 的文字颜色。

如需跨平台设置文字颜色，建议使用 [text](./text.md#text-color) 组件并在其上设置 `color`。详见[样式不继承](../css/README.md#stylenoextends)。

#### App平台@app
- HBuilder4.0以下版本`hover-class`属性App端与微信小程序效果一样，手指按下进入`hover-class`状态后，手指移动就会取消`hover-class`状态
- HBuilder4.0及以上版本App端调整为手指在view范围内移动不会取消`hover-class`状态，手指移动到view范围之外才会取消`hover-class`状态


#### 获取原生view对象@nativeview

为增强uni-app x组件的开放性，从 `HBuilderX 4.25` 起，UniElement对象提供了 [getAndroidView](../dom/unielement.md#getandroidview) 和 [getIOSView](../dom/unielement.md#getiosview) 方法。

该方法可以获取到 view 组件对应的原生对象，即Android的`ViewGroup`对象、iOS的`UIView`对象。

进而可以调用原生对象提供的方法，这极大的扩展了组件的能力。

**Android 平台：**

获取view组件对应的UniElement对象，通过UniElement对象的[getAndroidView](../dom/unielement.md#getandroidview-2)函数获取组件原生ViewGroup对象

```uts
//导入安卓原生ViewGroup对象
import ViewGroup from "android.view.ViewGroup"

//通过view组件定义的id属性值，获取view标签的UniElement对象
const viewElement = uni.getElementById(id)
//UniElement.getAndroidView设置泛型为安卓底层ViewGroup对象, 直接获取ViewGroup 如果泛型不匹配会返回null
if(viewElement != null) {
	//viewGroup就是view组件对应的原生view对象
	const viewGroup = viewElement.getAndroidView<ViewGroup>()
	if(viewGroup != null) {
		// viewGroup.xx 即可使用ViewGroup的方法
	}
}
```

+ getAndroidView 方法需要在 uts 插件中使用。

**iOS 平台：**

获取view组件对应的UniElement对象，通过UniElement对象的[getIOSView](../dom/unielement.md#getiosview)函数获取组件原生UIView对象

```uts
//通过 view 组件定义的 id 属性值，获取 view 标签的 UniElement 对象
const viewElement = uni.getElementById(id)
//获取原生 view
const view = viewElement?.getIOSView();
if (view != null && view instanceof UIView) {
    // view.xx 即可使用UIView的方法
}

```

+ getIOSView 方法需要在 uts 插件中使用。

更多示例请参考 uts 插件 [uts-get-native-view](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/uni_modules/uts-get-native-view/utssdk/app-ios/index.uts)

注意：
- 鸿蒙平台蒸汽模式无法获取到原生view对象
- 设置flatten属性后，无法获取原生view对象

### 子组件 @children-tags
支持所有组件

### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/view/view.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/view/view.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/view/view

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/view/view

>示例
```vue
<template>
	<page-head title="view"></page-head>
	<scroll-view style="flex: 1" :scroll-top="data.scroll_top">
		<view class="uni-padding-wrap uni-common-mt">
			<!-- view样式大合集 -->
			<text class="uni-title-text">view样式大合集</text>
			<view class="styled-view-row">
				<view class="styled-view">
					<text class="demo-text">普通view</text>
				</view>
				<view class="styled-view" flatten>
					<text class="demo-text" flatten>拍平view</text>
				</view>
			</view>

			<text class="uni-title-text">自定义组件：右边拍平</text>
			<view class="styled-view-row">
				<child></child>
				<child flatten></child>
			</view>

			<text class="uni-title-text">Hover 点击态效果</text>
			<view class="styled-view-row">
				<view id="view" class="main" :hover-class="data.hover_class ? 'is-parent-hover' : 'none'">
					<view id="view-child1" class="test-view" :hover-class="data.hover_class ? 'is-hover' : 'none'" :hover-stop-propagation="data.stop_propagation"
						:hover-start-time="data.start_time" :hover-stay-time="data.stay_time">
					</view>
				</view>
			</view>

			<text class="uni-title-text">自定义组件 Hover 属性透传</text>
			<view class="styled-view-row">
				<view class="main">
					<child id="hover-child" :hover-class="data.hover_class ? 'is-hover' : 'none'" :hover-stop-propagation="data.stop_propagation"
						:hover-start-time="data.start_time" :hover-stay-time="data.stay_time">
					</child>
				</view>
			</view>


			<view class="content">
				<boolean-data :value="false" title="是否指定按下去的样式类" @change="change_hover_class_boolean"></boolean-data>
				<boolean-data :value="false" title="是否阻止本节点的祖先节点出现点击态"
					@change="change_stop_propagation_boolean"></boolean-data>
				<enum-data-checkbox
					v-model="data.start_time"
					:items="data.start_time_enum"
					title="按住后多久出现点击态"
				/>
				<enum-data-checkbox
					v-model="data.stay_time"
					:items="data.stay_time_enum"
					title="手指松开后点击态保留时间"
				/>
			</view>

			<!-- #ifdef VUE3-VAPOR && !MP-ALIPAY -->
			<navigator url="/pages/template/4050/4050">
				<button style="margin:20px;">组件性能测试</button>
			</navigator>
			<!-- #endif -->
		</view>
	</scroll-view>

</template>
<script setup lang="ts">
	import Child from './child.uvue'

	// 使用reactive解决ref数据在自动化测试中无法访问
	const data = reactive({
		hover_class: false,
		stop_propagation: false,
		start_time: 50,
		stay_time: 400,
		start_time_enum: [{ "value": 50, "name": "50毫秒" }, { "value": 200, "name": "200毫秒" }],
		stay_time_enum: [{ "value": 400, "name": "400毫秒" }, { "value": 200, "name": "200毫秒" }],
		scroll_top: 0
	})

	const change_hover_class_boolean = (checked: boolean) => {
		data.hover_class = checked
	}

	const change_stop_propagation_boolean = (checked: boolean) => {
		data.stop_propagation = checked
	}

	type HoverChildRectType = {
		left : number,
		top : number,
		width : number,
		height : number,
	}

	// 计算自定义组件根节点在屏幕中的位置（用于自动化测试点击）
	const get_hover_child_rect = () : HoverChildRectType | null => {
		const el = uni.getElementById("hover-child")
		const rect = el?.getBoundingClientRect() ?? null
		if (rect == null) {
			return null
		}
		return {
			left: rect.left,
			top: rect.top,
			width: rect.width,
			height: rect.height,
		}
	}

	defineExpose({
		data,
		get_hover_child_rect
	})
</script>

<style>
	.styled-view-row {
		flex-direction: row;
		background-color: var(--list-background-color, #ffffff);
		justify-content: space-around;
		height: 120px;
		align-items: center;
	}

	/* view样式大合集 */
	.styled-view {
		width: 80px;
		height: 80px;
		margin: 5px;
		padding: 5px;
		border: 2px solid #007aff;
		border-radius: 8px;
		background-color: #f0f8ff;
		box-shadow: 0 2px 4px rgba(0, 122, 255, 0.2);
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		opacity: 0.95;
		position: relative;
		transform: rotate(45deg);
	}

	.demo-text {
		font-size: 12px;
		color: #007aff;
		font-weight: 500;
	}

	.main {
		padding: 15px 0;
		flex-direction: row;
		flex: 1;
		justify-content: center;
	}

	.test-view {
		height: 80px;
		width: 80px;
		background-color: var(--background-color, #efeff4);
	}

	.is-hover {
		background-color: #179b16;
	}

	.is-parent-hover {
		background-color: #aa0000;
	}

</style>

```

:::

### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/view.html)


view是Drawable的组件，也就是可以在view上调用绘制API自绘内容。它类似canvas，但不需要单独的canvas组件，在view上就可以直接draw。[详见](../dom/drawablecontext.md)
