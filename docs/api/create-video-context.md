<!-- ## uni.createVideoContext(videoId, component?) @createvideocontext -->

## uni.createVideoContext(videoId, component?) @createvideocontext

[issues](<https://issues.dcloud.net.cn/?mid=api.component.createVideoContext>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-video>)


创建并返回 video 上下文 videoContext 对象

参考：[video组件](../component/video.md)

### createVideoContext 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/media/video/VideoContext.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=createVideoContext&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | √ | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| videoId | [string.VideoIdString](/uts/data-type.md#ide-string) | 是 |
| component | [ComponentPublicInstance](/vue/options-api.md#component-instance) | 否 | 


在video组件上设置id属性，即可通过本API获取该组件的上下文对象（videoContext ）。

在不传入第2个component参数时，默认从页面栈顶的页面来查找这个video。
```js
let v1 = uni.createVideoContext("video1")
```

但在页面、组件，可能出现id重复的情况，还可能因为调用时机的不同，想定位不同页面的video id。此时就需要传入第2个参数component。

所有vue组件都有ComponentPublicInstance实例，页面上也有组件实例。

如果传入组件实例，就从这个组件中查询指定的id。这样查找范围更小、查找速度也更快。

在选项式和组合式中，获取组件实例略有差别。

- 选项式中，this代表当前vue实例。如果是在页面的export default内、函数外使用this，即代表该页面的组件实例。
```js
let v1 = uni.createVideoContext("video1", this)
```
- 组合式中，通过getCurrentInstance()!.proxy! 获取当前页面的组件实例。
```js
let v1 = uni.createVideoContext("video1", getCurrentInstance()!.proxy!)
```
### 返回值 

| 类型 | 描述 | 必备 |
| :- | :- | :- |
| [VideoContext](#videocontext-values) | video组件上下文对象 | 否 |

#### VideoContext 的方法 @videocontext-values 

#### play(): void; @play
play
播放
##### play 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=play&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=play&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 3.9.0 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |




#### pause(): void; @pause
pause
暂停
##### pause 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=pause&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=pause&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 3.9.0 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |




#### seek(position: number): void; @seek
seek
跳转到指定位置
##### seek 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=seek&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=seek&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 3.9.0 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |

##### 参数 

| 名称 | 类型 | 必填 | 描述 |
| :- | :- | :- | :- |
| position | number | 是 | 跳转到指定位置(秒) | 



#### stop(): void; @stop
stop
停止视频
##### stop 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=stop&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=stop&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 3.9.0 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |




#### sendDanmu(danmu: Danmu): void; @senddanmu
sendDanmu
发送弹幕
##### sendDanmu 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=sendDanmu&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=sendDanmu&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 3.9.0 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |

##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| danmu | **Danmu** | 是 |

#### danmu 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| text | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 弹幕文字 |
| color | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 弹幕颜色 |
| time | number | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 显示时刻 | 



#### playbackRate(rate: number): void; @playbackrate
playbackRate
设置倍速播放，支持倍率 0.5/0.8/1.0/1.25/1.5。(5.25 起支持有效区间任意值)

- HarmonyOS 平台各 API 版本对于倍速支持情况 (异常值时按 1.0 处理)
  - API 7 ~ 21： 0.75、1.0、1.25、1.75、2.0
  - API 22 ~ 25： 0.125、0.25、0.5、0.75、1.0、1.25、1.5、1.75、2.0、3.0
  - API 26.0.0+： \[0.125, 8] 任意值

- iOS 平台对于倍速支持情况 (异常值时按 1.0 处理, 低于0.125取下限、高于8取上限)
  - \[0.125, 8] 任意值

- Android 平台
  - \[0.1, 8] 任意值（异常值时按 1.0 处理）
##### playbackRate 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=playbackRate&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=playbackRate&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 3.9.0 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |

##### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| rate | number | 是 | 



#### requestFullScreen(direction?: RequestFullScreenOptions): void; @requestfullscreen
requestFullScreen
进入全屏
##### requestFullScreen 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=requestFullScreen&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=requestFullScreen&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 3.9.0 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |

##### 参数 

| 名称 | 类型 | 必填 | 描述 |
| :- | :- | :- | :- |
| direction | **RequestFullScreenOptions** | 否 | 0\|正常竖向, 90\|屏幕逆时针90度, -90\|屏幕顺时针90度 |

#### direction 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| direction | number | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | direction |

##### direction 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 0 | 正常竖向 |
| 90 | 屏幕逆时针90度 |
| -90 | 屏幕顺时针90度 | 



#### exitFullScreen(): void; @exitfullscreen
exitFullScreen
退出全屏
##### exitFullScreen 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=exitFullScreen&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=exitFullScreen&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 3.9.0 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |



 






## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |


示例代码另见[video组件](../component/video.md)
