## uni.createEditorContextAsync(options) @createeditorcontextasync

[issues](<https://issues.dcloud.net.cn/?mid=api.component.createEditorContextAsync>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-editor>)


创建并返回 editor 上下文 editorContext 对象

本API是 [editor组件](../component/editor.md) 的上下文对象。

### createEditorContextAsync 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=createEditorContextAsync&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=createEditorContextAsync&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.08 | 5.08 | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 5.21 | 5.11 | 5.08 |
| VDOM |  |  |  | 5.08 | 5.08 |  |


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **CreateEditorContextAsyncOptions** | 是 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=createEditorContextAsync&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| id | [string.IDString](/uts/data-type.md#ide-string) | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: 5.08<br/>Vapor: Android: x; iOS: x<br/>VDOM: Android: 5.08; iOS: 5.08 | editor 元素的 id 属性 |
| component | [ComponentPublicInstance](/vue/options-api.md#component-instance) | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: 5.08<br/>Vapor: Android: x; iOS: x<br/>VDOM: Android: 5.08; iOS: 5.08 | 组件或页面实例，限定在什么范围内查找id |
| success | (context: [EditorContext](#editorcontext-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: 5.08<br/>Vapor: Android: x; iOS: x<br/>VDOM: Android: 5.08; iOS: 5.08 | 接口调用成功的回调函数 |
| fail | (error: [UniError](/err-spec.md#unierror)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: 5.08<br/>Vapor: Android: x; iOS: x<br/>VDOM: Android: 5.08; iOS: 5.08 | 接口调用失败的回调函数 |
| complete | () => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: 5.08<br/>Vapor: Android: x; iOS: x<br/>VDOM: Android: 5.08; iOS: 5.08 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### EditorContext 的方法 @editorcontext-values 

#### format(name : string, value ?: string \| number) : void @format
format
修改样式
##### format 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=format&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=format&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| name | string | 是 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=format&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |
| value | string \| number | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=format&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 



#### insertDivider(options ?: UniEditorElementOptions) : void @insertdivider
insertDivider
插入分割线
##### insertDivider 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=insertDivider&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertDivider&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertDivider&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### insertImage(options ?: UniEditorElementInsertImageOptions) : void @insertimage
insertImage
插入图片
##### insertImage 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=insertImage&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertImage&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementInsertImageOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertImage&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| src | string | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| alt | string | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| width | string | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| height | string | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| extClass | string | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| data | any | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### insertText(options ?: UniEditorElementInsertTextOptions) : void @inserttext
insertText
覆盖当前选区，设置一段文本
##### insertText 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=insertText&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertText&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementInsertTextOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertText&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| text | string | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### insertLink(options ?: UniEditorElementInsertLinkOptions) : void @insertlink
insertLink
插入链接
##### insertLink 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=insertLink&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertLink&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementInsertLinkOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertLink&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| text | string | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| href | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### insertMention(options ?: UniEditorElementInsertMentionOptions) : void @insertmention
insertMention
插入可整块删除的提及，提及文本默认为
##### insertMention 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=insertMention&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertMention&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.08 | 5.08 | x | 5.08 | 5.08 | 5.11 |
| VDOM |  |  |  |  |  | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementInsertMentionOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=insertMention&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- |  :-: | :- |
| id | string | 否 |  | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08<br/>Vapor: HarmonyOS: 5.11<br/>VDOM: HarmonyOS: 5.08 | 被 @ 的人 id |
| name | string | 否 |  | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08<br/>Vapor: HarmonyOS: 5.11<br/>VDOM: HarmonyOS: 5.08 | 被 @ 的人名字 |
| color | string | 否 | #1677ff | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08<br/>Vapor: HarmonyOS: 5.11<br/>VDOM: HarmonyOS: 5.08 | 提及文本颜色，默认为 #1677ff |
| background | string | 否 | #e6f3ff | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08<br/>Vapor: HarmonyOS: 5.11<br/>VDOM: HarmonyOS: 5.08 | 提及背景颜色，默认为 #e6f3ff |
| radius | string | 否 | 4px | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08<br/>Vapor: HarmonyOS: 5.11<br/>VDOM: HarmonyOS: 5.08 | 提及圆角，默认为 4px |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 |  | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08<br/>Vapor: HarmonyOS: 5.11<br/>VDOM: HarmonyOS: 5.08 |  |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 |  | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08<br/>Vapor: HarmonyOS: 5.11<br/>VDOM: HarmonyOS: 5.08 |  |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 |  | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08<br/>Vapor: HarmonyOS: 5.11<br/>VDOM: HarmonyOS: 5.08 |  | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### setContents(options ?: UniEditorElementSetContentsOptions) : void @setcontents
setContents
初始化编辑器内容，html和delta同时存在时仅delta生效
##### setContents 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=setContents&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setContents&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementSetContentsOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setContents&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| delta | any | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| html | string | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### getContents(options ?: UniEditorElementGetContentsOptions) : void @getcontents
getContents
获取编辑器内容
##### getContents 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=getContents&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getContents&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementGetContentsOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getContents&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| success | (res: [UniEditorElementGetContentsOptionsRes](#unieditorelementgetcontentsoptionsres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementGetContentsOptionsRes 的属性值 @unieditorelementgetcontentsoptionsres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| delta | any | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| html | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| text | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### clear(options ?: UniEditorElementOptions) : void @clear
clear
清空编辑器内容
##### clear 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=clear&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=clear&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=clear&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### removeFormat(options ?: UniEditorElementOptions) : void @removeformat
removeFormat
清除当前选区的样式
##### removeFormat 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=removeFormat&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=removeFormat&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=removeFormat&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### undo(options ?: UniEditorElementOptions) : void @undo
undo
撤销
##### undo 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=undo&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=undo&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=undo&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### redo(options ?: UniEditorElementOptions) : void @redo
redo
恢复
##### redo 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=redo&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=redo&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=redo&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### getSelectionText(options ?: UniEditorElementGetSelectionTextOptions) : void @getselectiontext
getSelectionText
获取编辑器已选区域内的纯文本内容。当编辑器失焦或未选中一段区间时，返回内容为空。
##### getSelectionText 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=getSelectionText&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getSelectionText&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementGetSelectionTextOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getSelectionText&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| success | (res: [UniEditorElementGetSelectionTextOptionsRes](#unieditorelementgetselectiontextoptionsres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementGetSelectionTextOptionsRes 的属性值 @unieditorelementgetselectiontextoptionsres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| text | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### scrollIntoView(options ?: UniEditorElementOptions) : void @scrollintoview
scrollIntoView
使得编辑器光标处滚动到窗口可视区域内。
##### scrollIntoView 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=scrollIntoView&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=scrollIntoView&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=scrollIntoView&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |



#### blur(options ?: UniEditorElementOptions) : void @blur
blur
编辑器失焦，同时收起键盘
##### blur 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=blur&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=blur&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 5.08 | 5.08 | x | 5.08 | 5.08 | 5.08 |

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **UniEditorElementOptions** | 否 | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=blur&pageIndex=1&pageSize=10&source=doc_top&type=all>): x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| success | (res: [UniEditorElementOptionsSuccessRes](#unieditorelementoptionssuccessres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| fail | (res: [UniEditorElementOptionsFailRes](#unieditorelementoptionsfailres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |
| complete | (res: [UniEditorElementOptionsCompleteRes](#unieditorelementoptionscompleteres-values)) => void | 否 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 

###### UniEditorElementOptionsSuccessRes 的属性值 @unieditorelementoptionssuccessres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsFailRes 的属性值 @unieditorelementoptionsfailres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

###### UniEditorElementOptionsCompleteRes 的属性值 @unieditorelementoptionscompleteres-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | Web: 5.08; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.08; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |














## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |



### 注意事项

- App 平台暂不支持在页面和组件的 `script` 节点中调用本方法
