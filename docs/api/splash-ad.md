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








## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

