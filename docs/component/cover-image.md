## ~~cover-image~~

[issues](<https://issues.dcloud.net.cn/?mid=component.view-container.cover.cover-image>)


覆盖在原生组件之上的图片视图，可覆盖的原生组件同cover-view，支持嵌套在cover-view里。

cover-image 在uni-app x的app、web、微信小程序上，已废弃，使用 image 即可。

在其他小程序平台，某些原生组件（如map、canvas、video）不支持同层渲染，仍需要 cover-image 来覆盖。


### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/cover-image.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=cover-image&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 4.53 | 4.53 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |


::: warning 注意
app 端并不是在运行时实现了 cover-image 组件，仅仅是编译器把 cover-image 编译为了 image。运行时获取到的Dom仍然是UniImageElement。
:::

### 属性 
| 名称 | 类型 | 兼容性 | 描述 |
| :- | :- |  :-: | :- |
| src | string([string.ImageURIString](/uts/data-type.md#ide-string)) | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/cover-image.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=cover-image&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 4.53; iOS: 4.53 | 图标路径，支持临时路径、网络地址（1.6.0起支持）。暂不支持base64格式。 |
| referrer-policy | string | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/cover-image.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=cover-image&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: x; iOS: x; HarmonyOS: x | *(string)*<br/>格式固定为 `https://servicewechat.com/{appid}/{version}/page-frame.html`，其中 {appid} 为小程序的 appid，{version} 为小程序的版本号，版本号为 0 表示为开发版、体验版以及审核版本，版本号为 devtools 表示为开发者工具，其余为正式版本； |
| @load | eventhandle | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/cover-image.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=cover-image&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 4.53; iOS: 4.53; HarmonyOS: x | *(eventhandle)*<br/>图片加载成功时触发 |
| @error | eventhandle | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/cover-image.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=cover-image&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 4.53; iOS: 4.53; HarmonyOS: x | *(eventhandle)*<br/>图片加载失败时触发 |

#### referrer-policy 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| origin | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: x; iOS: x; HarmonyOS: x | 发送完整的referrer |
| no-referrer | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: x; iOS: x; HarmonyOS: x | 不发送 |









### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/cover-image.html)

