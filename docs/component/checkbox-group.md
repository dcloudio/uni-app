<!-- ## checkbox-group -->

## checkbox-group

[issues](<https://issues.dcloud.net.cn/?mid=component.form-component.checkbox.checkbox-group>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-form/components/checkbox-group>)


> 组件类型：UniCheckboxGroupElement 

 多选框组

给checkbox-group设置name属性后，内部包含的多个checkbox将以数组的方式统一提交表单。详见[form](./form.md)


### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox-group.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox-group&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.21 | 5.11 | 5.0 |
| VDOM |  |  |  | 3.9 | 4.11 | 4.61 |


### 属性 
| 名称 | 类型 | 兼容性 | 描述 |
| :- | :- |  :-: | :- |
| name | string | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox-group.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox-group&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 表单的控件名称，作为键值对的一部分与表单(form组件)一同提交 |
| @change | (event: [UniCheckboxGroupChangeEvent](#unicheckboxgroupchangeevent)) => void | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/checkbox-group.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=checkbox-group&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | checkbox-group中选中项发生改变是触发 change 事件，detail = {value:\[选中的checkbox的value的数组]} |


### 事件
#### UniCheckboxGroupChangeEvent

```mermaid
graph LR
  
UniCheckboxGroupChangeEvent -- Extends --> UniCustomEvent&ltUniCheckboxGroupChangeEventDetail&gt
  style UniCustomEvent&ltUniCheckboxGroupChangeEventDetail&gt color:#42b983
  click UniCustomEvent&ltUniCheckboxGroupChangeEventDetail&gt "https://doc.dcloud.net.cn/uni-app-x/component/common.html#unicustomevent"
```
##### UniCheckboxGroupChangeEventDetail


###### UniCheckboxGroupChangeEventDetail 的属性值
| 名称 | 类型 | 必填 |
| :- | :- | :- |
| value | Array&lt;string&gt; | 是 |





### 子组件 @children-tags
| 子组件 | 兼容性 |
| :- | :- |
| [*](*.md) | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 |



### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/checkbox.html)

