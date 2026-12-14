## UniWebViewElement

web-view 组件的 DOM 元素对象。

### UniWebViewElement 兼容性 <Help /> 
 | 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>) | [支付宝小程序](<https://opendocs.alipay.com/mini/framework>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| uni-app x | 4.0 | x | x | 4.0 | 4.11 | 4.61 |
| VDOM UTS 插件 |  |  |  |  | 4.25 |  |

```mermaid
graph LR
  
UniWebViewElement -- Extends --> UniElement
  style UniElement color:#42b983
  click UniElement "https://doc.dcloud.net.cn/uni-app-x/api/dom/unielement.html"
```



### UniWebViewElement 的方法 @uniwebviewelement-methods

#### back(): void @back

后退

##### back 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=back&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=back&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- | --- |
| uni-app x | 4.0 | x | x | 4.0 | 4.11 |
| VDOM UTS 插件 |  |  |  |  | 4.25 |








#### forward(): void @forward

前进

##### forward 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=forward&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=forward&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- | --- |
| uni-app x | 4.0 | x | x | 4.0 | 4.11 |
| VDOM UTS 插件 |  |  |  |  | 4.25 |








#### reload(): void @reload

重新加载

##### reload 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=reload&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=reload&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- | --- |
| uni-app x | 4.0 | x | x | 4.0 | 4.11 |
| VDOM UTS 插件 |  |  |  |  | 4.25 |








#### stop(): void @stop

停止加载

##### stop 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=stop&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=stop&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- | --- |
| uni-app x | 4.0 | x | x | 4.0 | 4.11 |
| VDOM UTS 插件 |  |  |  |  | 4.25 |








#### evalJS(js: string): void @evaljs

原生和WebView通信（执行JS脚本）

##### evalJS 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=evalJS&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=evalJS&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- | --- |
| uni-app x | 4.0 | x | x | 4.0 | 4.11 |
| VDOM UTS 插件 |  |  |  |  | 4.25 |


##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| js | string | 是 | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=evalJS&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=evalJS&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 






#### getContentHeight(): number @getcontentheight

获取webview内容高度

##### getContentHeight 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=getContentHeight&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getContentHeight&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- | --- |
| uni-app x | x | x | x | 4.63 | 4.63 |
| VDOM UTS 插件 |  |  |  |  |  |




##### 返回值 

| 类型 |
| :- |
| number |
 




#### loadData(options: UniWebViewElementLoadDataOptions): void @loaddata

加载页面内容

##### loadData 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=loadData&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=loadData&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- | --- |
| uni-app x | x | x | x | 4.65 | 4.65 |
| VDOM UTS 插件 |  |  |  |  |  |


##### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| options | **UniWebViewElementLoadDataOptions** | 是 | uni-app x: Web: x; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=loadData&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=loadData&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 4.65; iOS: 4.65; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=loadData&sector=miniprogram>): ; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=loadData&pageIndex=1&pageSize=10&source=doc_top&type=all>): ; Android: ; iOS: 4.65; HarmonyOS:  | web-view 组件加载数据参数。 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| data | string | 是 | uni-app x: Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.65; iOS: 4.65<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.65 | 要加载的html字符串,注意：这里是编码过的字符串 |
| baseURL | string | 否 | uni-app x: Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.65; iOS: 4.65<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.65 | 页面的基础URL, 可选 |
| mimeType | string | 否 | uni-app x: Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.65; iOS: 4.65<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.65 | 加载的页面内容类型,默认值为"text/html",可选 |
| encoding | string | 否 | uni-app x: Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.65; iOS: 4.65<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.65 | 页面内容的编码类型,默认值为"utf-8",可选 | 







