## UniVideoElement

video元素对象

### UniVideoElement 兼容性 <Help /> 
 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>) | [支付宝小程序](<https://opendocs.alipay.com/mini/framework>) |
| --- | --- | --- |
| 4.0 | x | x |

```mermaid
graph LR
  
UniVideoElement -- Extends --> UniElement
  style UniElement color:#42b983
  click UniElement "https://doc.dcloud.net.cn/uni-app-x/api/dom/unielement.html"
```



### UniVideoElement 的方法 @univideoelement-methods
#### play(): void @play

播放

##### play 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=play&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=play&pageIndex=1&pageSize=10&source=doc_top&type=all>) |
| --- | --- | --- |
| 4.0 | x | x |








#### pause(): void @pause

暂停

##### pause 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=pause&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=pause&pageIndex=1&pageSize=10&source=doc_top&type=all>) |
| --- | --- | --- |
| 4.0 | x | x |








#### seek(position: number): void @seek

跳转到指定位置

##### seek 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=seek&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=seek&pageIndex=1&pageSize=10&source=doc_top&type=all>) |
| --- | --- | --- |
| 4.0 | x | x |


##### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| position | number | 是 | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=seek&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=seek&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 跳转到指定位置(秒) | 






#### stop(): void @stop

停止视频

##### stop 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=stop&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=stop&pageIndex=1&pageSize=10&source=doc_top&type=all>) |
| --- | --- | --- |
| 4.0 | x | x |








#### sendDanmu(danmu: Danmu): void @senddanmu

发送弹幕

##### sendDanmu 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=sendDanmu&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=sendDanmu&pageIndex=1&pageSize=10&source=doc_top&type=all>) |
| --- | --- | --- |
| 4.0 | x | x |


##### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| danmu | **Danmu** | 是 | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=sendDanmu&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=sendDanmu&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 弹幕数据 |

#### danmu 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| text | string | 否 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 弹幕文字 |
| color | string | 否 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 弹幕颜色 |
| time | number | 否 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 显示时刻 | 






#### playbackRate(rate: number): void @playbackrate

设置倍速播放

##### playbackRate 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=playbackRate&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=playbackRate&pageIndex=1&pageSize=10&source=doc_top&type=all>) |
| --- | --- | --- |
| 4.0 | x | x |


##### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| rate | number | 是 | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=playbackRate&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=playbackRate&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 支持倍率 0.5/0.8/1.0/1.25/1.5 | 






#### requestFullScreen(direction?: RequestFullScreenOptions): void @requestfullscreen

进入全屏

##### requestFullScreen 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=requestFullScreen&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=requestFullScreen&pageIndex=1&pageSize=10&source=doc_top&type=all>) |
| --- | --- | --- |
| 4.0 | x | x |


##### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| direction | **RequestFullScreenOptions** | 否 | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=requestFullScreen&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=requestFullScreen&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 0\|正常竖向, 90\|屏幕逆时针90度, -90\|屏幕顺时针90度 |

#### direction 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| direction | number | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | direction |

##### direction 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 0 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 正常竖向 |
| 90 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 屏幕逆时针90度 |
| -90 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 屏幕顺时针90度 | 






#### exitFullScreen(): void @exitfullscreen

退出全屏

##### exitFullScreen 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=exitFullScreen&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=exitFullScreen&pageIndex=1&pageSize=10&source=doc_top&type=all>) |
| --- | --- | --- |
| 4.0 | x | x |









