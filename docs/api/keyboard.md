<!-- ## uni.hideKeyboard(options) @hidekeyboard -->

## uni.hideKeyboard(options?) @hidekeyboard

[issues](<https://issues.dcloud.net.cn/?mid=api.device.keyboard.hideKeyboard>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-keyboard>)


隐藏键盘


### hideKeyboard 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/device/keyboard/wx.hideKeyboard.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=hideKeyboard&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 4.71 | 4.71 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 | 描述 |
| :- | :- | :- | :- |
| options | **HideKeyboardOptions** | 否 | uni.hideKeyboard参数定义 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| success | (res: HideKeyboardSuccess) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.71; iOS: 4.71; HarmonyOS: 4.61 | uni.hideKeyboard成功回调函数定义 |
| fail | (res: HideKeyboardFail) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.71; iOS: 4.71; HarmonyOS: 4.61 | uni.hideKeyboard失败回调函数定义 |
| complete | (res: any) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.71; iOS: 4.71; HarmonyOS: 4.61 | uni.hideKeyboard完成回调函数定义 | 








<!-- ## uni.onKeyboardHeightChange(callback) @onkeyboardheightchange -->

## uni.onKeyboardHeightChange(callback) @onkeyboardheightchange

[issues](<https://issues.dcloud.net.cn/?mid=api.device.keyboard.onKeyboardHeightChange>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-keyboard>)


监听键盘高度变化事件


在input和textarea组件上也有事件用于监听键盘高度变化。本API为全局API，可以全局监听键盘弹出收起和高度变化，尤其是App内嵌web-view中的键盘变化，无法在组件上监听，只能使用本API全局监听。

### onKeyboardHeightChange 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/device/keyboard/wx.onKeyboardHeightChange.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=onKeyboardHeightChange&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 4.41 | 5.31 | 4.71 | 4.71 | 5.08 |


### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| callback | (res: [OnKeyboardHeightChangeCallbackResult](#onkeyboardheightchangecallbackresult-values)) => void | 是 | Web: x | uni.onKeyboardHeightChange参数定义 | 

### OnKeyboardHeightChangeCallbackResult 的属性值 @onkeyboardheightchangecallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| height | number | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.71; iOS: 4.71; HarmonyOS: 5.08 | 键盘高度 |


### 返回值 

| 类型 |
| :- |
| number |
 


**注意**
微信小程序不支持返回值。





<!-- ## uni.offKeyboardHeightChange(id) @offkeyboardheightchange -->

## uni.offKeyboardHeightChange(id?) @offkeyboardheightchange

[issues](<https://issues.dcloud.net.cn/?mid=api.device.keyboard.offKeyboardHeightChange>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-keyboard>)


移除键盘高度变化事件的监听函数


### offKeyboardHeightChange 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/device/keyboard/wx.offKeyboardHeightChange.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=offKeyboardHeightChange&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 4.41 | 5.31 | 4.71 | 4.71 | 5.08 |


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| id | number | 否 | Web: x | 


**注意**
微信小程序不支持 number 类型的参数，需传入 callback。








## uni.onKeyboardAnimationChange(callback) @onkeyboardanimationchange

[issues](<https://issues.dcloud.net.cn/?mid=api.device.keyboard.onKeyboardAnimationChange>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-keyboard>)


监听键盘弹出或收起时动画的进度变化事件

### onKeyboardAnimationChange 兼容性 <Help /> 
| Android | iOS | HarmonyOS |
| --- | --- | --- |
| 5.41 | 5.41 | 5.41 |


### 参数 

| 名称 | 类型 | 必填 | 描述 |
| :- | :- | :- | :- |
| callback | (res: [OnKeyboardAnimationChangeCallbackResult](#onkeyboardanimationchangecallbackresult-values)) => void | 是 | uni.onKeyboardAnimationChange参数定义 | 

### OnKeyboardAnimationChangeCallbackResult 的属性值 @onkeyboardanimationchangecallbackresult-values 

| 名称 | 类型 | 必备 | 描述 |
| :- | :- | :- | :- |
| height | number | 是 | 当前键盘高度，单位 px |
| state | string | 是 | 键盘动画状态 |

#### state 的属性描述

| 合法值 |
| :- |
| "start" |
| "running" |
| "end" |









## uni.offKeyboardAnimationChange(callback?) @offkeyboardanimationchange

[issues](<https://issues.dcloud.net.cn/?mid=api.device.keyboard.offKeyboardAnimationChange>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-keyboard>)


移除键盘动画进度变化事件的监听函数

### offKeyboardAnimationChange 兼容性 <Help /> 
| Android | iOS | HarmonyOS |
| --- | --- | --- |
| 5.41 | 5.41 | 5.41 |


### 参数 

| 名称 | 类型 | 必填 | 描述 |
| :- | :- | :- | :- |
| callback | (res: [OnKeyboardAnimationChangeCallbackResult](#onkeyboardanimationchangecallbackresult-values)) => void | 否 | uni.onKeyboardAnimationChange参数定义 | 

### OnKeyboardAnimationChangeCallbackResult 的属性值 @onkeyboardanimationchangecallbackresult-values 

| 名称 | 类型 | 必备 | 描述 |
| :- | :- | :- | :- |
| height | number | 是 | 当前键盘高度，单位 px |
| state | string | 是 | 键盘动画状态 |

#### state 的属性描述

| 合法值 |
| :- |
| "start" |
| "running" |
| "end" |









## 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/keyboard/keyboard.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/keyboard/keyboard.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/keyboard/keyboard

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/keyboard/keyboard

>示例
```vue
<template>
	<view class="container uni-theme-root">
		<view class="input-section">
			<input id="uni-input-box" class="input-box" type="text" v-model="data.inputValue"
				placeholder="点击输入框显示键盘" :focus="data.isFocus" :hold-keyboard="true"
				@focus="data.isFocus = true" @blur="data.isFocus = false" />
			<textarea id="uni-textarea-box" class="input-box textarea-box" placeholder="Textarea 多行输入"
				:focus="data.textareaFocus" :adjust-position="false" :hold-keyboard="true"
				@focus="data.textareaFocus = true" @blur="data.textareaFocus = false" />
			<!-- #ifdef APP -->
			<web-view id="keyboard-webview" class="keyboard-webview" src="/hybrid/html/keyboard-input.html"
				@load="data.webViewReady = true" />
			<!-- #endif -->
			<button class="hide-button" @click="hideKeyboard">隐藏键盘</button>
		</view>
		<!-- #ifdef APP -->
		<text class="test-description">分别点击下方三个输入框，键盘应弹出，底部按钮随键盘上移。点击“隐藏键盘”后，按钮应回到原位，键盘高度归零。</text>
		<!-- #endif -->
		<!-- #ifndef APP -->
		<text class="test-description">分别点击下方两个输入框，应能正常输入。点击“隐藏键盘”后，输入框应失去焦点。</text>
		<!-- #endif -->
		<view class="status-section">
			<!-- #ifdef WEB -->
			<text class="info-text">Web 端不支持监听键盘高度和动画</text>
			<!-- #endif -->
			<!-- #ifndef WEB -->
			<text class="info-text">键盘高度: {{data.keyboardHeight}}px</text>
			<text class="info-text">键盘状态: {{data.keyboardStatus}}</text>
			<!-- #endif -->
			<!-- #ifdef APP -->
			<button id="toggle-keyboard-details" class="details-toggle" size="mini" @click="showDetails = !showDetails">{{ showDetails ? '隐藏动画状态' : '查看动画状态' }}</button>
			<view v-if="showDetails" id="keyboard-details" class="animation-details">
				<text class="info-text">动画：{{keyboardAnimationData.keyboardAnimationState}}</text>
				<text class="info-text">动画高度：{{keyboardAnimationData.keyboardAnimationHeight}}px</text>
				<text class="info-text">事件数：{{keyboardAnimationData.keyboardAnimationEventCount}}</text>
				<text class="info-text">最近事件：{{keyboardAnimationData.keyboardAnimationLog}}</text>
			</view>
			<!-- #endif -->
		</view>
	</view>
	<!-- #ifdef APP -->
	<view id="keyboard-animation-panel" class="keyboard-panel" :style="keyboardPanelStyle">
		<button id="keyboard-composer-hint" size="mini" @click="data.isFocus = true">键盘跟随动画</button>
		<button id="keyboard-dismiss" size="mini" @click="hideKeyboard">收起键盘</button>
	</view>
	<!-- #endif -->
</template>

<script setup lang="ts">

// 使用reactive包装数据，便于自动化测试获取
const data = reactive({
	inputValue: '',
	isFocus: false,
	textareaFocus: false,
	webViewReady: false,
	keyboardHeight: 0,
	keyboardStatus: '未显示',
})

// #ifdef APP
const showDetails = ref(true)
let keyboardHeightChangeId : number | null = null
const keyboardBottomSafeArea = uni.getWindowInfo().safeAreaInsets.bottom
const keyboardAnimationData = reactive({
	keyboardAnimationHeight: 0,
	keyboardAnimationState: '未开始',
	keyboardAnimationEventCount: 0,
	keyboardAnimationLog: '无'
})
const keyboardPanelStyle = computed(() => ({
	bottom: `${keyboardBottomSafeArea}px`,
	// 面板原本已位于安全区上方，不重复计算安全区；回调已平滑，无需再加 transition。
	transform: `translateY(-${Math.max(0, keyboardAnimationData.keyboardAnimationHeight - keyboardBottomSafeArea)}px)`
}))

function getKeyboardPanelBottom() : number {
	return uni.getElementById('keyboard-animation-panel')?.getBoundingClientRect()?.bottom ?? -1
}

const keyboardAnimationChangeCallback = (res : OnKeyboardAnimationChangeCallbackResult) => {
	keyboardAnimationData.keyboardAnimationHeight = res.height;
	keyboardAnimationData.keyboardAnimationState = res.state;
	keyboardAnimationData.keyboardAnimationEventCount += 1;
	keyboardAnimationData.keyboardAnimationLog = `${res.state}:${res.height.toFixed(1)}`;
};
// #endif

function hideKeyboard() {
	data.isFocus = false;
	data.textareaFocus = false;
	// #ifndef WEB
	uni.hideKeyboard();
	// #endif
}

// #ifndef WEB
onReady(() => {
	// 监听键盘高度变化
	const keyboardHeightChangeCallback = (res : OnKeyboardHeightChangeCallbackResult) => {
		data.keyboardHeight = res.height;
		data.keyboardStatus = res.height > 0 ? '显示中' : '已隐藏';
	};
	// #ifdef APP
	keyboardHeightChangeId = uni.onKeyboardHeightChange(keyboardHeightChangeCallback);
	uni.onKeyboardAnimationChange(keyboardAnimationChangeCallback);
	// #endif
	// #ifndef APP
	uni.onKeyboardHeightChange(keyboardHeightChangeCallback);
	// #endif
})

onUnload(() => {
	// 页面卸载时移除监听
	// #ifdef APP
	if (keyboardHeightChangeId != null) {
		uni.offKeyboardHeightChange(keyboardHeightChangeId);
		keyboardHeightChangeId = null;
	}
	uni.offKeyboardAnimationChange(keyboardAnimationChangeCallback);
	// #endif
	// #ifndef APP
	uni.offKeyboardHeightChange();
	// #endif
})
// #endif

defineExpose({
	data,
	// #ifdef APP
	keyboardAnimationData,
	keyboardBottomSafeArea,
	getKeyboardPanelBottom,
	// #endif
	hideKeyboard
})
</script>

<style>
.container {
	padding: 20px;
}
.input-section {
	margin-bottom: 20px;
}
.test-description {
	margin-bottom: 20px;
	font-size: 13px;
	line-height: 20px;
	color: #8a8f98;
}
.input-box {
	width: 100%;
	height: 40px;
	padding: 0 10px;
	margin-bottom: 10px;
	box-sizing: border-box;
	border: 1px solid var(--border-color, #ccc);
	border-radius: 4px;
	color: var(--text-color, #333);
}
.textarea-box {
	height: 64px;
	padding: 8px 10px;
}
.keyboard-webview {
	flex: none;
	height: 48px;
	margin-bottom: 10px;
}
.hide-button {
	background-color: #007aff;
	color: #fff;
}
.status-section {
	margin-top: 20px;
}
.info-text {
	margin-bottom: 10px;
	font-size: 16px;
	color: var(--text-color, #333);
}
.details-toggle {
	margin: 4px 0 10px;
}
.keyboard-panel {
	position: absolute;
	left: 0;
	right: 0;
	flex-direction: row;
	padding: 10px 16px;
	background-color: var(--page-background-color, #efeff4);
}
</style>

```

:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

