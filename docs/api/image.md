## Image

图片对象, 用于 canvas 绘制图片。

```mermaid
graph LR
  
Image -- Extends --> UniImageElement
  style UniImageElement color:#42b983
  click UniImageElement "https://doc.dcloud.net.cn/uni-app-x/api/dom/uniimageelement.html"
```


### Image 的属性值 @image-values
| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| src | [string.ImageURIString](/uts/data-type.md#ide-string) | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: x; HarmonyOS:  | 图片url |




### Image 兼容性 <Help /> 
 | 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>) | [支付宝小程序](<https://opendocs.alipay.com/mini/framework>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | x | x | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |



### Image 的方法 @image-methods

#### onload(): void \| null @onload

图片加载完成事件

##### onload 兼容性 <Help /> 
| 运行环境 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.25 | 4.25 | 5.0 |
| VDOM |  |  |  | 4.61 |
| VDOM UTS 插件 |  |  | x |  |











**提示**

鸿蒙平台、微信小程序不支持 `new Image()` 方式创建，需要通过跨平台写法 `CanvasContext.createImage()`, 示例如下:

```js
uni.createCanvasContextAsync({
  id: 'canvas',
  component: this, // setup模式使用 getCurrentInstance().proxy
  success: (context : CanvasContext) => {
    const renderingContext = context.getContext('2d')!;
    const image = context.createImage();
    image.src = "/static/logo.png";
    image.onload = () => {
      renderingContext.drawImage(image, 0, 0, 100, 100);
    }
  }
})
```
