<!-- ## uni.connectEventSource(options) @connecteventsource -->

::: sourceCode
## uni.connectEventSource(options) @connecteventsource

> issues: https://issues.dcloud.net.cn/?mid=api.network.connectEventSource


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-sse

:::

连接 SSE

SSE，全称是Server-sent Events，一种服务器基于http向客户端推送文本消息的技术。

提供本API（uni.connectEventSource）的主要目的是兼容Web的SSE规范。但如果开发者需要接收AI大语言模型的数据，实际上无法使用SSE。

因为SSE仅支持get，无法post数据。LLM是用户post一个prompt，然后流式获取结果。

所以LLM流式接收数据的场景，应该使用uni.request的Chunk，而不是使用本API（uni.connectEventSource）。[详见](request.md)

### connectEventSource 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["uni-app x","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.51","4.63","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;"],["VDOM UTS 插件","","","4.63",""]],"rowMetadata":[{"group":0,"environment":"page","sharedColumns":[3]},{"group":0,"environment":"vdomPlugin","sharedColumns":[3]}],"status":"PARTIALLY_SUPPORTED"}' />


Web端暂未兼容uni.connectEventSource API，请使用标准的Web API。

小程序不支持SSE，替代方案也是使用uni.request的Chunk。


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **ConnectEventSourceOptions** | 是 | Web: x; HarmonyOS: x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| url | string | 是 | 运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS:  | 服务器地址 |
| header | [UTSJSONObject](/uts/buildin-object-api/utsjsonobject.md) | 否 | 运行环境: uni-app x; Web: x; Android: 4.61; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS:  | 请求头 | 


### 返回值 

