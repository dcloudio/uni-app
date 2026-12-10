<!-- ## uni.createCanvasContextAsync(options) @createcanvascontextasync -->

## uni.createCanvasContextAsync(options) @createcanvascontextasync

[issues](<https://issues.dcloud.net.cn/?mid=api.canvas.createCanvasContextAsync>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-canvas>)


获取CanvasContext对象实例


uni.createCanvasContextAsync 方法可以异步获取页面上指定id的canvas组件的上下文对象CanvasContext。

因微信小程序获取CanvasContext只能异步，所以为了跨端，本API也被设计成了异步API，需要在回调中获取CanvasContext。

获取到CanvasContext对象后，还需通过getContext("2d")方法获取[CanvasRenderingContext2D](./canvasrenderingcontext2d.md)对象。

如果不考虑小程序，那么Web和App其实支持通过uni.getElementById方式同步获取[UniCanvasElement](../dom/unicanvaselement.md)。

参考文档：
- [canvas组件文档](../component/canvas.md)
- [CanvasRenderingContext2D文档](./canvasrenderingcontext2d.md)

### createCanvasContextAsync 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=createCanvasContextAsync&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=createCanvasContextAsync&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.25 | 4.41 | 5.31 | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **CreateCanvasContextAsyncOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| id | [string.IDString](/uts/data-type.md#ide-string) | 是 | Web: 4.25; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | canvas 元素的 id 属性 |
| component | [ComponentPublicInstance](/vue/options-api.md#component-instance) | 否 | Web: 4.25; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 组件或页面实例，限定在什么范围内查找id |
| success | (context: [CanvasContext](#canvascontext-values)) => void | 否 | Web: 4.25; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (error: [UniError](/err-spec.md#unierror)) => void | 否 | Web: 4.25; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | () => void | 否 | Web: 4.25; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### CanvasContext 的方法 @canvascontext-values 

#### getContext(type: '2d'): CanvasRenderingContext2D \| null @getcontext
getContext


##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| type | string | 是 | 


##### 返回值 

| 类型 | 必备 |
| :- | :- |
| [CanvasRenderingContext2D](/api/canvasrenderingcontext2d.md) | 否 |
 

#### toBlob(callback: CanvasContextToBlobCallback, type?: string, quality?: number): void @toblob
toBlob
创造 Blob 对象
##### toBlob 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=toBlob&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=toBlob&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS |
| --- | --- | --- | --- | --- |
| 4.25 | 4.41 | 5.31 | x | x |

##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| callback | (blob: Blob) => void | 是 |
| type | string | 否 |
| quality | number | 否 | 



#### toDataURL(): string @todataurl
toDataURL
返回一个包含图片展示的 data URI
##### toDataURL 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=toDataURL&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=toDataURL&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.25 | 4.41 | 5.31 | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |



##### 返回值 

| 类型 |
| :- |
| string |
 

#### createImage(): Image @createimage
createImage
返回一个包含图片展示的 data URI
##### createImage 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=createImage&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=createImage&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.25 | 4.41 | 5.31 | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |



##### 返回值 

| 类型 |
| :- |
| [Image](/api/image.md) |
 

#### createPath2D(): Path2D @createpath2d
createPath2D
返回一个包含图片展示的 data URI
##### createPath2D 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=createPath2D&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=createPath2D&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.25 | 4.41 | 5.31 | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |



##### 返回值 

| 类型 |
| :- |
| [Path2D](/api/path2d.md) |
 

#### requestAnimationFrame(callback: RequestAnimationFrameCallback): number; @requestanimationframe
requestAnimationFrame
在下一次重绘之前，调用用户提供的回调函数
##### requestAnimationFrame 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=requestAnimationFrame&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=requestAnimationFrame&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.25 | 4.41 | 5.31 | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |

##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| callback | (time: number) => void | 是 | 


##### 返回值 

| 类型 |
| :- |
| number |
 

#### cancelAnimationFrame(taskId: number): void; @cancelanimationframe
cancelAnimationFrame
取消一个先前通过调用 uni.requestAnimationFrame() 方法添加到计划中的动画帧请求
##### cancelAnimationFrame 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=cancelAnimationFrame&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=cancelAnimationFrame&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.25 | 4.41 | 5.31 | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |

##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| taskId | number | 是 | 










## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |



### 注意事项

- CanvasContext的toDataURL方法在 App-Android 平台暂不支持在页面的onLoad和组件的onMount生命周期中调用
- `Harmony` 平台 `HBuilderX 5.41` 开始支持在页面和组件的 `script` 节点或`onLoad`中调用本方法，之前版本需要在`onMount`或`onReady`中调用
