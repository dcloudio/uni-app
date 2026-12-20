# 开屏广告

开屏广告在 App 启动时展示。接入开屏广告本身无需编写广告加载或展示代码。本API用于开启广告后，在客户端动态决定是否显示开屏广告。

在 [uni-ad 后台](https://uniad.dcloud.net.cn/)开通开屏广告后，只需在 `manifest.json` 中配置 `uni-ad` 模块和广告 SDK，重新打包后即可生效。App 启动时会自动请求并展示开屏广告。具体步骤见[开屏广告 manifest 配置](../collocation/manifest-modules.md#uni-ad)。

但开启广告后，有时需要动态控制，比如对会员免广告。那就需要本 API 了。

如下2个 API 可以实现在运行时查询或控制下次冷启动时是否展示开屏广告。

## uni.getSplashAd() @getsplashad

[issues](<https://issues.dcloud.net.cn/?mid=api.ad.splashAd.getSplashAd>)


开屏状态获取，同步返回开屏广告的禁用状态。调用此接口前，需联系商务申请权限。

### getSplashAd 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=getSplashAd&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getSplashAd&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- |
| <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 5.41 | 5.41 |




### 返回值 

| 类型 | 描述 |
| :- | :- |
| **GetSplashAdResult** | disable 为 true 表示已禁用，false 表示允许展示。 |

#### GetSplashAdResult 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| disable | boolean | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 是否禁用下次冷启动的开屏广告。默认 false。 | 




## uni.setSplashAd(options) @setsplashad

[issues](<https://issues.dcloud.net.cn/?mid=api.ad.splashAd.setSplashAd>)


开屏相关状态设置，用于控制下次冷启动时是否禁用开屏广告。调用此接口前，需联系商务申请权限。

### setSplashAd 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=setSplashAd&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setSplashAd&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- |
| <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 5.41 | 5.41 |


### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| options | **SetSplashAdOptions** | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=setSplashAd&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setSplashAd&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 开屏广告开关及成功、失败、完成回调。 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| disable | boolean | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | true 禁用下次启动的开屏广告，false 启用。 |
| success | (result: SetSplashAdSuccess) => void | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 设置已生效时调用。 |
| fail | (result: [SetSplashAdFail](#setsplashadfail-values)) => void | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 设置失败时调用，参数包含错误码和错误信息。 |
| complete | (result: any) => void | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 调用结束时执行，传入成功结果或失败信息。 | 

#### SetSplashAdFail 的属性值 @setsplashadfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 错误码<br/>- -5001 广告位标识adpid为空，请传入有效的adpid<br/>- -5002 无效的广告位标识adpid，请使用正确的adpid<br/>- -5003 广告位未开通广告，请在广告平台申请并确保已审核通过<br/>- -5004 无广告模块，打包时请配置要使用的广告模块<br/>- -5005 广告加载失败，请稍后重试<br/>- -5006 广告已经展示过了，请重新加载<br/>- -5007 广告不可用或已过期，请重新请求<br/>- -5008 广告不可用或已过期，请重新请求<br/>- -5009 广告类型不符，请检查后再试<br/>- -5011 打包或开通的渠道，不支持此类型广告<br/>- -5013 广告播放失败，请重新加载 |
| errSubject | string | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 统一错误主题（模块）名称 |
| data | any | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x |  |








## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