| 类型 |
| :- |
| [UniEventSource](#unieventsource-values) |

#### UniEventSource 的方法 @unieventsource-values 

#### onMessage(callback : ConnectEventSourceCallback) : void @onmessage
onMessage
message 事件，会在通过事件源收到数据时触发。
##### onMessage 兼容性 <Help /> 
运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS: 

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| callback | (ev: [UniMessageEvent](#unimessageevent-values)) => void | 是 | Web: x; HarmonyOS: x | 事件回调 | 

##### UniMessageEvent 的属性值 @unimessageevent-values 

| 名称 | 类型 | 必备 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- |  :-: | :- |
| type | string | 否 | null | 运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS:  | 事件类型。 |
| data | any | 否 | null | 运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS:  | 消息发射器发出的数据。 |
| lastEventId | string | 否 | null | 运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS:  | 一个字符串，表示事件的唯一 ID。 |



#### onError(callback : ConnectEventSourceErrorCallback) : void @onerror
onError
onerror 是当发生错误且这个错误事件（error）被 UniEventSource 触发时调用的一个事件处理函数。
##### onError 兼容性 <Help /> 
运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS: 

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| callback | (error: [UniError](/err-spec.md#unierror)) => void | 是 | Web: x; HarmonyOS: x | 事件回调 | 



#### onOpen(callback : ConnectEventSourceCallback) : void @onopen
onOpen
一个事件处理器，它在收到 open 事件时被调用，在那时，连接刚被打开。
##### onOpen 兼容性 <Help /> 
运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS: 

##### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| callback | (ev: [UniMessageEvent](#unimessageevent-values)) => void | 是 | Web: x; HarmonyOS: x | 事件回调 | 

##### UniMessageEvent 的属性值 @unimessageevent-values 

| 名称 | 类型 | 必备 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- |  :-: | :- |
| type | string | 否 | null | 运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS:  | 事件类型。 |
| data | any | 否 | null | 运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS:  | 消息发射器发出的数据。 |
| lastEventId | string | 否 | null | 运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS:  | 一个字符串，表示事件的唯一 ID。 |



#### close() : void @close
close
关闭当前的连接
##### close 兼容性 <Help /> 
运行环境: uni-app x; Web: x; Android: 4.51; iOS: 4.63; HarmonyOS: x; 运行环境: VDOM UTS 插件; Web: ; Android: ; iOS: 4.63; HarmonyOS: 



 


### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/connect-event-source/connect-event-source.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/connect-event-source/connect-event-source.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/connect-event-source/connect-event-source
```uvue
<template>
  <page-head :title="data.title"></page-head>
	<button class="button" type="primary" @click="connect">连接</button>
	<button class="button" type="primary" @click="close">关闭</button>
  <view>
    <text style="width: 100%; text-align: center; margin-bottom: 5px;">
      显示简易操作日志(可滚动查看)
    </text>
    <button size="mini" @click="data.logList = []">清空日志</button>
    <view style="margin-top: 10px;">
      <view v-for="(item, index) in data.logList" :key="index">
        <text style="margin-left: 20px; margin-right: 20px;">
          {{ item }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
	type DataType = {
		logList: string[];
		title: string;
		url: string;
		eventSource: UniEventSource | null;
		open: boolean;
		receiveMessage: boolean;
	}

	const data = reactive({
		logList: [] as string[],
		title: 'sse',
		url: 'https://request.dcloud.net.cn/api/sse/connect',
		eventSource: null,
		open: false,
		receiveMessage: false
	} as DataType)

	onUnmounted(() => {
		if (data.eventSource != null) {
			data.eventSource?.close()
		}
	})

	const connect = () => {
		console.log('connect start')
		uni.showLoading({
			title: "",
			mask: true
		})
		data.eventSource?.close()
		const headers = {
			header1: "value1",
			header2: "value3"
		}
		data.eventSource = uni.connectEventSource({
			url: data.url,
			header: headers
		})
		data.eventSource?.onMessage((ev) => {
			const log = 'onMessage callback:' + '\n' + 'type: ' + ev.type + '\n' + 'data: ' + ev.data + '\n\n'
			data.logList.push(log)
			data.receiveMessage = true
			uni.hideLoading()
		})
		data.eventSource?.onOpen((ev) => {
			const log = 'onOpen callback: ' + ev.type + '\n\n'
			data.logList.push(log)
			data.open = true
		})
		data.eventSource?.onError((err) => {
			const log = `onError callback: ${err} \n\n`
			data.logList.push(log)
			uni.hideLoading()
		})
	}

	const close = () => {
		data.eventSource?.close()
		const log = 'connect close' + '\n\n'
		data.logList.push(log)
	}

	defineExpose({
    data,
		connect,
    close
	})
</script>

<style>
	.button {
		margin-left: 30px;
		margin-right: 30px;
		margin-bottom: 15px;
	}
</style>

```
:::



### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/connect-event-source/connect-event-source.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/connect-event-source/connect-event-source.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/connect-event-source/connect-event-source
```uvue
<template>
  <page-head :title="data.title"></page-head>
	<button class="button" type="primary" @click="connect">连接</button>
	<button class="button" type="primary" @click="close">关闭</button>
  <view>
    <text style="width: 100%; text-align: center; margin-bottom: 5px;">
      显示简易操作日志(可滚动查看)
    </text>
    <button size="mini" @click="data.logList = []">清空日志</button>
    <view style="margin-top: 10px;">
      <view v-for="(item, index) in data.logList" :key="index">
        <text style="margin-left: 20px; margin-right: 20px;">
          {{ item }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
	type DataType = {
		logList: string[];
		title: string;
		url: string;
		eventSource: UniEventSource | null;
		open: boolean;
		receiveMessage: boolean;
	}

	const data = reactive({
		logList: [] as string[],
		title: 'sse',
		url: 'https://request.dcloud.net.cn/api/sse/connect',
		eventSource: null,
		open: false,
		receiveMessage: false
	} as DataType)

	onUnmounted(() => {
		if (data.eventSource != null) {
			data.eventSource?.close()
		}
	})

	const connect = () => {
		console.log('connect start')
		uni.showLoading({
			title: "",
			mask: true
		})
		data.eventSource?.close()
		const headers = {
			header1: "value1",
			header2: "value3"
		}
		data.eventSource = uni.connectEventSource({
			url: data.url,
			header: headers
		})
		data.eventSource?.onMessage((ev) => {
			const log = 'onMessage callback:' + '\n' + 'type: ' + ev.type + '\n' + 'data: ' + ev.data + '\n\n'
			data.logList.push(log)
			data.receiveMessage = true
			uni.hideLoading()
		})
		data.eventSource?.onOpen((ev) => {
			const log = 'onOpen callback: ' + ev.type + '\n\n'
			data.logList.push(log)
			data.open = true
		})
		data.eventSource?.onError((err) => {
			const log = `onError callback: ${err} \n\n`
			data.logList.push(log)
			uni.hideLoading()
		})
	}

	const close = () => {
		data.eventSource?.close()
		const log = 'connect close' + '\n\n'
		data.logList.push(log)
	}

	defineExpose({
    data,
		connect,
    close
	})
</script>

<style>
	.button {
		margin-left: 30px;
		margin-right: 30px;
		margin-bottom: 15px;
	}
</style>

```
:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | 运行环境: Vapor; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

