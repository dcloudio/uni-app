# uni-app x 是什么？

uni-app x，是下一代 uni-app，是一个基于vue、js/ts/uts、css和原生渲染的跨平台开发框架。

uni-app x 四年磨一剑，在2026年推出[蒸汽模式](./app-vapor.md)后，终于实现了跨平台框架的终极愿景：即跨平台，又做到了比原生更快的渲染速度。见[性能对比](#pk)

uni-app x 的特点：
1. 跨平台多：开发一次，即可编译到 Android、iOS、鸿蒙、web、微信小程序、支付宝小程序等众多平台
2. AI熟悉：语法使用vue、js/ts、css，组件和API命名沿袭自老uni-app及小程序规范，AI对这些规范非常熟悉。配套 [uni-agent](https://doc.dcloud.net.cn/uni-app-x/ai/)，专为uni产品优化的AI Coding Agent
3. 性能高：uni-app x 蒸汽模式的渲染性能超过原生及其他跨平台框架数倍 [见下](#pk)
4. 内置组件和API丰富：数百个跨平台的内置组件和API，无需插件满足大多数应用开发场景
5. 生态丰富：兼容npm库；兼容适配node的c库；独立插件市场有3千款插件

可以体验打包后的[hello uni-app x](https://hellouniappx.dcloud.net.cn)，访问地址或扫描二维码后获取：

<div>
	<a
		href="https://hellouniappx.dcloud.net.cn" target="_blank"
		style="display: flex; align-items: center;flex-direction: column;margin: 0 5px 20px;width:160px;"
	>
		<img src="https://web-ext-storage.dcloud.net.cn/uni-app-x/hello-uniappx-qrcode.png" width="160" loading="lazy" />
		<b>hello uni-app x</b>
	</a>
</div>

::: tip
hello uni-app x 的源码见：[https://gitcode.com/dcloud/hello-uni-app-x](https://gitcode.com/dcloud/hello-uni-app-x)
:::

## 性能对比@pk

做渲染引擎的性能分析，首先需要找准关键指标：渲染速度和帧率。

我们不可能去评测每个组件的渲染速度，但需要测试核心组件和排版系统的性能。在一个渲染引擎中，最核心的组件是view、text和list。

先来看view和text的渲染速度。

其实创建多少个view、text、怎么排布，相对不重要，只要够多、屏幕放的下就行。
但需要保持一致性，即在 uni-app x 中和原生中均使用相同的组件数量和排布方式。
同时各平台编写测试代码时，均需确保测试代码是为了测试view和text的性能，不是为了实现某种固定排布方式的定向优化而不用view和text组件。

以下以同屏渲染4050个view和text为例，2000个view里每个嵌套一个text组件，在不同平台原生的耗时和`uni-app x蒸汽模式`的耗时如下：

|平台		|原生		|uni-app x|差距倍数	|对比视频																																									|
|--			|--			|--				|--				|--																																												|
|Android|505		|273			|1.85倍		|[https://www.bilibili.com/video/BV17VuG6sExP](https://www.bilibili.com/video/BV17VuG6sExP)|
|iOS		|325.76	|167			|1.95倍		|[https://www.bilibili.com/video/BV1ApMt66Eez](https://www.bilibili.com/video/BV1ApMt66Eez)|
|鸿蒙		|804		|267			|3倍			|[https://www.bilibili.com/video/BV1RpPQzAEDS](https://www.bilibili.com/video/BV1RpPQzAEDS)|

表格数据为耗时，单位为ms。

- Android测试设备：小米Fold4(Android16)
- iOS测试设备：iPhoneSE(iOS26.5)
- 鸿蒙测试设备：鸿蒙nova12(api21)

可见，uni-app x蒸汽模式，在渲染view、text核心组件时，每个平台，均比原生渲染快2、3倍。

**重现方式：**

- uni-app x 的源码：[https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/pages/template/4050/4050.uvue](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/pages/template/4050/4050.uvue)。上方二维码显示的[ hello uni-app x 下载页面](http://hellouniappx.dcloud.net.cn/)可下载编译后的体验包。
- Android原生源码：[https://gitcode.com/dcloud/test4050-android](https://gitcode.com/dcloud/test4050-android)。仓库下有编译好的apk可直接体验。
- iOS原生源码：[https://gitcode.com/dcloud/test4050-ios](https://gitcode.com/dcloud/test4050-ios)，开发者可以自行编译。
- 鸿蒙原生源码：[https://gitcode.com/dcloud/test4050-harmony-arkui](https://gitcode.com/dcloud/test4050-harmony-arkui)，开发者可以自行编译。

uni-app x 的长列表，帧率也是原生长列表的2~4倍。[详见](./app-vapor.md#list)

本文为 uni-app x 简介，并非详细评测报告，更多内容，包括Compose UI、Swift UI等更多技术方案的对比，包括如何公平测试，包括长列表、富文本、canvas等更多组件的性能测试，详见专业的benchmark：
- [Android benchmark](./benchmark/vapor-benchmark-android.md)
- [iOS benchmark](./benchmark/vapor-benchmark-ios.md)
- [鸿蒙benchmark](./benchmark/vapor-benchmark-harmony.md)

uni-app x 未对测试例做定向优化，也未故意让原生对比写法劣化。所有测试方法和源码都已在报告中公开。

这些 benchmark 都是公开可重现的，任何人都可以重现实验。
如果你没有时间做实验，那可以用反证法，去网上查反例。这些报告已经发布数月，查阅人数众多，如果仍然没有人做出有效的相反报告，那就可以直接采信报告结论。

除了测试例，在实际的复杂项目中，如AI对话应用，基于蒸汽模式的 uni-ai x 的渲染帧率也超过了原生开发的ChatGPT、Gemini等App数倍。详见：[uni-ai x 和ChatGPT、Gemini、豆包、DeepSeek的横评测试报告](https://doc.dcloud.net.cn/uniCloud/uni-ai-x-report.html)

如果想了解为什么 uni-app x 蒸汽模式这么快？请阅读[蒸汽模式介绍](./app-vapor.md)。

## 开发技术

开发者使用vue + js/ts + css(子集) 来开发 uni-app x 蒸汽模式。

与uni-app相比，无需新学习任何编程语言或框架。仅需注意在uni-app x 的app平台，由于使用的是原生渲染，其支持的css是web css的子集。

如果您是新手，也可以通过[uni-agent](https://doc.dcloud.net.cn/uni-app-x/ai/)来完成应用开发，AI对 uni-app x 蒸汽模式的开发非常友好。

一个典型的 uni-app x 的 uvue页面例子：

```html
<template>
	<view class="content">
		<button @click="buttonClick">{{title}}</button>
	</view>
</template>

<script setup>
	const title = ref("Hello world")

	onLoad(() => {
		console.log('onLoad')
	})

	const buttonClick = () => {
		uni.showModal({
			"showCancel": false,
			"content": "点了按钮"
		})
	}
</script>

<style>
	.content {
		flex: 1;
		background-color: white;
	}
</style>

```

### uni的组件 @uni-components

uni-app x 支持的组件包括：
- `内置基础组件`：与uni-app和小程序相同，如view、text、image、scroll-view、input...等，详见[组件清单](./component/README.md)
- `自定义uvue组件`：使用内置组件和vue组件技术进行封装的组件，支持easycom。
- `uts原生组件插件`：用于原生sdk的ui以组件的方式嵌入。

> 除了微信小程序，其他端不支持小程序wxml组件。

很多内置组件，也是开源的uvue组件，在每个组件文档右上角可以点击源码仓库链接查看。

更多组件介绍，[详见](./component/README.md)

## API @uni-api

uni-app x 支持的API包括：

1. js的内置API
2. 全局API，前面不需要加`uni.`。如[getApp](./api/get-app.md)、[getCurrentPages](./api/get-current-pages.md)
3. uni.xxx的内置API。数量较多，[详见](./api/README.md)
4. uniCloud.xxx的内置API。[详见](./api/unicloud/README.md)
5. dom的API [详见](./api/dom/README.md)
6. 原生API

uni-app x 不会限制任何原生API的调用，在每个平台都可以调用其平台所有原生能力：
- web平台：可调用浏览器的所有api，可混合使用js，可使用web生态的各种库，包括npm。
- 小程序平台：可调用小程序的所有api，可混合使用js，小程序的自定义组件生态（如wxml组件），包括支持小程序的npm库。
- Android平台：可调用Android os的所有api，可混合使用kotlin、java源码，可使用所有适配Android的sdk，包括so库，可使用gradle等仓储。
- iOS平台：可调用iOS的所有api，可混合使用swift，可使用所有适配iOS的sdk，包括动态库静态库，可使用cocoaPods、swiftpm库管理
- Harmony平台：可调用鸿蒙的所有api，可混合使用ArkTS，可使用所有适配鸿蒙的sdk，包括so库，可使用ohpm库管理。

uni.的api，大多是uts开发的，在每个API文档右上角可以点击源码仓库链接查看。

插件市场也有很多做好的uts插件，方便开发者拿来即用。[uts插件](https://ext.dcloud.net.cn/?cat1=8&type=UpdatedDate)

老uni-app，支持 plus API 和 weex API。但 uni-app x 中，不再支持这些API。

更多API介绍，[详见](./api/README.md)

## CSS @css

uni-app x 在web和小程序，支持完整的浏览器css；在app平台，由于是原生渲染，支持css的子集。

主要差异包括：
- 使用flex布局，且默认方向为竖向
- 文字必须写在text组件内且样式不支持继承

其他差异详见 [css文档](./css/README.md)

## 插件生态@plugin

uni-app x 的插件生态，以uni_modules为主。这是一种面向全端的、统一的插件管理方案。

它容纳支持各种平台的原生库管理方案，包括npm、Android仓储、iOS Swift PM、CocoaPods、鸿蒙ohpm。

可以引入web和原生的各种生态库。

uni-app x 的生态，分为3部分。

第一部分是 npm 生态。

纯js逻辑库如 vue-pinia、day.js 等均支持。

uni-app x 对 npm 库的支持度，高于 react native。

一方面小程序的npm库和uni-app x是复用的；
然后 uni-app x 还多了 element、canvas等API，以及支持更多css功能（如css变量、媒体查询、@keyframe动画）。
echart图表小程序版也可以在uni-app x上运行。

可以说 uni-app x 比 小程序、react native 和 flutter，更接近web，也就兼容了更多web生态。

第二部分是[uts原生插件](./plugin/uts-plugin.md)。

其实uni-app x 本身内置了大量原生API，与小程序一样，常见原生功能需求都内置了。

在其他原生扩展部分，uni-app x的插件均在其[插件市场](https://ext.dcloud.net.cn/)，蒸汽模式支持的插件有数千款。

[uts插件](https://doc.dcloud.net.cn/uni-app-x/plugin/uts-plugin.html)。这是一种面向全端的、统一的插件管理方案。uts插件通过统一的interface，约束了所有平台的API的输入输出，甚至错误码，保障了跨平台调用的一致性。

uts插件有多种开发方式：
1. 可以使用uts语言直接调用系统API来封装插件
比如[电量插件](https://gitcode.com/dcloud/uni-api/tree/master/uni_modules/uni-getbatteryinfo/utssdk)，在每个平台都是uts代码，但统一了interface。
2. 可以原生混编
在不同平台，直接用uts调用平台原生代码，比如Android的kt文件、iOS的swift文件、鸿蒙的ets文件。同样使用一套interface约束。\
比如[音频播放插件](https://gitcode.com/dcloud/uni-api/tree/dev/uni_modules/uni-createInnerAudioContext)，在Android上使用了kt混编，iOS使用了swift混编，复用现成的原生代码，快速封装插件。
3. 调用三方sdk并引入库管理
uts插件是一个大一统的插件模型，其中在不同的子平台可以包含不同平台的库管理方案，不管是aar、so、framework、har都可以使用
	- web平台和小程序平台，以及跨端的js库，支持npm
	- Android平台支持gradle等仓储
	- iOS平台支持cocoaPods和Swift PM
	- Harmony平台支持ohpm

第三部分是[uasm插件](https://doc.dcloud.net.cn/uni-app-x/plugin/uasm-plugin.html)。

uasm是聚合了web和小程序支持的wasm，以及App平台兼容支持的node生态的c库。

uni-app x 的app平台内置了对node-api的实现，所以很多适配过node的c库可以方便在 uni-app x 中使用，比如 sqlite、zstd。

uasm可以让一个c库，在uni-app x的web、小程序上以wasm方式运行，在app平台以node库方式运行。这是跨平台框架中比较独特的生态。

推荐使用[uni-agent](https://doc.dcloud.net.cn/uni-app-x/ai/)来开发原生插件，它可以做到不懂原生的前端开发者开发出uni-app x原生插件。

### 推荐的优秀插件

基于uni-app x的纯前端组件，比如ui库，这里推荐一些：
- [uni-ui x](./component/uni-ui-x/README.md)：官方UI库。它的设计规范与uni ui有差别，是为uni-app x重新设计的更好的ui库。兼容[蒸汽模式](https://doc.dcloud.net.cn/uni-app-x/app-vapor.html)、使用样式隔离策略2.0
- [lime-UI Vapor](https://ext.dcloud.net.cn/plugin?id=28915)：即兼容uni-app又兼容uni-app x蒸汽模式。2025插件大赛一等奖
- [uView Pro X](https://ext.dcloud.net.cn/plugin?id=30343)：80+高质量UI组件
- [uView Next](https://ext.dcloud.net.cn/plugin?id=25603)：80+ 高质量组件
- [TMUI4.0](https://ext.dcloud.net.cn/plugin?id=16369)：高品质付费UI库，最新版已支持蒸汽模式，2023插件大赛一等奖。
- [wot-ui-x](https://ext.dcloud.net.cn/plugin?id=31015)：102 个组件，支持主题定制、暗黑模式和国际化
- [SinleUI](https://ext.dcloud.net.cn/plugin?id=19887)：110+组件，支持暗黑模式
- [RiceUI](https://ext.dcloud.net.cn/plugin?id=24907)：支持蒸汽模式，全端组合式UI库。
- [TuiPlus Vapor](https://ext.dcloud.net.cn/plugin?id=28497)：支持蒸汽模式，支持css原子化。
- [电商模板](https://ext.dcloud.net.cn/plugin?id=31051)：26 个页面走通浏览、规格、购物车、下单支付、订单物流、售后评价、地址优惠券，6 套配色一行命令切换

## 开放性

uni-app x 的组件和API基本都开源，个别未开源部分也会在接下来陆续完成开源。

在 uni-app x 的每个组件和API的文档中，都有该API具体实现的源码github和gitcode链接（文档右侧）。比如[uni.showModal](https://doc.dcloud.net.cn/uni-app-x/api/modal.html)

开发者可以审查这些源码的合理性，也可以在遇到官方bug时，自行拉源码修复。\
uni-app x 支持单独的组件和API替换，将源码的`uni_modules`下载到工程下，修改源码后打包即可将官方实现自动替换为你修改的实现。

uni-app x 的Web版、小程序版的主引擎有单独开源地址：[https://github.com/dcloudio/uni-app](https://github.com/dcloudio/uni-app)

uni-app x 的所有可视元素，都没有写死样式和文字，开发者可以自己定制风格和国际化。

开发者编写的代码，编译后的产物代码都在项目的unpackage目录下。\
开发者可以看到实际生成的js、kt、swift、ets代码是什么样的，无需担心埋入不合适的代码。\
开发者可以自行把这些编译产物引入自己的原生工程中，自行打包。这些都是开放的。

uni-app x 引擎仅在引擎崩溃时有数据收集以用于产品改进，且不采集任何《个人信息保护法》涉及的个人隐私数据。详见[隐私协议](https://dcloud.io/license/appprivacy.html)

如大型开发者需要提前获取 uni-app x 的未开源部分，可以联系：service@dcloud.io

## 路线图

uni-app x 后续会陆续完成
- [x] web平台蒸汽模式
- [x] 鸿蒙热更新
- 抖音小程序

其他计划，将根据社区的反馈意见来排优先级。

欢迎去[需求墙](https://vote.dcloud.net.cn/#/?name=uni-app%20x)投票。


## 案例

众多应用商店下载量千万级、百万级应用，都已经升级到uni-app x 蒸汽模式了。
有从 uni-app 升级的，有从 uni-app x 的vdom升级的，有从flutter迁移的。[详见蒸汽模式案例](./sample.md)

## 质量

uni-app x 从2023年起第一个版本就支持自动化测试。

并且 uni-app x 坚持一个原则，修复的每个开发者报的[issues](https://issues.dcloud.net.cn/?mid=uni-app-x)，都要配套自动化测试例。

数年来，uni-app x 已经积累数万个自动化测试例，包括功能、性能、UI截图对比、内存泄漏、崩溃等多种维度。

uni-app x 蒸汽模式 虽然是2026年推出的，但它的发布之初，就通过了所有 uni-app x 积累的所有自动化测试例。

所以 uni-app x 蒸汽模式 的质量，并不比更早推出的 uni-app x VDOM模式 差。可以明确，它的质量已达到商用标准。

uni-app x 蒸汽模式还有一个特点：内部实现代码基本都是一套，都是跨平台的c或uts。所以它的平台差异很小。

同时也建议开发者通过 uni-app x 提供的自动化测试框架，为自己的app编写自动化测试，以提升自己的产品质量。在AI时代，首先可以让AI协助写自动化测试例，然后在有了充足的自动化测试例之后，再让AI高效改代码，自动跑自动化测试，可以大幅提升开发效率，减少人工review的压力。

uni-app (x) 的自动化测试教程详见：[https://uniapp.dcloud.net.cn/worktile/auto/quick-start.html](https://uniapp.dcloud.net.cn/worktile/auto/quick-start.html)

## 历史老项目兼容指南

### uni-app js版老项目迁移指南

详见：[uni-app 升级 uni-app x](./uniapptox.md)

### 原生/rn/flutter页面兼容指南

之前已经有原生/rn/flutter页面，希望渐进式的迁移到uni-app x架构，该怎么搞？

uni-app x 毕竟是原生应用，内嵌flutter、rn这些没有任何问题，包括调用其他原生写的界面也可以。把之前的页面封装为[uts插件](https://uniapp.dcloud.net.cn/plugin/uts-plugin.html)，云打包就可以用。

插件市场已经有uts版本的[内嵌flutter插件](https://ext.dcloud.net.cn/search?q=flutter&orderBy=Relevance&cat1=8)、[内嵌compose ui插件](https://ext.dcloud.net.cn/search?q=compose+ui&orderBy=Relevance&cat1=8)

而[uni-agent](https://doc.dcloud.net.cn/uni-app-x/ai/)，也具备把原生、rn、flutter应用翻译成 uni-app x 应用的能力。

至于把 uni-app x 作为一个sdk内嵌到其他原生应用中，请参考[uni-app x原生SDK](native/README.md)。

## VDOM模式和蒸汽模式

uni-app x 的第一代是VDOM模式，该模式的编程语言是uts，一种可以编译为kotlin、swift、ets、js的跨平台强类型语言。
* `web/小程序`平台，编译为JavaScript
* `Android`平台，编译为Kotlin
* `iOS`平台，编译Swift
* `鸿蒙next`平台，编译为ArkTS

虽然跨语言调用障碍抹平，但由于VDOM的存在以及渲染引擎不够强大，实际渲染速度比原生慢。

2026年，uni-app x 推出了新一代的[蒸汽模式](./app-vapor.md)，由于新版的渲染引擎性能远超原生数倍，改成js也还是快于原生数倍。

考虑到AI熟悉度、易用性、生态、动态化、以及老uni用户的升级，在蒸汽模式下改用普通的ts/js。

如果写成uts，Android和iOS也会通过[uts2js](./uts/uts2js.md)运行在js引擎上。鸿蒙目前运行在arkts引擎上，未来为了热更新，也会提供运行在js引擎上的选项。

在蒸汽模式后，uts语言的主要作用是开发uts原生插件。仅uts插件（utssdk目录）继续保留uts向kotlin、Swift、ets的编译能力。

也就是uni-app x 蒸汽模式，不依赖uts的原生编译能力，拥有js的动态性、拥有非常强的AI友好度，渲染性能又超过原生。

## FAQ
- AI时代，跨平台工具的价值还明显吗？\
	AI大幅提效，削减了行业整体的开发成本。不管是原生、其他跨平台框架，还是uni，开发成本都大幅下降。\
	由于开发成本和耗时的进一步下降，事实上催生了uni应用数量的进一步增长。\
	但如果想交付好多端成品，使用原生技术栈时仍然需要多个平台的开发工程师各自操作AI。\
	关于什么情况可以vibe，什么时候必须review代码，这里有专门的方法论来分析vibe可行性。[详见](./select/crossplatform-on-ai.md)\
	AI不背锅，开发者需要背。进度延期、线上出bug，你无法甩锅给AI。只有懂AI写的代码，才能hold住，才能担起责任。\
	AI需要工具，需要好工具。在web平台，AI熟悉原生js，但AI还是用vue、react来写代码。为什么不使用原生js？因为原生js生成的代码量太多，token消耗多、以及代码越多越容易出bug，原生js还需要自己操心写不好引发性能问题。只要框架够好，还是用框架更好。\
	AI会淘汰一些简易、低质量的轮子。但复杂、高质量的轮子，永远都受欢迎。\
	关于AI需要什么样的好工具，这篇文章专门进行了分析：[AI开发时代，还需要跨平台框架吗？如果需要，什么才是AI想要的好框架？](./select/crossplatform-on-ai.md)\
	
	另外在App平台，uni-app x 还有3个相对于原生的优势：
	1. 比原生更好的渲染性能，使用 AI + 原生也达不到 uni-app x 的流畅度。
	2. 支持热更新
	3. uni-app x 毕竟是vue的声明式写法，比原生的命令式写法更简单、更高效。而原生的声明式写法不跨端且性能不佳。即使不跨端，只开发一个平台，uni-app x 都能比原生开发更快、生成代码更少、成品性能更流畅。

- uni-app x 支持AI开发吗？\
	uni-app x 使用 vue、js/ts、css，组件和API同小程序规范。各家AI都很熟悉。
	
	官方提供的[uni-agent](https://doc.dcloud.net.cn/uni-app-x/ai/)，是最佳的 uni-app x AI Coding工具。熟悉uni全线产品，熟悉uts语法、自动修复编译错误，还熟悉原生混编，可以写uts原生插件。\
	官方的[uni-ui x](./component/uni-ui-x/README.md) 组件库，以及众多 组件（高德地图、lottie的animation-view）、API（陀螺仪、加速计、指南针、日历、通讯录...），都是使用 uni-agent 开发的。

	uni-agent内置了uni-app x的知识库，打通了文档、issues系统、ask论坛、插件市场、官方源码。
	开发者在本地Agent操作时，AI掌握各种所需数据：
	- 它可以查验当前开发中遇到的问题，是不是已存在的issues，哪个版本已解决
	- 可以看到论坛其他人分享的某个问题的解决方案
	- 可以直接找一个成熟的轮子快速完成需求，并减少bug
	- 可以核对 uni-app x 源码实现，当前的问题是不是真的是官方bug，并且可以通过内置skill直接提交issues。
	
	AI也很熟悉原生和其他主流跨平台框架。但uni-agent这种整合型Agent是其他开发方案未提供的。
	
	`uni-app`还为AI模型训练提供了强化学习工具，[详见](https://doc.dcloud.net.cn/uni-app-x/ai/cli-for-aimodel.html)。已经有大模型厂商利用该工具对 uni-app (x) 进行强化学习。

- uni-app x 的技术路线稳定了吗？还会换吗？\
	从 uni-app 到 uni-app x vdom模式，直到 uni-app x 蒸汽模式，是 DCloud 一路在追求让跨平台框架达到原生性能的梦想。\
	如今目标已经超预期实现，不止达到、还比原生快了数倍。DCloud 没有再更换技术路线的计划。\
	而且事实证明DCloud走出了别人未走出的最佳技术路线。\
	uni-app x 蒸汽模式支持js/ts后，对老uni用户的升级非常友好，而VDOM模式的uts代码也可以兼容使用。\
	DCloud CEO 的访谈中，讲述了 uni-app x 蒸汽模式的立项、技术路线选型等故事，有兴趣的同学可以阅读了解。详见：[死磕四年，投资数亿，uni-app做出了比原生渲染还快的跨平台框架](https://ask.dcloud.net.cn/article/42727)

- uni-app x 的插件生态和竞品相比如何？\
	uni-app x 支持的插件生态有较多种，[见上](#plugin)。\
	flutter和react native的插件生态，长于国外sdk的封装。而国内、尤其是要鸿蒙和小程序，还是uni的生态更丰富。\
	另外很多高频的功能，本身在uni-app中已经官方内置。\
	大多数插件，只是一个桥接翻译层，在AI时代，通过 uni-agent 可以轻松的把原生SDK封装对接出来，这种较浅的插件其实意义不大，下载三方代码还不如自己用AI封装一下。

- 原生已经够快了，还需要更好的渲染性能吗？\
	当然还需要。\
	原生开发，并不是天然高性能，需要理解很多概念，有经验才能做好性能优化。\
	以AI流式渲染markdown为例，原生编写的 ChatGPT、Gemini、豆包、deepseek客户端，渲染帧率都比 uni-app x 编写的 uni-ai 低很多。
	详见 [uni-ai x 和ChatGPT、Gemini、豆包、DeepSeek的横评测试报告](https://doc.dcloud.net.cn/uniCloud/uni-ai-x-report.html)
	
	传统应用的转场动画是300ms。\
	但 uni-app x 推荐的转场动画是 150ms，让用户少等一半时间。如果你的服务器够快，这个时间还能更短。\
	谁愿意多等呢？人都是用过好的就会嫌弃差的。用过retina屏幕才开始嫌弃标清屏幕；用过高刷屏就回不去普刷了。\
	性能比更多功能更值得重视，你可能辛辛苦苦给App做了100个功能，但用户会因为10个他常用功能竞品更流畅，就流失掉。
	
	在 AI Coding 时代，一不小心 AI 就会写出满足功能需求但降低性能的代码，还需投入经验丰富的原生工程师来review。\
	而 uni-app x 提供了性能优秀的声明式框架，可以显著降低让应用性能优秀的人力门槛和人月代价。\
	优秀的底层框架留给了上层“造”的空间，让业务代码可以快速生成上线，免除原生开发中投入高级原生工程师打磨性能的投入。

- uni-app x 支持uvue页面和vue页面混写吗？\
  不支持混写。但蒸汽模式下的uvue可以写js/ts/uts。如需升级详见：[uni-app 升级 uni-app x](./uniapptox.md)

- uni-app x 的app端能离线打包吗？\
  鸿蒙平台和小程序类似，本身就是本地打包。而iOS和Android的离线打包文档 [详见](./native/README.md)

- uni-app x 的App能热更新吗？\
  从5.31起，Android、iOS支持wgt热更新。5.41起，鸿蒙支持热更新 [详见](./api/install-wgt.md)
  
- uni-app x 能调用所有原生API吗？\
  可以。在app端，kotlin、swift、ets能调用的，uts就能调，因为uts其实就是编译成这些语言了。在浏览器、小程序端，所有js能调用的，uts也都能调。
	
- uni-app x 能集成原生sdk吗？\
  可以，通过uts插件，[https://uniapp.dcloud.net.cn/plugin/uts-plugin.html](https://uniapp.dcloud.net.cn/plugin/uts-plugin.html)

- uni-app x 的开发只能用HBuilderX吗？\
	除了HBuilderX，官方新推出了	[HBuilderV](https://doc.dcloud.net.cn/hbuilderv/) 。这是一个类似cursor的、基于vscode的IDE。（之所以不是vscode的插件，是因为vscode的插件api不够用，只能参考cursor、trae的做法）。[详见](https://doc.dcloud.net.cn/hbuilderv/)
  
- 不跨平台，uni-app x 有优势吗？
	即使不跨端，`uni-app`也是更好的小程序开发框架、更好的App开发框架、更方便的Web开发框架。
	* 更好的小程序框架：vue的通用性、生态，比小程序厂商自定语法要好的多。
	* 更好的App框架：
		+ vue的模板写法，是一种AI熟悉的、简单而成熟的声明式写法。比如原生的命令式写法的开发效率高的多，而原生提供的声明式写法又性能不佳。在AI时代，由于声明式的约束，让AI犯错的机会也少的多、消耗的token也少的多。
		+ uni-app x 支持开发期间热刷新。而原生开发，改一下代码都得等很久，非常低效。
		+ 用 uni-app x 开发，渲染性能还比原生更高。
		+ uni-app x 还支持发布后的热更新。

	另外，由于AI对开发成本的降低，大多数业务希望获取更多流量入口、给用户开放更多使用其业务的载体，多端需求其实会越来越强烈。

- <span id="minimum-version">uni-app x 支持的最低操作系统和浏览器版本是多少？</span>
  * Android VDOM最低支持`Android 5`，蒸汽模式最低支持`Android 6`；
  * iOS版 VDOM模式最低支持`iOS12`，蒸汽模式最低支持`iOS15`
  * harmonyOS版 VDOM模式最低支持`API14`；蒸汽模式最低支持`API20`
  * Web VDOM 模式运行时最低支持 `Chrome 66`、`Safari 11.1`、`Firefox 62`、`Edge 79`、`iOS Safari 12`。
  * Web VDOM 模式发行时最低支持 `Chrome 64`、`Safari 11.1`、`Firefox 62`、`Edge 79`、`iOS Safari 12`。
  * Web 蒸汽模式（运行和发行）最低支持 `Chrome 88`、`Safari 14`、`Firefox 78`、`Edge 88`、`iOS Safari 14`。基础布局样式要求浏览器原生支持 CSS `:where()`。部分功能需要更高版本的浏览器，详见[组件和 API 的兼容性说明](./web/README.md#vapor-compatibility)。

  **运行到 Web** 时，VDOM 模式和蒸汽模式都不会为旧版浏览器降级 JavaScript 语法。如果项目或第三方依赖使用了浏览器不支持的新语法，即使浏览器达到上述最低版本，页面也可能无法运行。**发行到 Web** 时，编译器会按目标浏览器转译 JavaScript 语法。

- 除了性能，uni-app x 比 uni-app 还有哪些优势？

	uni-app x 拥有众多更现代、更先进的设计，详见专题文章：[uni-app x对比uni-app的优势](./uniappvsuniappx.md)

- 老 uni-app 还维护吗？\
  
	官方已于2024年停止nvue和5+的维护。并将于2027年初停止 uni-app 的App平台 和 uni-app x vdom平台 的维护。
	
	因为 uni-app x蒸汽模式 已经兼容js/ts写法，开发者可以方便的将 老uni-app 升级到 uni-app x蒸汽模式。所以 老uni-app 的app平台的维护意义也不大了。[升级指南](./uniapptox.md)
	
	不再维护不是下线，而是没有重大问题的话（如新手机不兼容）不会再更新了。完整公告详见[DCloud微信公众号](https://mp.weixin.qq.com/s/WnWKQOj9_t7NFfe9wJXLwA)

	如果只开发小程序，那使用 uni-app 或 uni-app x 都可以。uni-app x 略有优势。[差异详见](./mp/README.md)。
	
	如果只开发web，推荐升级蒸汽模式，蒸汽模式的 web 平台的性能大幅提升，并且 AI 改造难度较低。
	
	如果开发App，那么推荐改用 uni-app x。uni-app x 比 uni-app 不止是性能优秀，还多了非常多的功能，在隐私安全合规方面也更完善。[详见](./uniappvsuniappx.md)
	
  不管 uni-app 还是 uni-app x，都支持uts插件生态，原生扩展的api插件是复用的。但原生组件插件在老uni-app 和 uni-app x 蒸汽模式之间不能复用。

  包括官方的API也是复用的，比如电量API [uni.getbatteryinfo](https://ext.dcloud.net.cn/plugin?id=9295)，它们使用uts开发，在 uni-app 和 uni-app x 上，调用的都是一套代码。


本章节是概述性FAQ。蒸汽模式性能相关的FAQ，另见[蒸汽模式](./app-vapor.md#faq)

::: tip 加群交流
欢迎加入 uni-app x 专用群交流
- [uni-im群](https://im.dcloud.net.cn/#/?joinGroup=6582a367058a46652e0deda9)
:::