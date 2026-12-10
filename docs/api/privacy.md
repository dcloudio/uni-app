## 隐私API
因为uni-app下开发者的js代码执行较晚，所以框架提供了原生隐私协议框，但自定义性较差。

uni-app x并不需要这套机制，开发者的代码就是原生代码，执行时机很早，可以自己弹出隐私协议政策。（如在app launch生命周期中弹出dialogPage的协议框）

但应用开发者和插件开发者，需要监听和共享隐私协议是否同意。所以提供了如下一批能力。

- `uni.getPrivacySetting`：获取用户是否同意了隐私协议
- `uni.resetPrivacyAuthorization`：重置隐私协议状态。适用于隐私协议变更，需要重新同意的场景
- `uni.onPrivacyAuthorizationChange`、`uni.offPrivacyAuthorizationChange`：监听和取消监听用户是否同意隐私协议
- 在 [button组件](../component/button.md)中，提供了属性open-type="agreePrivacyAuthorization"。之所以同意隐私协议是按钮，而不是API，是因为需要用户真实的同意。避免插件作者通过API非正常设置隐私协议为同意。所以开发者务必在隐私协议的同意按钮处使用 open-type="agreePrivacyAuthorization" 的 button组件。
- `manifest.json`中， `app` 节点下`initPrivacyAuthorization` 为 `auto` 时，安卓、鸿蒙平台隐私状态初始值为 `disagree`，iOS平台隐私状态初始值为 `agree`

<!-- ## uni.getPrivacySetting(options) @getprivacysetting -->

::: sourceCode
## uni.getPrivacySetting(options) @getprivacysetting

> issues: https://issues.dcloud.net.cn/?mid=api.base.privacy.getPrivacySetting


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-privacy

:::

获取隐私协议状态

