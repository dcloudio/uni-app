# 开屏广告

开屏广告在 App 启动时展示。接入开屏广告本身无需编写广告加载或展示代码。本API用于开启广告后，在客户端动态决定是否显示开屏广告。

在 [uni-ad 后台](https://uniad.dcloud.net.cn/)开通开屏广告后，只需在 `manifest.json` 中配置 `uni-ad` 模块和广告 SDK，重新打包后即可生效。App 启动时会自动请求并展示开屏广告。具体步骤见[开屏广告 manifest 配置](../collocation/manifest-modules.md#uni-ad)。

但开启广告后，有时需要动态控制，比如对会员免广告。那就需要本 API 了。

如下2个 API 可以实现在运行时查询或控制下次冷启动时是否展示开屏广告。

## uni.getSplashAd() @getsplashad

[issues](<https://issues.dcloud.net.cn/?mid=api.ad.splashAd.getSplashAd>)


同步返回开屏广告禁用状态，未设置时默认为 false。

### getSplashAd 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=getSplashAd&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getSplashAd&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 5.41 | 5.41 | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |




### 返回值 

| 类型 | 描述 |
| :- | :- |
| **GetSplashAdResult** | 开屏广告开关状态。 |

#### GetSplashAdResult 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| disable | boolean | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.41; iOS: 5.41; HarmonyOS: x | 开屏广告禁用状态，默认 false。 | 




## uni.setSplashAd(options) @setsplashad

[issues](<https://issues.dcloud.net.cn/?mid=api.ad.splashAd.setSplashAd>)


设置开屏广告开关，用于控制下次冷启动是否允许展示开屏广告。

### setSplashAd 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=setSplashAd&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setSplashAd&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 5.41 | 5.41 | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |


### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| options | **SetSplashAdOptions** | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=setSplashAd&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setSplashAd&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; HarmonyOS: x | 开屏广告开关及成功、失败、完成回调。 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| disable | boolean | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.41; iOS: 5.41; HarmonyOS: x | true 禁用下次冷启动的开屏广告，false 开启。 |
| success | (result: SetSplashAdSuccess) => void | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.41; iOS: 5.41; HarmonyOS: x | 设置已生效时调用。 |
| fail | (result: [UniError](/err-spec.md#unierror)) => void | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.41; iOS: 5.41; HarmonyOS: x | 设置失败时调用。 |
| complete | (result: any) => void | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.41; iOS: 5.41; HarmonyOS: x | 调用结束时执行，传入成功结果或失败信息。 | 






## 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/splash-ad/splash-ad.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/splash-ad/splash-ad.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/splash-ad/splash-ad
```uvue
<template>
	<view>
		<page-head title="开屏广告"></page-head>
		<view class="uni-padding-wrap">
			<text class="uni-title">开关控制应用是否允许展示开屏广告。</text>
			<text selectable>SDK 读取值：{{ status }}</text>
			<!-- #ifdef APP-ANDROID -->
			<text class="uni-title">Android 读取本地缓存，未获取到缓存时默认返回 disable=false。</text>
			<!-- #endif -->
			<view class="uni-btn-v">
				<button type="primary" :disabled="pending" @click="getSplashAd">获取开屏广告状态</button>
				<button :disabled="pending" @click="setSplashAd(true)">禁用开屏广告</button>
				<button :disabled="pending" @click="setSplashAd(false)">启用开屏广告</button>
			</view>
			<text selectable>设置结果：{{ message }}</text>
		</view>
	</view>
</template>

<script setup lang="ts">
	const pending = ref(false)
	const status = ref('尚未读取')
	const message = ref('尚未设置')

	const getSplashAd = () => {
		const result = uni.getSplashAd()
		status.value = result.disable ? '已禁用（disable=true）' : '允许展示（disable=false）'
		console.log('[开屏广告] uni.getSplashAd 返回', result, status.value)
	}

	const setSplashAd = (disable: boolean) => {
		const action = disable ? '禁用' : '启用'
		pending.value = true
		message.value = `正在${action}开屏广告…`
		console.log('[开屏广告] uni.setSplashAd 请求', action, 'disable=', disable)
		uni.setSplashAd({
			disable: disable,
			success: (res) => {
				// 成功回调返回空对象，开关状态由 getSplashAd 单独读取。
				message.value = `${action}成功（disable=${disable}）`
				console.log('[开屏广告] uni.setSplashAd success', res, message.value)
				getSplashAd()
			},
			fail: (err) => {
				message.value = `${action}失败（${err.errCode}）：${err.errMsg}`
				console.error('[开屏广告] uni.setSplashAd fail', err.errSubject, err.errCode, err.errMsg)
			},
			complete: (res) => {
				pending.value = false
				console.log('[开屏广告] uni.setSplashAd complete', res)
			}
		})
	}

	onShow(() => {
		getSplashAd()
	})
</script>

```
:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

