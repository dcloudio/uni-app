---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-data-picker-x
---

## uni-data-picker

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-data-picker>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-data-picker-x/components/uni-data-picker>)


通过本地数据或 datacom 数据的级联选择组件，支持单列和多列级联选择，列数没有限制，如果屏幕显示不全，顶部tab区域会左右滚动。

> 本 Component 是 uni ext component，需下载插件：[uni-data-picker](https://ext.dcloud.net.cn/plugin?name=uni-data-picker-x)


## uni-data-picker 级联选择器

> **组件名：uni-data-picker**
> 关联组件：`uni-data-picker-view`。

`<uni-data-picker>` 是一个 datacom 规范的级联选择组件，支持单列和多列级联选择，列数没有限制。
候选数据支持本地数据、uniCloud 云数据库数据，也支持通过默认插槽完全自定义输入框。

相比 picker 组件，uni-data-picker 有如下优势和不同：

1. 弹出的候选区更大，比全屏略矮，选择更方便。
2. uni-data-picker 是点击即选中，而 picker 是先滚动到中间、再点击右上角“确定”。
3. uni-data-picker 没有列数限制，每次只显示一列候选，之前的选择在选择区的上方通过导航链接展示。picker 是并排显示，屏幕空间有限，一般不超过 3 列，并且文字太长时显示不全。
4. 符合 datacom 规范，绑定数据即可，减少大量模板代码编写。

`<uni-data-picker-view>` 是不带弹窗的选择面板，可以单独嵌入页面使用。`<uni-data-picker>` 内部的弹窗区域也是基于它实现的。

示例页面：

- `/pages/uni-ui/data-picker/data-picker.uvue`
- `/pages/uni-ui/data-picker/data-picker-view.uvue`

## 使用方式

组件负责：读取 `localdata` 或 uniCloud `collection` 数据、维护级联选中路径、渲染输入框与弹窗（`uni-data-picker`）或选择面板（`uni-data-picker-view`）、派发 `change`/`nodeclick` 等事件，并内置浅色与暗黑基础样式。

使用者负责：提供数据与 `v-model` 当前值、按需配置云端查询参数、决定是否需要自定义插槽与 external class、在业务侧处理选择结果与事件。

## 基本用法

### 单列本地数据

`localdata` 传入**不含 `children` 字段的扁平数组**时为单列模式，选中任一节点即完成选择并触发 `change`：

```html
<template>
  <uni-data-picker
    placeholder="请选择城市"
    popup-title="请选择"
    tab-placeholder="请选择"
    :localdata="cityList"
    v-model="cityValue"
    @change="onChange"
  />
</template>

<script setup lang="ts">
  const cityValue = ref('')
  const cityList = ref([
    { text: '北京市', value: '1' },
    { text: '上海市', value: '2' },
    { text: '广州市', value: '3' }
  ])
</script>
```

### 多列本地数据

```html
<template>
  <uni-data-picker
    placeholder="请选择班级"
    popup-title="请选择"
    :localdata="classDataTree"
    v-model="classValue"
    @change="onChange"
    @nodeclick="onNodeClick"
  />
</template>

<script setup lang="ts">
  const classValue = ref('1-2')
  const classDataTree = ref([
    {
      text: '1年级',
      value: '1-0',
      children: [
        { text: '1.1班', value: '1-1' },
        { text: '1.2班', value: '1-2' }
      ]
    }
  ])
</script>
```

多列本地数据为树形数组，每个节点使用 `text` 显示文字、`value` 作为唯一值，可选 `children` 子节点、`disable` 禁用标记和 `isleaf` 叶子节点标记。
字段名不是 `text` / `value` 时，可通过 `default-props` 映射：

```html
<uni-data-picker
  :localdata="list"
  :default-props="{ text: 'name', value: 'id' }"
  v-model="value"
/>
```

### 云端数据

同时不传 `self-field` 和 `parent-field` 时为单列模式：

```html
<uni-data-picker
  collection="opendb-city-china"
  field="code as value, name as text"
  where="eq(type, 2)"
  orderby="value asc"
  :page-size="50"
  v-model="address"
/>
```

同时传入 `self-field` 和 `parent-field` 时为树形模式：

```html
<uni-data-picker
  placeholder="请选择地址"
  collection="opendb-city-china"
  field="code as value, name as text, eq(type, 2) as isleaf"
  self-field="code"
  parent-field="parent_code"
  orderby="value asc"
  :page-size="50"
  v-model="address"
/>
```

云端数据通过 `uniCloud.databaseForJQL()` 查询，使用前需要先关联 uniCloud 服务空间。`field` 中必须把查询字段映射为 `value` 和 `text`，例如 `code as value, name as text`。

### 自定义插槽

通过默认插槽可以完全接管输入框的展示，插槽参数为 `data`（已选节点数组）和 `error`（云端查询错误）：

```html
<uni-data-picker
  v-slot:default="{ data, error }"
  :localdata="classDataTree"
  v-model="classValue"
>
  <view class="input-border">
    <text v-if="error">{{ error.errMsg }}</text>
    <text v-else-if="data.length">{{ data[data.length - 1].text }}</text>
    <text v-else>请选择</text>
  </view>
</uni-data-picker>
```

### 禁用

禁用状态下触发区不可交互，点击不会打开选择弹窗，已选文字会置灰：

```html
<uni-data-picker
  disabled
  :localdata="classDataTree"
  v-model="classValue"
/>
```

### 自定义样式

`uni-data-picker` 可通过 `input-class`、`error-class` 自定义输入框和错误提示，通过 `popup-class`、`mask-class` 自定义弹出框和遮罩层。
`uni-data-picker-view` 可通过 `tab-item-class`、`list-class`、`list-item-class`、`list-item-text-class`、`list-item-check-class`、`loading-class`、`error-class` 自定义选择面板。

```html
<uni-data-picker
  :localdata="classDataTree"
  v-model="classValue"
  input-class="demo-picker-input"
  error-class="demo-picker-error"
  popup-class="demo-picker-popup"
  mask-class="demo-picker-mask"
/>

<uni-data-picker-view
  collection="opendb-city-china"
  field="code as value, name as text"
  v-model="address"
  tab-item-class="demo-tab"
  list-class="demo-list"
  list-item-class="demo-list-item"
  list-item-text-class="demo-list-item-text"
  list-item-check-class="demo-check"
  loading-class="demo-loading"
  error-class="demo-error"
/>
```

### 事件回显

```html
<template>
  <uni-data-picker
    :localdata="classDataTree"
    v-model="classValue"
    @change="onChange"
    @nodeclick="onNodeClick"
    @popupopened="popupState = '已打开'"
    @popupclosed="popupState = '已关闭'"
  />
  <text>最近事件：{{ lastEvent }}</text>
  <text>弹窗状态：{{ popupState }}</text>
  <text>选中值：{{ changeValue }}</text>
  <text>点击节点：{{ nodeClickValue }}</text>
</template>

<script setup lang="ts">
  const lastEvent = ref('暂无')
  const popupState = ref('未打开')
  const changeValue = ref('暂无')
  const nodeClickValue = ref('暂无')

  function onChange(e: any) {
    const nodes = e.detail.value as Array<Record<string, any>>
    lastEvent.value = 'change'
    changeValue.value = nodes.map((node: Record<string, any>) => `${node['text']}(${node['value']})`).join(' / ')
  }

  function onNodeClick(node: Record<string, any>) {
    lastEvent.value = 'nodeclick'
    nodeClickValue.value = `${node['text']}(${node['value']})`
  }
</script>
```

## 注意事项

- `localdata` 优先级高于 `collection`，同时传入时使用本地数据。
- 单列模式在选中节点后触发 `change`；多列树形模式在选中叶子节点（或没有子节点的节点）后触发 `change`，点击非叶子节点时只触发 `nodeclick`。
- `disabled` 会完全禁用触发区，点击不会打开弹窗，也不会触发任何事件。
- 云端数据依赖 uniCloud 服务空间，未关联服务空间时查询会失败，错误信息会通过默认插槽的 `error` 参数或组件的 `error-class` 区域展示。
- 组件已内置基础暗黑模式样式（`prefers-color-scheme: dark`）。如需更精细的暗色主题，可通过外部 `class` 与 externalClass 组合覆盖颜色。
- 以下参数已预留，当前版本暂未参与内部逻辑：`page-data`、`multiple`、`manual`、`load-time`、`preload`、`step-searh`、`page-indistinct`。

### [查看文档](https://uniapp.dcloud.io/component/uniui/uni-data-picker)

默认触发区可通过 `field-class`、`value-class`、`placeholder-class` 分别定制容器、已选文字和占位文字，`input-class` 保留原有作用。`ellipsis=false` 时已选路径与候选文字完整换行；顶部层级路径可横向滚动。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-data-picker&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-data-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.33 | 5.33 | 5.33 | 5.33 | 5.33 | 5.33 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 描述 |
| :- | :- | :- | :- |
| placeholder | string | "" | 未选择时的占位文字 |
| disabled | boolean | false | 是否禁用，禁用时点击输入框不打开弹层 |
| split | string | "/" | 多级已选值之间的分隔符 |
| ellipsis | boolean | true | 已选路径和弹层候选文字是否单行省略；false 时完整换行，不改变选中值 |
| field-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 触发区容器的 external class |
| value-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 已选路径文字的 external class，不包含层级分隔符 |
| placeholder-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 占位文字的 external class |
| input-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 触发区容器的兼容 external class，与 fieldClass 绑定同一节点，推荐使用 fieldClass |
| arrow-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 右侧向下箭头的 external class |
| error-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 错误提示文字的 external class |
| popup-title | string | "" | 弹出窗口标题 |
| title-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 弹出窗口标题的 external class |
| close-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 关闭按钮的 external class |
| dropdown-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 下拉浮层的 external class，仅在 Web 宽度大于 700px 时生效，与 popupClass 同时应用 |
| bottom-sheet-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 底部弹层的 external class，仅在 bottom sheet 模式生效，与 popupClass 同时应用 |
| popup-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 弹出窗口的兼容 external class，两种模式都生效 |
| mask-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 遮罩层的 external class |
| cover-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 遮罩层的 external class（已废弃，请使用 maskClass） |
| @popupopened | Event |   | 弹出选择窗口打开时触发 |
| @popupclosed | Event |   | 弹出选择窗口关闭时触发 |
| @nodeclick | Event |   | 点击任意层级节点时触发 |
| @change | Event |   | 选择结束后触发 |
| @input | Event |   | 输入值变化时触发 |
| @update:modelValue | Event |   | 选中值变化时更新绑定值 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/data-picker/data-picker.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/data-picker/data-picker.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/data-picker/data-picker

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/data-picker/data-picker

>示例
```vue
<template>
	<text class="uni-h4">uni-data-picker 级联选择</text>
	<text class="uni-info">支持本地数据、云端数据和自定义插槽；下面示例会把 change、nodeclick、popupopened、popupclosed 的触发结果实时显示在页面底部。</text>

	<text class="uni-h4">单列本地数据</text>
	<text class="uni-info">localdata 传入不含 children 的扁平数组时为单列模式。</text>
	<uni-data-picker placeholder="请选择城市" popup-title="请选择" tab-placeholder="请选择" :localdata="cityList"
		v-model="cityValue" @change="onchange" @nodeclick="onnodeclick" @popupopened="onpopupopened"
		@popupclosed="onpopupclosed"></uni-data-picker>

	<text class="uni-h4">多列本地数据</text>
	<text class="uni-info">树形数组通过 children 逐级展开，选中叶子节点后完成选择。</text>
	<uni-data-picker placeholder="请选择班级" popup-title="请选择" tab-placeholder="请选择" :localdata="classDataTree"
		v-model="classValue" @change="onchange" @nodeclick="onnodeclick" @popupopened="onpopupopened"
		@popupclosed="onpopupclosed"></uni-data-picker>

	<text class="uni-h4">禁用（点击不打开弹层）</text>
	<uni-data-picker placeholder="禁用状态，不可选择" popup-title="请选择" tab-placeholder="请选择" :localdata="classDataTree"
		disabled v-model="classValue"></uni-data-picker>

	<text class="uni-h4">default-props、split 与 ellipsis</text>
	<text class="uni-info">通过 default-props 映射 name/id 字段，split 自定义层级分隔符，ellipsis 控制已选文字是否省略。</text>
	<uni-data-picker placeholder="请选择班级" popup-title="请选择" tab-placeholder="请选择" :localdata="mappedTree"
		:default-props="mappedFields" split=" > " :ellipsis="false" v-model="mappedValue"
		@change="onchange" @nodeclick="onnodeclick"></uni-data-picker>

	<text class="uni-h4">自定义插槽</text>
	<text class="uni-info">默认插槽参数为 data（已选节点数组）和 error（云端查询错误）。</text>
	<uni-data-picker v-slot:default="{ data, error }" title="请选择" :localdata="classDataTree" tab-placeholder="请选择"
		v-model="classValue">
		<view class="input-border">
			<view v-if="error" class="error">
				<text flatten>{{ error.errMsg }}</text>
			</view>
			<view v-else-if="data.length" class="input-selected">
				<view v-for="(item, index) in data" :key="index" class="selected-item">
					<text flatten>{{ item.text }}</text>
				</view>
			</view>
			<view v-else><text flatten>请选择</text></view>
		</view>
	</uni-data-picker>

	<text class="uni-h4">Cloud 数据（单列）</text>
	<text class="uni-info">同时不传 self-field 和 parent-field 时为单列模式，可配合 where、orderby、分页与总数查询。</text>
	<uni-data-picker placeholder="请选择城市" popup-title="请选择城市" tab-placeholder="请选择" collection="opendb-city-china"
		field="code as value, name as text" where="eq(type, 2)" orderby="value asc" :page-size="50" :page-current="1"
		:getcount="true" v-model="singleAddress" @change="onchange" @nodeclick="onnodeclick">
	</uni-data-picker>

	<text class="uni-h4">Cloud 数据（树形）</text>
	<text class="uni-info">传入 self-field 与 parent-field 开启树形模式，可配置 gettree、gettreepath、startwith、limitlevel。</text>
	<uni-data-picker placeholder="请选择地址" popup-title="请选择所在地区" tab-placeholder="请选择" :preload="true"
		:step-searh="true" self-field="code" parent-field="parent_code" collection="opendb-city-china" orderby="value asc"
		:page-size="50" field="code as value, name as text, eq(type, 2) as isleaf" :limitlevel="10" v-model="address" @nodeclick="onnodeclick" @change="onchange"
		@popupopened="onpopupopened" @popupclosed="onpopupclosed">
	</uni-data-picker>

	<text class="uni-h4">其他 datacom 参数</text>
	<text class="uni-info">groupby、group-field、distinct、foreign-key、page-data、multiple、manual、load-time、page-indistinct 等参数按需传入；未使用的参数不会影响本地数据。</text>
	<uni-data-picker placeholder="请选择班级" popup-title="请选择" tab-placeholder="请选择" :localdata="classDataTree"
		groupby="" group-field="" :distinct="false" foreign-key="" page-data="add" :multiple="false" :manual="false"
		load-time="auto" :page-indistinct="false" :gettreepath="''" v-model="extraValue" @change="onchange"></uni-data-picker>

	<text class="uni-h4">externalClass 自定义输入框、弹出框样式</text>
	<uni-data-picker placeholder="请选择班级" popup-title="请选择" tab-placeholder="请选择" :localdata="classDataTree"
		v-model="externalClassValue" input-class="demo-picker-input" value-class="demo-picker-value"
		placeholder-class="demo-picker-placeholder" error-class="demo-picker-error"
		title-class="demo-picker-title" close-class="demo-picker-close"
		popup-class="demo-picker-popup" mask-class="demo-picker-mask" @change="onchange"
		@nodeclick="onnodeclick" @popupopened="onpopupopened" @popupclosed="onpopupclosed"></uni-data-picker>

	<text class="uni-h4">事件结果</text>
	<text class="uni-log">最近事件：{{ eventState.lastEvent }}</text>
	<text class="uni-log">弹窗状态：{{ eventState.popupState }}</text>
	<text class="uni-log">change：{{ eventState.changeValue }}</text>
	<text class="uni-log">nodeclick：{{ eventState.nodeClick }}</text>
</template>

<script setup lang="ts">
	type EventState = {
		lastEvent : string,
		popupState : string,
		changeValue : string,
		nodeClick : string
	}

	const address = ref('110101')
	const singleAddress = ref('110101')
	const classValue = ref('1-2')
	const externalClassValue = ref('')
	const mappedValue = ref('1-2')
	const extraValue = ref('1-2')
	const classDataTree = ref(buildClassDataTree())
	const mappedTree = ref(buildMappedTree())
	const cityValue = ref('')
	const cityList = ref(buildCityList())
	const mappedFields = { text: 'name', value: 'id' }

	const eventState = reactive<EventState>({
		lastEvent: '暂无',
		popupState: '未打开',
		changeValue: '暂无',
		nodeClick: '暂无'
	})

	function buildCityList() : Array<Record<string, any>> {
		const cityNames : Array<string> = ['北京市', '上海市', '广州市', '深圳市', '杭州市', '成都市', '武汉市', '西安市', '南京市', '重庆市']
		const list : Array<Record<string, any>> = []
		cityNames.forEach((name : string, index : number) => {
			const item : Record<string, any> = {
				text: name,
				value: `${index + 1}`
			}
			list.push(item)
		})
		return list
	}

	function buildClassDataTree() : Array<Record<string, any>> {
		const tree : Array<Record<string, any>> = []
		for (let i = 1; i <= 10; i++) {
			const children : Array<Record<string, any>> = []
			for (let j = 1; j <= 50; j++) {
				const child : Record<string, any> = {
					text: `${i}.${j}班`,
					value: `${i}-${j}`
				}
				children.push(child)
			}
			const node : Record<string, any> = {
				text: `${i}年级`,
				value: `${i}-0`,
				children: children
			}
			tree.push(node)
		}
		return tree
	}

	function buildMappedTree() : Array<Record<string, any>> {
		const tree : Array<Record<string, any>> = []
		for (let i = 1; i <= 3; i++) {
			const children : Array<Record<string, any>> = []
			for (let j = 1; j <= 5; j++) {
				const child : Record<string, any> = {
					name: `${i}.${j}班`,
					id: `${i}-${j}`
				}
				children.push(child)
			}
			const node : Record<string, any> = {
				name: `${i}年级`,
				id: `${i}-0`,
				children: children
			}
			tree.push(node)
		}
		return tree
	}

	function nodeText(node : Record<string, any>) : string {
		const text = node['text']
		if (text != null) {
			return text as string
		}
		const name = node['name']
		return name != null ? name as string : ''
	}

	function nodeValue(node : Record<string, any>) : string {
		const value = node['value']
		if (value != null) {
			return value as string
		}
		const id = node['id']
		return id != null ? id as string : ''
	}

	function formatNodes(nodes : Array<Record<string, any>>) : string {
		if (nodes.length == 0) {
			return '空'
		}
		const parts : Array<string> = []
		nodes.forEach((node : Record<string, any>) => {
			parts.push(`${nodeText(node)}(${nodeValue(node)})`)
		})
		return parts.join(' / ')
	}

	function onnodeclick(e : any) {
		const node = e as Record<string, any>
		eventState.lastEvent = 'nodeclick'
		eventState.nodeClick = `${nodeText(node)}(${nodeValue(node)})`
		console.log('nodeclick', node)
	}

	function onpopupopened(e : any) {
		eventState.lastEvent = 'popupopened'
		eventState.popupState = '已打开'
		console.log('onpopupopened')
	}

	function onpopupclosed(e : any) {
		eventState.lastEvent = 'popupclosed'
		eventState.popupState = '已关闭'
		console.log('onpopupclosed')
	}

	function onchange(e : any) {
		const nodes = e.detail.value as Array<Record<string, any>>
		eventState.lastEvent = 'change'
		eventState.changeValue = formatNodes(nodes)
		console.log('onchange', nodes)
	}
</script>

<style>
	@import '../../../common/uni-ui-common.css';

	.input-border {
		border: 1px solid var(--uni-border, #e5e5e5);
		min-height: var(--uni-field-min-height, 32px);
		justify-content: center;
		border-radius: var(--uni-field-border-radius, 5px);
		padding: 0 var(--uni-field-padding-left, 8px);
	}

	.input-selected {
		flex-direction: row;
		flex-wrap: wrap;
		line-height: 2;
	}

	.selected-item {
		margin-right: 4px;
	}

	.demo-picker-input {
		background-color: var(--uni-field-fill, #ffffff);
		border-color: var(--uni-system-green, #34c759);
		border-radius: 10px;
		padding: 8px 10px;
	}

	.demo-picker-value {
		font-weight: 600;
	}

	.demo-picker-placeholder {
		text-align: right;
	}

	.demo-picker-error {
		color: var(--uni-system-red, #ff3b30);
	}

	.demo-picker-title {
		color: var(--uni-system-green, #34c759);
		font-weight: 700;
	}

	.demo-picker-close {
		width: 60px;
	}

	.demo-picker-popup {
		height: 300px;
		background-color: var(--uni-sheet-bg, #ffffff);
		border-top-left-radius: 16px;
		border-top-right-radius: 16px;
	}

	.demo-picker-mask {
		background-color: var(--uni-sheet-overlay, rgba(0, 0, 0, 0.3));
	}

	@media (prefers-color-scheme: dark) {

		.input-border {
			border-color: var(--uni-border, #383838);
		}

		.demo-picker-input {
			background-color: var(--uni-field-fill, #232323);
			border-color: var(--uni-system-green, #40d878);
		}

		.demo-picker-error {
			color: var(--uni-system-red, #ff5b5f);
		}

		.demo-picker-title {
			color: var(--uni-system-green, #40d878);
		}

		.demo-picker-popup {
			background-color: var(--uni-sheet-bg, #2c2c2c);
		}

		.demo-picker-mask {
			background-color: var(--uni-sheet-overlay, rgba(0, 0, 0, 0.55));
		}
	}

</style>

```

:::




## uni-data-picker-view

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-data-picker-view>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-data-picker-x/components/uni-data-picker-view>)


通过本地数据或 datacom 数据的级联选择组件，支持单列和多列级联选择，列数没有限制，如果屏幕显示不全，顶部tab区域会左右滚动。

> 本 Component 是 uni ext component，需下载插件：[uni-data-picker-view](https://ext.dcloud.net.cn/plugin?name=uni-data-picker-x)



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-data-picker-view&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-data-picker-view&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.33 | 5.33 | 5.33 | 5.33 | 5.33 | 5.33 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 描述 |
| :- | :- | :- | :- |
| in-data-picker | boolean | false | 是否内嵌在 uni-data-picker 中，内嵌时不自动加载数据 |
| ellipsis | boolean | true | 候选文字是否单行省略；false 时完整换行，不改变候选值 |
| tab-item-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 顶部层级 tab 的 external class |
| list-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 列表容器的 external class |
| list-item-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 列表项的 external class |
| list-item-text-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 列表项文字的 external class |
| list-item-check-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 选中标记的 external class |
| loading-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 加载图标的 external class |
| error-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | 错误提示的 external class |
| @nodeclick | Event |   | 点击节点时触发 |
| @change | Event |   | 选择结束后触发 |
| @update:modelValue | Event |   | 选中值变化时更新绑定值 |












