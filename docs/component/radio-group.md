<!-- ## radio-group -->

## radio-group

[issues](<https://issues.dcloud.net.cn/?mid=component.form-component.radio.radio-group>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-form/components/radio-group>)


> 组件类型：UniRadioGroupElement 

 单选框组

同一个radio-group下的多个radio为单选效果，选中一个radio后其他radio将失去选中效果。


### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio-group.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio-group&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.21 | 5.11 | 5.0 |
| VDOM |  |  |  | 3.9 | 4.11 | 4.61 |


### 属性 
| 名称 | 类型 | 兼容性 | 描述 |
| :- | :- |  :-: | :- |
| name | string | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio-group.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio-group&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 表单的控件名称，作为键值对的一部分与表单(form组件)一同提交 |
| @change | (event: [UniRadioGroupChangeEvent](#uniradiogroupchangeevent)) => void | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/radio-group.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=radio-group&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | radio-group 中的选中项发生变化时触发 change 事件，event.detail = {value: 选中项radio的value} |


### 事件
#### UniRadioGroupChangeEvent

```mermaid
graph LR
  
UniRadioGroupChangeEvent -- Extends --> UniCustomEvent&ltUniRadioGroupChangeEventDetail&gt
  style UniCustomEvent&ltUniRadioGroupChangeEventDetail&gt color:#42b983
  click UniCustomEvent&ltUniRadioGroupChangeEventDetail&gt "https://doc.dcloud.net.cn/uni-app-x/component/common.html#unicustomevent"
```
##### UniRadioGroupChangeEventDetail


###### UniRadioGroupChangeEventDetail 的属性值
| 名称 | 类型 | 必填 |
| :- | :- | :- |
| value | string | 是 |





### 子组件 @children-tags
| 子组件 | 兼容性 |
| :- | :- |
| [*](*.md) | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 |



### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/radio.html)

