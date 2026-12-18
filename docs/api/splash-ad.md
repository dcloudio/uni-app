# 开屏广告

开屏广告在 App 启动时展示。接入开屏广告无需编写广告加载或展示代码。

在 [uni-ad 后台](https://uniad.dcloud.net.cn/)开通开屏广告后，只需在 `manifest.json` 中配置 `uni-ad` 模块和广告 SDK，重新打包后即可生效。App 启动时会自动请求并展示开屏广告。具体步骤见[开屏广告 manifest 配置](../collocation/manifest-modules.md#uni-ad)。

如果需要在运行时查询或控制下次冷启动时是否展示开屏广告，可以使用以下两个 API。调用前需[联系商务](https://im.dcloud.net.cn/index.html#/)申请权限。



























## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

