## uni.getPerformance

获取性能管理对象 Performance 实例


### getPerformance 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/doc/search?q=getPerformance&amp;sector=miniprogram","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=getPerformance&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","3.91","4.25","4.61"]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3]}],"status":"PARTIALLY_SUPPORTED"}' />




### 返回值 

| 类型 | 描述 |
| :- | :- |
| [Performance](#performance-values) | 性能管理对象 |

#### Performance 的方法 @performance-values 

#### createObserver(callback: PerformanceObserverCallback): PerformanceObserver @createobserver
createObserver
创建全局性能事件监听器
##### createObserver 兼容性 <Help /> 
Web: x

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| callback | (entries: [PerformanceObserverEntryList](#performanceobserverentrylist-values)) => void | 是 | Web: x | 

##### PerformanceObserverEntryList 的方法 @performanceobserverentrylist-values 

##### getEntries(): PerformanceEntry\[\] @getentries
getEntries
该方法返回当前列表中的所有性能数据
###### getEntries 兼容性 <Help /> 
Web: x



###### 返回值 

| 类型 |
| :- |
| Array&lt;**PerformanceEntry**&gt; |

#### Array&lt;PerformanceEntry&gt; 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| entryType | string | 是 | Web: x | 指标类型 |
| name | string | 是 | Web: x | 指标名称 |
| duration | number | 是 | Web: x | 耗时 ms。仅对于表示阶段的指标有效。 |
| startTime | number | 是 | Web: x | 开始时间，不同指标的具体含义会有差异。 |
| path | string | 否 | Web: x | 页面路径。仅 render 和 navigation 类型指标有效。 |
| referrerPath | string | 否 | Web: x | 页面跳转来源页面路径。仅 route 指标有效。 |
| pageId | number | 否 | Web: x | path 对应页面实例 Id（随机生成，不保证递增）。仅 render/navigation 指标有效。 |
| referrerPageId | number | 否 | Web: x | referrerPath对应页面实例 Id（随机生成，不保证递增）。仅 route 指标有效。 |
| navigationStart | number | 否 | Web: x | 路由真正响应开始时间。仅 navigation 类型指标有效。 |
| navigationType | string | 否 | Web: x | 路由详细类型，与路由方法对应。仅 navigation 类型指标有效。 |
| initDataRecvTime | number | 否 | Web: x | 首次渲染参数在渲染层收到的时间。仅 firstRender 指标有效。 |
| viewLayerRenderEndTime | number | 否 | Web: x | 渲染层执行渲染结束时间。仅 firstRender 指标有效。 | 

##### getEntriesByType(entryType: string): PerformanceEntry\[\] @getentriesbytype
getEntriesByType
获取当前列表中所有类型为 \[entryType] 的性能数据
###### getEntriesByType 兼容性 <Help /> 
Web: x

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| entryType | string | 是 | Web: x | 


###### 返回值 

| 类型 |
| :- |
| Array&lt;**PerformanceEntry**&gt; |

#### Array&lt;PerformanceEntry&gt; 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| entryType | string | 是 | Web: x | 指标类型 |
| name | string | 是 | Web: x | 指标名称 |
| duration | number | 是 | Web: x | 耗时 ms。仅对于表示阶段的指标有效。 |
| startTime | number | 是 | Web: x | 开始时间，不同指标的具体含义会有差异。 |
| path | string | 否 | Web: x | 页面路径。仅 render 和 navigation 类型指标有效。 |
| referrerPath | string | 否 | Web: x | 页面跳转来源页面路径。仅 route 指标有效。 |
| pageId | number | 否 | Web: x | path 对应页面实例 Id（随机生成，不保证递增）。仅 render/navigation 指标有效。 |
| referrerPageId | number | 否 | Web: x | referrerPath对应页面实例 Id（随机生成，不保证递增）。仅 route 指标有效。 |
| navigationStart | number | 否 | Web: x | 路由真正响应开始时间。仅 navigation 类型指标有效。 |
| navigationType | string | 否 | Web: x | 路由详细类型，与路由方法对应。仅 navigation 类型指标有效。 |
| initDataRecvTime | number | 否 | Web: x | 首次渲染参数在渲染层收到的时间。仅 firstRender 指标有效。 |
| viewLayerRenderEndTime | number | 否 | Web: x | 渲染层执行渲染结束时间。仅 firstRender 指标有效。 | 

##### getEntriesByName(name: string, entryType: string): PerformanceEntry\[\] @getentriesbyname
getEntriesByName
获取当前列表中所有名称为 \[name] 且类型为 \[entryType] 的性能数据
###### getEntriesByName 兼容性 <Help /> 
Web: x

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| name | string | 是 | Web: x |
| entryType | string | 是 | Web: x | 


###### 返回值 

| 类型 |
| :- |
| Array&lt;**PerformanceEntry**&gt; |

#### Array&lt;PerformanceEntry&gt; 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| entryType | string | 是 | Web: x | 指标类型 |
| name | string | 是 | Web: x | 指标名称 |
| duration | number | 是 | Web: x | 耗时 ms。仅对于表示阶段的指标有效。 |
| startTime | number | 是 | Web: x | 开始时间，不同指标的具体含义会有差异。 |
| path | string | 否 | Web: x | 页面路径。仅 render 和 navigation 类型指标有效。 |
| referrerPath | string | 否 | Web: x | 页面跳转来源页面路径。仅 route 指标有效。 |
| pageId | number | 否 | Web: x | path 对应页面实例 Id（随机生成，不保证递增）。仅 render/navigation 指标有效。 |
| referrerPageId | number | 否 | Web: x | referrerPath对应页面实例 Id（随机生成，不保证递增）。仅 route 指标有效。 |
| navigationStart | number | 否 | Web: x | 路由真正响应开始时间。仅 navigation 类型指标有效。 |
| navigationType | string | 否 | Web: x | 路由详细类型，与路由方法对应。仅 navigation 类型指标有效。 |
| initDataRecvTime | number | 否 | Web: x | 首次渲染参数在渲染层收到的时间。仅 firstRender 指标有效。 |
| viewLayerRenderEndTime | number | 否 | Web: x | 渲染层执行渲染结束时间。仅 firstRender 指标有效。 | 


##### 返回值 

| 类型 | 描述 |
| :- | :- |
| [PerformanceObserver](#performanceobserver-values) | 性能事件监听器对象 |

###### PerformanceObserver 的方法 @performanceobserver-values 

###### observe(options: PerformanceObserverOptions): void @observe
observe
开始监听
###### observe 兼容性 <Help /> 
Web: x

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| options | **PerformanceObserverOptions** | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.25; HarmonyOS: 4.61 | 性能监听参数 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| buffered | boolean | 否 | Web: x |
| entryTypes | Array&lt;string&gt; | 否 | Web: x |
| type | string | 否 | Web: x | 



###### disconnect(): void @disconnect
disconnect
停止监听
###### disconnect 兼容性 <Help /> 
Web: x



 

#### getEntries(): PerformanceEntry\[\] @getentries
getEntries
该方法返回当前缓冲区中的所有性能数据
##### getEntries 兼容性 <Help /> 
Web: x



##### 返回值 

| 类型 |
| :- |
| Array&lt;**PerformanceEntry**&gt; |

#### Array&lt;PerformanceEntry&gt; 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| entryType | string | 是 | Web: x | 指标类型 |
| name | string | 是 | Web: x | 指标名称 |
| duration | number | 是 | Web: x | 耗时 ms。仅对于表示阶段的指标有效。 |
| startTime | number | 是 | Web: x | 开始时间，不同指标的具体含义会有差异。 |
| path | string | 否 | Web: x | 页面路径。仅 render 和 navigation 类型指标有效。 |
| referrerPath | string | 否 | Web: x | 页面跳转来源页面路径。仅 route 指标有效。 |
| pageId | number | 否 | Web: x | path 对应页面实例 Id（随机生成，不保证递增）。仅 render/navigation 指标有效。 |
| referrerPageId | number | 否 | Web: x | referrerPath对应页面实例 Id（随机生成，不保证递增）。仅 route 指标有效。 |
| navigationStart | number | 否 | Web: x | 路由真正响应开始时间。仅 navigation 类型指标有效。 |
| navigationType | string | 否 | Web: x | 路由详细类型，与路由方法对应。仅 navigation 类型指标有效。 |
| initDataRecvTime | number | 否 | Web: x | 首次渲染参数在渲染层收到的时间。仅 firstRender 指标有效。 |
| viewLayerRenderEndTime | number | 否 | Web: x | 渲染层执行渲染结束时间。仅 firstRender 指标有效。 | 

#### getEntriesByType(entryType: string): PerformanceEntry\[\] @getentriesbytype
getEntriesByType
获取当前缓冲区中所有类型为 \[entryType] 的性能数据
##### getEntriesByType 兼容性 <Help /> 
Web: x

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| entryType | string | 是 | Web: x | 


##### 返回值 

| 类型 |
| :- |
| Array&lt;**PerformanceEntry**&gt; |

#### Array&lt;PerformanceEntry&gt; 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| entryType | string | 是 | Web: x | 指标类型 |
| name | string | 是 | Web: x | 指标名称 |
| duration | number | 是 | Web: x | 耗时 ms。仅对于表示阶段的指标有效。 |
| startTime | number | 是 | Web: x | 开始时间，不同指标的具体含义会有差异。 |
| path | string | 否 | Web: x | 页面路径。仅 render 和 navigation 类型指标有效。 |
| referrerPath | string | 否 | Web: x | 页面跳转来源页面路径。仅 route 指标有效。 |
| pageId | number | 否 | Web: x | path 对应页面实例 Id（随机生成，不保证递增）。仅 render/navigation 指标有效。 |
| referrerPageId | number | 否 | Web: x | referrerPath对应页面实例 Id（随机生成，不保证递增）。仅 route 指标有效。 |
| navigationStart | number | 否 | Web: x | 路由真正响应开始时间。仅 navigation 类型指标有效。 |
| navigationType | string | 否 | Web: x | 路由详细类型，与路由方法对应。仅 navigation 类型指标有效。 |
| initDataRecvTime | number | 否 | Web: x | 首次渲染参数在渲染层收到的时间。仅 firstRender 指标有效。 |
| viewLayerRenderEndTime | number | 否 | Web: x | 渲染层执行渲染结束时间。仅 firstRender 指标有效。 | 

#### getEntriesByName(name: string, entryType: string): PerformanceEntry\[\] @getentriesbyname
getEntriesByName
获取当前缓冲区中所有名称为 \[name] 且类型为 \[entryType] 的性能数据
##### getEntriesByName 兼容性 <Help /> 
Web: x

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| name | string | 是 | Web: x |
| entryType | string | 是 | Web: x | 


##### 返回值 

| 类型 |
| :- |
| Array&lt;**PerformanceEntry**&gt; |

#### Array&lt;PerformanceEntry&gt; 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| entryType | string | 是 | Web: x | 指标类型 |
| name | string | 是 | Web: x | 指标名称 |
| duration | number | 是 | Web: x | 耗时 ms。仅对于表示阶段的指标有效。 |
| startTime | number | 是 | Web: x | 开始时间，不同指标的具体含义会有差异。 |
| path | string | 否 | Web: x | 页面路径。仅 render 和 navigation 类型指标有效。 |
| referrerPath | string | 否 | Web: x | 页面跳转来源页面路径。仅 route 指标有效。 |
| pageId | number | 否 | Web: x | path 对应页面实例 Id（随机生成，不保证递增）。仅 render/navigation 指标有效。 |
| referrerPageId | number | 否 | Web: x | referrerPath对应页面实例 Id（随机生成，不保证递增）。仅 route 指标有效。 |
| navigationStart | number | 否 | Web: x | 路由真正响应开始时间。仅 navigation 类型指标有效。 |
| navigationType | string | 否 | Web: x | 路由详细类型，与路由方法对应。仅 navigation 类型指标有效。 |
| initDataRecvTime | number | 否 | Web: x | 首次渲染参数在渲染层收到的时间。仅 firstRender 指标有效。 |
| viewLayerRenderEndTime | number | 否 | Web: x | 渲染层执行渲染结束时间。仅 firstRender 指标有效。 | 

#### setBufferSize(size: number): void @setbuffersize
setBufferSize
设置缓冲区大小，默认缓冲 30 条性能数据
##### setBufferSize 兼容性 <Help /> 
Web: x

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| size | number | 是 | Web: x | 


 




<!-- UTSAPIJSON.getPerformance.example -->

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | 运行环境: Vapor; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

