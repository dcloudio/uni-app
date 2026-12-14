## UniCanvasElement

canvas 组件的 DOM 元素对象。

参考：[canvas组件](../component/canvas.md)

```mermaid
graph LR
  
UniCanvasElement -- Extends --> UniElement
  style UniElement color:#42b983
  click UniElement "https://doc.dcloud.net.cn/uni-app-x/api/dom/unielement.html"
```


### UniCanvasElement 的属性值 @unicanvaselement-values
| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| width | number | 是 | Web: 4.21; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.25; HarmonyOS:  | Canvas宽度(注意:App平台只读不支持设置) |
| height | number | 是 | Web: 4.21; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.25; HarmonyOS:  | Canvas高度(注意:App平台只读不支持设置) |


### UniCanvasElement 兼容性 <Help /> 
 | 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>) | [支付宝小程序](<https://opendocs.alipay.com/mini/framework>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.21 | x | x | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |
| VDOM UTS 插件 |  |  |  |  |  |  |



### UniCanvasElement 的方法 @unicanvaselement-methods
#### getContext(contentType: string): CanvasRenderingContext2D \| null @getcontext

返回 Canvas 的绘图上下文

##### getContext 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=getContext&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getContext&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.21 | x | x | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |
| VDOM UTS 插件 |  |  |  |  |  |  |


##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| contentType | string | 是 | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=getContext&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getContext&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 


##### 返回值 

| 类型 | 必备 |
| :- | :- |
| [CanvasRenderingContext2D](/api/canvasrenderingcontext2d.md) | 否 |
 




#### toBlob(callback: BlobCallback): void @toblob

创造 Blob 对象

##### toBlob 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=toBlob&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=toBlob&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| uni-app x | 4.21 | x | x | x | x | x |
| VDOM UTS 插件 |  |  |  |  |  |  |


##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| callback | BlobCallback | 是 | uni-app x: [微信小程序](<https://developers.weixin.qq.com/doc/search?q=toBlob&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=toBlob&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: x; iOS: x; HarmonyOS: x<br/>VDOM UTS 插件: [微信小程序](<https://developers.weixin.qq.com/doc/search?q=toBlob&sector=miniprogram>): ; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=toBlob&pageIndex=1&pageSize=10&source=doc_top&type=all>): ; Android: ; iOS: x; HarmonyOS:  | 






#### toBlob(callback: BlobCallback, type: string): void @toblob_1





##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| callback | BlobCallback | 是 |
| type | string | 是 | 






#### toBlob(callback: BlobCallback, type: string, quality: number): void @toblob_2





##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| callback | BlobCallback | 是 |
| type | string | 是 |
| quality | number | 是 | 






#### toDataURL(type?: string, encoderOptions?: any): string @todataurl

返回一个包含图片展示的 data URI (iOS平台不支持webp格式)
如果画布的高度或宽度是 0,那么会返回字符串“data:,”。
如果传入的类型非“image/png”,但是返回的值以“data:image/png”开头,那么该传入的类型是不支持的。

##### toDataURL 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=toDataURL&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=toDataURL&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.21 | x | x | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |
| VDOM UTS 插件 |  |  |  |  | x |  |


##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| type | string | 否 | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=toDataURL&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=toDataURL&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |
| encoderOptions | any | 否 | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=toDataURL&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=toDataURL&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 


##### 返回值 

| 类型 |
| :- |
| string |
 




























**注意事项**
- toDataURL方法在 App-Android 平台暂不支持在页面的onLoad和组件的onMount生命周期中调用