### getPrivacySetting 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/doc/search?q=getPrivacySetting&amp;sector=miniprogram","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=getPrivacySetting&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","4.31","4.31","5.0"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","4.31","4.31","4.61"],["VDOM UTS 插件","","","","","4.31",""]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3,4,5]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3,4,5]},{"group":0,"environment":"vdomPlugin","sharedColumns":[5]}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **GetPrivacySettingOptions** | 是 | Web: x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- |  :-: | :- |
| success | (result: [GetPrivacySettingSuccessResult](#getprivacysettingsuccessresult-values)) => void | 否 | null | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.31; iOS: 4.31; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.31; iOS: 4.31; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.31; HarmonyOS:  | 接口调用成功的回调函数 |
| fail | (result: any) => void | 否 | null | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.31; iOS: 4.31; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.31; iOS: 4.31; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.31; HarmonyOS:  | 接口调用失败的回调函数 |
| complete | (result: any) => void | 否 | null | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.31; iOS: 4.31; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.31; iOS: 4.31; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.31; HarmonyOS:  | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### GetPrivacySettingSuccessResult 的属性值 @getprivacysettingsuccessresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| needAuthorization | boolean | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.31; iOS: 4.31; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.31; iOS: 4.31; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.31; HarmonyOS:  | 是否需要用户授权隐私协议(用户之前同意过返回false，没同意过则返回true) |




<!-- UTSAPIJSON.getPrivacySetting.example -->



<!-- ## uni.resetPrivacyAuthorization() @resetprivacyauthorization -->

::: sourceCode
## uni.resetPrivacyAuthorization() @resetprivacyauthorization

> issues: https://issues.dcloud.net.cn/?mid=api.base.privacy.resetPrivacyAuthorization


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-privacy

:::

重置隐私协议状态为未同意

适用于隐私协议变更，需要重新同意的场景。

### resetPrivacyAuthorization 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.31","4.31","5.0"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.31","4.31","4.61"],["VDOM UTS 插件","","","4.31",""]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3]},{"group":0,"environment":"vdomPlugin","sharedColumns":[3]}],"status":"PARTIALLY_SUPPORTED"}' />






<!-- UTSAPIJSON.resetPrivacyAuthorization.example -->



<!-- ## uni.onPrivacyAuthorizationChange(callback) @onprivacyauthorizationchange -->

::: sourceCode
## uni.onPrivacyAuthorizationChange(callback) @onprivacyauthorizationchange

> issues: https://issues.dcloud.net.cn/?mid=api.base.privacy.onPrivacyAuthorizationChange


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-privacy

:::

开启监听隐私协议状态改变

### onPrivacyAuthorizationChange 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.31","4.31","5.0"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.31","4.31","4.61"],["VDOM UTS 插件","","","4.31",""]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3]},{"group":0,"environment":"vdomPlugin","sharedColumns":[3]}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| callback | (res: [PrivacyChangeResult](#privacychangeresult-values)) => void | 是 | Web: x | 

### PrivacyChangeResult 的属性值 @privacychangeresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| needAuthorization | boolean | 是 | 运行环境: Vapor; Web: x; Android: 4.31; iOS: 4.31; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 4.31; iOS: 4.31; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.31; HarmonyOS:  | 是否需要用户授权隐私协议(用户之前同意过返回false，没同意过则返回true) |


### 返回值 

| 类型 |
| :- |
| number |
 


<!-- UTSAPIJSON.onPrivacyAuthorizationChange.example -->



<!-- ## uni.offPrivacyAuthorizationChange(id) @offprivacyauthorizationchange -->

::: sourceCode
## uni.offPrivacyAuthorizationChange(id) @offprivacyauthorizationchange

> issues: https://issues.dcloud.net.cn/?mid=api.base.privacy.offPrivacyAuthorizationChange


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-privacy

:::

取消监听隐私协议状态改变

### offPrivacyAuthorizationChange 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.31","4.31","5.0"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.31","4.31","4.61"],["VDOM UTS 插件","","","4.31",""]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3]},{"group":0,"environment":"vdomPlugin","sharedColumns":[3]}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| id | number | 是 | Web: x | 开启监听隐私协议状态改变返回的id | 




<!-- UTSAPIJSON.offPrivacyAuthorizationChange.example -->



## 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/privacy/privacy.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/privacy/privacy.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/privacy/privacy
```uvue
<template>
	<view class="uni-padding-wrap">
		<page-head :title="title"></page-head>
    <view class="item-box">
      <text>当前应用隐私授权状态:</text>
      <text>{{ appPrivacy }}</text>
    </view>
    <!-- #ifdef MP -->
    <view class="item-box">
      <text>隐私授权协议的名称:</text>
      <text>{{ privacyContractName }}</text>
    </view>
    <!-- #endif -->
    <view>
      <button class="privacy-button" type="primary" @tap="getPrivacySetting">
        获取隐私协议授权状态
      </button>
      <button class="privacy-button" type="primary" open-type="agreePrivacyAuthorization">
        同意隐私协议专用按钮
      </button>
      <!-- #ifdef APP -->
      <button class="privacy-button" type="primary" @tap="resetPrivacyAuthorization">
        重置隐私协议授权状态
      </button>
      <button class="privacy-button" @tap="openPrivacyDialog">
        显示隐私政策弹框
      </button>
      <!-- #endif -->
    </view>
	</view>
</template>

<script setup lang="ts">
	const title = ref('隐私信息授权')
	const appPrivacy = ref('未获取')
	const privacyContractName = ref("")
	const listenId = ref(0)

	const getPrivacySetting = () => {
		uni.getPrivacySetting({
			success: (res) => {
				appPrivacy.value = res.needAuthorization ? "未同意" : "已同意"
				// #ifdef MP
				privacyContractName.value = res.privacyContractName
				// #endif
			}
		})
	}

	const resetPrivacyAuthorization = () => {
		uni.resetPrivacyAuthorization()
	}

	const openPrivacyDialog = () => {
		uni.openDialogPage({
			url: '/pages/component/button/privacy',
		})
	}

	onReady(() => {
		// #ifdef APP
		//添加 隐私协议监听
		const id = uni.onPrivacyAuthorizationChange((res) => {
			appPrivacy.value = res.needAuthorization ? "未同意" : "已同意"
			const privacyState = "监听到隐私协议状态已变更为 " + appPrivacy.value;
			uni.showToast({
				"position": "bottom",
				"title": privacyState
			})
		})
		listenId.value = id;
		uni.showToast({
			"position": "bottom",
			"title": "开启监听隐私协议状态"
		})
		// #endif
	})

	onUnload(() => {
		// #ifdef APP
		//注销监听
		uni.offPrivacyAuthorizationChange(listenId.value)
		listenId.value = 0;
		uni.showToast({
			"position": "bottom",
			"title": "已停止监听隐私协议状态"
		})
		// #endif
	})

</script>

<style>
.item-box {
    margin-bottom: 10px;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
  }
.privacy-button{
  margin-top: 5px;
  margin-bottom: 5px;
}
</style>

```
:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | 运行环境: Vapor; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

