## uni.getHingeStatus() @gethingestatus

[issues](<https://issues.dcloud.net.cn/?mid=api.device.foldState.getHingeStatus>)


Gets the current window's hinge state. (同步获取当前窗口的铰链状态。)

### getHingeStatus 兼容性 <Help /> 
| 运行环境 | iOS |
| --- | --- |
| Vapor | 5.35 |
| VDOM | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |






### 返回值 

| 类型 | 描述 | 必备 |
| :- | :- | :- |
| string | Hinge state. (铰链状态。) | 否 |

#### string 的属性描述

| 合法值 |
| :- |
| "unknown" |
| "closed" |
| "partially-open" |
| "fully-open" | 






## uni.onFoldStateChange(listener) @onfoldstatechange

[issues](<https://issues.dcloud.net.cn/?mid=api.device.foldState.onFoldStateChange>)


Listens for fold state changes. (监听手机折叠状态变化事件。)

### onFoldStateChange 兼容性 <Help /> 
| 运行环境 | iOS |
| --- | --- |
| Vapor | 5.35 |
| VDOM | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |


### 参数 

| 名称 | 类型 | 必填 | 描述 |
| :- | :- | :- | :- |
| listener | (res: [OnFoldStateChangeCallbackResult](#onfoldstatechangecallbackresult-values)) => void | 是 | 折叠状态变化事件的监听函数。 | 

### OnFoldStateChangeCallbackResult 的属性值 @onfoldstatechangecallbackresult-values 

| 名称 | 类型 | 必备 | 描述 |
| :- | :- | :- | :- |
| foldState | string | 是 | 当前设备的折叠状态。folded 为折叠，unfolded 为展开，partiallyFolded 为半折叠，<br/>unknown 表示状态未知或无法获取。 |




### 返回值 

| 类型 | 描述 |
| :- | :- |
| number | 用于注销的监听编号，Runtime 尚未就绪时返回 0。 |
 






## uni.offFoldStateChange(id?) @offfoldstatechange

[issues](<https://issues.dcloud.net.cn/?mid=api.device.foldState.offFoldStateChange>)


Removes fold state listeners. (注销手机折叠状态变化监听。)

### offFoldStateChange 兼容性 <Help /> 
| 运行环境 | iOS |
| --- | --- |
| Vapor | 5.35 |
| VDOM | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |


### 参数 

| 名称 | 类型 | 必填 | 描述 |
| :- | :- | :- | :- |
| id | number | 否 | 指定要注销的监听编号。省略或为 null 时注销全部监听。 | 












## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |
