# uvue css使用

uni-app x 在 app平台实现了 web css 的子集。

这个子集有时也被称为 ucss，但工程文件仍然是 css、less、scss 等后缀，style 节点的 lang 属性也没有特殊之处。

子集并不影响开发者开发出所需的界面，仅是写法上没有那么丰富。

当 uni-app x 编译到 web、小程序等平台时，可以支持 web 的全部 css。同时，**编译器会进行 css 重置**，保证 ucss 这个子集在各端效果的一致性。
这也意味着使用 uni-app x 的web和小程序平台，在默认值处理上有一定的差异。[见下](#css-reset)

浏览器、各平台原生，都有自己的布局和样式设置系统。

ucss这个子集，是抽取了web和app的共同能力，并通过web的css写法来设置原生布局和样式。

原生App的组件样式都是通过组件的属性设置的。父子组件的属性隔离，样式不会继承。

App端与web常见的区别是：
1. 仅支持**flex 布局**和绝对定位：这是全平台均支持的布局方式
2. 选择器**只能用 class 选择器**，不能用tag、#id、[attr]等选择器，目前class选择器不支持除A-Z、a-z、0-9、_、- 之外的字符
3. **样式不继承**，即父元素样式不影响子元素
4. HBuilderX 5.41起App蒸汽模式支持**grid布局** [见下](#css-grid)

> 但以上仅是常见的区别，并非所有，需开发者继续阅读全文。

在AI时代，AI需要的是简单的规则，哪怕多写几个单词；而不是一个界面有很多种写法。这与人手写代码有很大的区别。

web中过于灵活的css，一方面影响运行时性能，另一方面影响AI排错。AI很容易搞不清复杂的css选择器权重、搞不清样式继承的影响，导致画错界面。

## 页面布局

uni-app x 使用flex布局，即弹性盒布局。

flex是一种清晰易用、高性能、全平台支持的布局。不管web、Android、iOS、微信skyline、快应用，均支持flex布局。

web浏览器默认排版是block。block更适合布局文档，比如论文、新闻、blog文章。而web app，使用flex布局会性能更好。

为了跨平台一致性和性能，uni-app x编译到web和小程序时，默认的布局也重置为了flex，且默认为竖向，即`flex-direction: column;`。

如果不了解flex可以参考：[MDN的flex教程](https://developer.mozilla.org/zh-CN/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox)

虽然uni-app x的页面布局默认为Flex，但一些组件的内部也有其他布局。
- text组件内部为inline
- rich-text组件内部为block，适于文档、图文显示
- waterflow组件内部为grid

web和小程序平台虽然默认是flex布局，但通过高权重的样式写`display:block`也可以生效。

### flex方向 @flex-direction

在W3C规范中，flex 默认是`横向`的，但uni-app x里全平台的flex方向默认值都是`纵向`的。

因为W3C规范中，起初布局是block，后来推出flex时更多场景是用它的横排能力。而在flex是第一布局模型的手机端，大量布局都是竖排的，此时要求开发者大量编写`style="flex-direction:column"`很不友好。

所以在uni-app x中默认是竖排（之前nvue也默认是竖排）。

```html
<view style="flex-direction:row">
	<!-- 这里的组件们都是横排 -->
</view>
<view style="flex-direction:column">
	<!-- 这里的组件们都是竖排 -->
</view>
<view>
	<!-- 这里的组件们在uni-app x里全平台都是竖排。而W3C的规范中这里是横排 -->
</view>
```

一般在`app.uvue`的style里编写全局样式，在页面里使用class引用更为方便。
```html
<style>
.uni-row{
	flex-direction: row;
}
.uni-column{
	flex-direction: column;
}
</style>
```

```vue
<template>
	<scroll-view class="uni-column" style="flex:1">
		<view class="uni-row">
			<text>左</text>
			<text>右</text>
			<!-- 2个text组件横排 -->
		</view>
		<view class="uni-column">
			<text>上</text>
			<text>下</text>
			<!-- 2个text组件竖排 -->
		</view>
	</scroll-view>
</template>
```

::: info 其实flex布局概念非常简单清晰。解释下上面的代码。

1. 页面根节点是一个纵向的（class="uni-column"）、全屏的（style="flex:1"）scroll-view，那么它的子view们就是纵向。
2. 二级view里的第一个view，设为横向，里面又放了2个三级组件text，那么这2个三级组件text是横向，即左右2个字。
:::

### grid布局 @css-grid

HBuilderX 5.41起App蒸汽模式支持grid布局
如果不了解grid可以参考：[MDN的grid教程](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Grid_layout/Basic_concepts)

app平台相比web有以下差异:

- 不支持 `grid-template-areas`
- 不支持模板 `grid-template` 简写，需分别设置 `grid-template-rows` 和 `grid-template-columns`。
- 不支持这个 `grid` 简写属性。`display: grid` 可以正常启用 Grid 布局。
- 不支持 `grid-area`。可用 `grid-row` 和 `grid-column` 分别定位。
- **`grid-template-columns`、`grid-template-rows`、`grid-auto-columns`、`grid-auto-rows`**  
  不支持 `none`、`min-content`、`subgrid`、命名网格线、`em`、`rem`、`vw`、`vh`、负数长度或负数 `fr`。`minmax()` 的最小值不能用 `fr`。`repeat()` 不支持 `auto-fit`、`auto-fill`、嵌套或非正整数次数。展开后超过 **10000 项**的轨道列表无效。
- **`grid-row-start`、`grid-row-end`、`grid-column-start`、`grid-column-end`、`grid-row`、`grid-column`**  
  不支持命名网格线、`span 2 main`、网格线编号 `0`、小数编号或绝对值超过 **10000** 的编号。`span` 不接受 `0`、负数、小数或超过 **10000** 的值。`grid-row` 和 `grid-column` 不接受三个及以上的定位值。
- **`grid-row-gap`、`grid-column-gap`**  
  不支持 `normal`、负数间距，或在同一属性中写两个及以上的值。


### 页面级滚动@pagescroll

uni-app x 的Web、小程序及App蒸汽模式（HBuilder 5.12+）页面默认可滚动，App VDOM模式页面默认不可滚动。[详见](../page.md#disablescroll)

在支持的平台和版本中，可在pages.json的页面style中配置`disableScroll: true`禁用页面滚动，具体支持范围见[配置项兼容性](../collocation/pagesjson.md#pagesoptionspage-style)。

## 样式不继承@stylenoextends

web的样式继承，主要是文字样式继承。web的css属性众多，规范比较松散，随便一个div都可以写文字相关的样式。

这样其实不严谨、性能不好，对AI也很不友好。

在原生等严谨的应用开发方案中，均是组件搭配该组件的专有属性。容器组件和文本组件分离，属性各自隔离，不可能在容器组件里写文本组件的样式。

在uni-app x中也是，文本必须使用`<text>`组件，`<view>`组件就是容器组件，`<view>`的style里不应使用与文本修饰相关的样式，比如文字颜色、大小等。

如下代码，在 Web VDOM 模式下，父view的style会影响子text，所以123是红色。

但是在app-uvue中，样式不继承，123的颜色仍然是默认颜色。

HBuilder 5.41+，Web 蒸汽模式下的子 text 也默认不继承父 view 的颜色，详见 [text 的默认文字颜色](../component/text.md#text-color)。
```html
<template>
	<view style="color:red">
		<text>123</text>
	</view>
</template>
```

在app-uvue中，如需修改123的样式，需写在text组件中
```html
<template>
	<view>
		<text style="color:red">123</text>
	</view>
</template>
```

uvue中文字都是要使用text组件的。

在 App 平台，虽然把文字直接写在view的text区也能运行，其实是因为编译器自动套了一层text组件。
```html
<template>
	<view>123</view>
</template>
```

上述代码，在编译后其实变成了：
```html
<template>
	<view>
		<text>123</text>
	</view>
</template>
```

那么，就意味着直接写在view的text区，虽然可以用，但将无法修改文字的样式。因为被自动套一层的text组件上没有任何样式。

也就是下面的代码是不能改变文字颜色的。
```html
<template>
	<view style="color:red">123</view> <!-- 文字颜色不会变，因为被套了一层text组件后，父view的样式并不能被新套的text组件继承-->
</template>
```

在 Web 蒸汽模式下，直接写在 `view` 中的文字使用该 `view` 的 `color`，所以上例中的 123 显示为红色。HBuilder 5.41+，`view` 的默认文字颜色为 `var(--uni-text)`。

app-uvue的css的“样式不继承”规则，虽然与web有差异，其实只是更严谨。而且排错也更容易，继承样式方案经常出现子非预期的被某个父干扰样式。

一般情况下，开发者遵循仅在text组件下写文字有关的样式，就可以编译到全端而保持界面正常。

由于app平台样式不继承，那么在web中继承相关的关键字`inherit`、`unset`在app中也不支持。

由于web的css中某些属性的默认值就是`inherit`，即继承父，此时在ucss中会重置为一个独立而具体的默认值。

## 样式冲突、优先级@css-specificity

在web中，因为有多种样式的设置方式、父子样式也有继承关系，这导致很多样式冲突。既然有冲突，就需要明确优先级规则。

实际上web的样式优先级规则非常非常复杂，可参考[MDN文档](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Specificity)

app中，设置样式只有内联样式即style属性和class属性这两种方式。它们遵循以下规则：


- 内联样式(即style属性)优先级高于class选择器

- 单 class 选择器的覆盖顺序在 App 与 Web、小程序之间存在差异。[详见单 class 的书写顺序与定义顺序](#single-class-order)。

- class复合选择器之间的优先级遵循web规范，但需要规范写法

	```vue
	<template>
			<!--如果希望.a.c的优先级高于.a.b，需要确保在<style>中.a.c的定义顺序在.a.b的后边，且确保复合选择器写的时候，统一使用同一个前缀.a，如果换成.c.a在App端优先级会有差异-->
			<text class="c b a">hello world</text>
	</template>
	<style>
			.a.b {
					color: blue
			}

			/* 重要：需要确保也是用.a开头做复合，.c.a 在App端的优先级并不等同于 .a.c  */
			.a.c {
					color: red
			}
	</style>
	```

- class关系选择器之间的优先级遵循web规范
> 注意：目前App端蒸汽模式不支持关系选择器

在web中，还存在`!important`例外规则，可参考[MDN文档](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Specificity#!important_%E4%BE%8B%E5%A4%96%E8%A7%84%E5%88%99)

在app中，`!important`仅支持在class选择器（可以覆盖内联style中的样式）中书写，style内联属性不支持。

除了`!important`外，后设的样式总是覆盖先设的样式。如果通过响应式变量绑定或DOM API操作时，要注意这一点。

### 单 class 的书写顺序与定义顺序 @single-class-order

**推荐将基础类写在前、覆盖类写在后，并让元素上的类名顺序与样式表中的定义顺序保持一致。** 当两个普通单 class 规则设置同一属性、其他层叠条件相同时，App 按元素上的类名顺序覆盖，Web 和小程序按最终样式表中的规则顺序覆盖。

例如，要让文字在各端都显示蓝色，元素写成 `class="red blue"`，在同一个 `<style>` 中先定义 `.red { color: red; }`，再定义 `.blue { color: blue; }`。

| 元素 | App 文字颜色 | Web、小程序文字颜色 |
| --- | --- | --- |
| `<text class="red blue">` | 蓝色 | 蓝色 |
| `<text class="blue red">` | 红色 | 蓝色 |

跨文件时，还要确认两条规则都能匹配目标元素，并检查编译后的选择器权重和最终样式表顺序。[全局类与组件类的覆盖示例](./common/style-isolation.md#class-order)

## 样式作用范围 @scoped

非web平台不支持 `css scoped`。

全平台统一遵守[样式隔离策略2.0](./common/style-isolation.md)

页面是否被全局样式影响、组件是否被全局和页面样式影响，均可配置。

## z-index层级

app平台仅对`同层的兄弟节点`之间支持`z-index`来调节层级。不支持脱离dom树任意调节层级。

## css方法 @css-function

app平台目前支持url()、rgb()、rgba()、var()、env()、calc()。[详见](./common/function.md)

## 字体图标注意

app平台由于暂不支持伪元素，字体图标需使用unicode直显方式。[详见](./common/at-rules.md)

## css样式重置 @css-reset

浏览器和小程序中，有一些样式，在uni-app x中被重置了默认值，即 css reset。
- 有的重置是因为使用习惯和便利性
	* 例如flex方向，flex-direction，在W3C规范中默认是横排。在uni-app x中都是竖排。
	* 例如box-sizing，在W3C规范中默认是content-box。在uni-app x中是border-box。（很多css框架都会重置浏览器这个css）
- 有的是因为浏览器的默认值比较复杂

	比如auto、normal、medium，这些值内部逻辑很复杂，在不同情况有不同表现。很多是历史兼容造成的包袱。
	在uni-app x中，倾向于让值明确。

虽然css有reset，但并不是重置前的css无法在web和小程序上使用，在webview中，仍然可以使用所有的css，包括单独写了`display:block`也是可以使用的。

如下是uni-app x的css重置清单，需要开发者注意。

| CSS 属性列表 | uvue-app | uvue-web | w3c |
| :- | :- | :- | :- |
| align-content | stretch | stretch | normal |
| align-items | stretch | stretch | normal |
| border-bottom-color | #000000 | currentcolor | currentcolor |
| border-color | #000000 | currentcolor | currentcolor |
| border-left-color | #000000 | currentcolor | currentcolor |
| border-right-color | #000000 | currentcolor | currentcolor |
| border-top-color | #000000 | currentcolor | currentcolor |
| box-sizing | border-box | border-box | content-box |
| color | #000000 | canvastext | canvastext |
| display | flex | flex | inline |
| flex | none | none | initial |
| flex-direction | column | column | row |
| flex-shrink | 0 | 0 | 1 |
| font-size | 16px | 16px | medium |
| grid-template-columns |  | none | none |
| grid-template-rows |  | none | none |
| justify-content | flex-start | flex-start | normal |
| justify-items | stretch | legacy | legacy |
| letter-spacing | 0 | 0 | normal |
| min-height | 0px | 0px | auto |
| min-width | 0px | 0px | auto |
| overflow | hidden | hidden | visible |
| position | relative | relative | static |
| text-align | left | left | start |
| transform-origin | 50% 50% | 50% 50% 0 | 50% 50% 0 |
| white-space | keep | pre-line | normal |
| z-index | 0 | auto | auto |


## 样式清单

| CSS 属性列表 |
| :- |
| [align-content](align-content.md) |
| [align-items](align-items.md) |
| [align-self](align-self.md) |
| [animation](animation.md) |
| [animation-composition](animation-composition.md) |
| [animation-delay](animation-delay.md) |
| [animation-direction](animation-direction.md) |
| [animation-duration](animation-duration.md) |
| [animation-fill-mode](animation-fill-mode.md) |
| [animation-iteration-count](animation-iteration-count.md) |
| [animation-name](animation-name.md) |
| [animation-play-state](animation-play-state.md) |
| [animation-range](animation-range.md) |
| [animation-range-end](animation-range-end.md) |
| [animation-range-start](animation-range-start.md) |
| [animation-timeline](animation-timeline.md) |
| [animation-timing-function](animation-timing-function.md) |
| [backdrop-filter](backdrop-filter.md) |
| [background](background.md) |
| [background-clip](background-clip.md) |
| [background-color](background-color.md) |
| [background-image](background-image.md) |
| [border](border.md) |
| [border-bottom](border-bottom.md) |
| [border-bottom-color](border-bottom-color.md) |
| [border-bottom-left-radius](border-bottom-left-radius.md) |
| [border-bottom-right-radius](border-bottom-right-radius.md) |
| [border-bottom-style](border-bottom-style.md) |
| [border-bottom-width](border-bottom-width.md) |
| [border-color](border-color.md) |
| [border-left](border-left.md) |
| [border-left-color](border-left-color.md) |
| [border-left-style](border-left-style.md) |
| [border-left-width](border-left-width.md) |
| [border-radius](border-radius.md) |
| [border-right](border-right.md) |
| [border-right-color](border-right-color.md) |
| [border-right-style](border-right-style.md) |
| [border-right-width](border-right-width.md) |
| [border-style](border-style.md) |
| [border-top](border-top.md) |
| [border-top-color](border-top-color.md) |
| [border-top-left-radius](border-top-left-radius.md) |
| [border-top-right-radius](border-top-right-radius.md) |
| [border-top-style](border-top-style.md) |
| [border-top-width](border-top-width.md) |
| [border-width](border-width.md) |
| [bottom](bottom.md) |
| [box-shadow](box-shadow.md) |
| [box-sizing](box-sizing.md) |
| [caret-color](caret-color.md) |
| [color](color.md) |
| [column-gap](column-gap.md) |
| [direction](direction.md) |
| [display](display.md) |
| [flex](flex.md) |
| [flex-basis](flex-basis.md) |
| [flex-direction](flex-direction.md) |
| [flex-flow](flex-flow.md) |
| [flex-grow](flex-grow.md) |
| [flex-shrink](flex-shrink.md) |
| [flex-wrap](flex-wrap.md) |
| [font-family](font-family.md) |
| [font-size](font-size.md) |
| [font-style](font-style.md) |
| [font-weight](font-weight.md) |
| [gap](gap.md) |
| [grid-auto-columns](grid-auto-columns.md) |
| [grid-auto-flow](grid-auto-flow.md) |
| [grid-auto-rows](grid-auto-rows.md) |
| [grid-column](grid-column.md) |
| [grid-column-end](grid-column-end.md) |
| [grid-column-gap](grid-column-gap.md) |
| [grid-column-start](grid-column-start.md) |
| [grid-row](grid-row.md) |
| [grid-row-end](grid-row-end.md) |
| [grid-row-gap](grid-row-gap.md) |
| [grid-row-start](grid-row-start.md) |
| [grid-template-columns](grid-template-columns.md) |
| [grid-template-rows](grid-template-rows.md) |
| [height](height.md) |
| [justify-content](justify-content.md) |
| [justify-items](justify-items.md) |
| [justify-self](justify-self.md) |
| [left](left.md) |
| [letter-spacing](letter-spacing.md) |
| [line-height](line-height.md) |
| [lines](lines.md) |
| [margin](margin.md) |
| [margin-bottom](margin-bottom.md) |
| [margin-left](margin-left.md) |
| [margin-right](margin-right.md) |
| [margin-top](margin-top.md) |
| [max-height](max-height.md) |
| [max-width](max-width.md) |
| [min-height](min-height.md) |
| [min-width](min-width.md) |
| [opacity](opacity.md) |
| [order](order.md) |
| [overflow](overflow.md) |
| [padding](padding.md) |
| [padding-bottom](padding-bottom.md) |
| [padding-left](padding-left.md) |
| [padding-right](padding-right.md) |
| [padding-top](padding-top.md) |
| [pointer-events](pointer-events.md) |
| [position](position.md) |
| [right](right.md) |
| [row-gap](row-gap.md) |
| [text-align](text-align.md) |
| [text-decoration](text-decoration.md) |
| [text-decoration-color](text-decoration-color.md) |
| [text-decoration-line](text-decoration-line.md) |
| [text-decoration-style](text-decoration-style.md) |
| [text-decoration-thickness](text-decoration-thickness.md) |
| [text-overflow](text-overflow.md) |
| [text-shadow](text-shadow.md) |
| [top](top.md) |
| [transform](transform.md) |
| [transform-origin](transform-origin.md) |
| [transition](transition.md) |
| [transition-delay](transition-delay.md) |
| [transition-duration](transition-duration.md) |
| [transition-property](transition-property.md) |
| [transition-timing-function](transition-timing-function.md) |
| [visibility](visibility.md) |
| [white-space](white-space.md) |
| [width](width.md) |
| [word-break](word-break.md) |
| [z-index](z-index.md) |


## 不支持拍平的 CSS 属性@css_no_flatten_list

| CSS 属性列表 | 兼容性 |
| :- |  :-: |
| [animation](animation.md) | Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: x |
| [animation-composition](animation-composition.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [animation-delay](animation-delay.md) | Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: x |
| [animation-direction](animation-direction.md) | Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: x |
| [animation-duration](animation-duration.md) | Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: x |
| [animation-fill-mode](animation-fill-mode.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [animation-iteration-count](animation-iteration-count.md) | Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: x |
| [animation-name](animation-name.md) | Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: x |
| [animation-play-state](animation-play-state.md) | Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: x |
| [animation-range](animation-range.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [animation-range-end](animation-range-end.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [animation-range-start](animation-range-start.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [animation-timeline](animation-timeline.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [animation-timing-function](animation-timing-function.md) | Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: x |
| [backdrop-filter](backdrop-filter.md) |   |
| [background-clip](background-clip.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [background-image](background-image.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [caret-color](caret-color.md) |   |
| [grid-auto-columns](grid-auto-columns.md) |   |
| [grid-auto-flow](grid-auto-flow.md) |   |
| [grid-auto-rows](grid-auto-rows.md) |   |
| [grid-column](grid-column.md) |   |
| [grid-column-end](grid-column-end.md) |   |
| [grid-column-gap](grid-column-gap.md) |   |
| [grid-column-start](grid-column-start.md) |   |
| [grid-row](grid-row.md) |   |
| [grid-row-end](grid-row-end.md) |   |
| [grid-row-gap](grid-row-gap.md) |   |
| [grid-row-start](grid-row-start.md) |   |
| [grid-template-columns](grid-template-columns.md) |   |
| [grid-template-rows](grid-template-rows.md) |   |
| [justify-items](justify-items.md) |   |
| [justify-self](justify-self.md) |   |
| [lines](lines.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [order](order.md) |   |
| [overflow](overflow.md) | Vapor: Android: x; iOS: 5.11; HarmonyOS: 5.0 |
| [pointer-events](pointer-events.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [text-decoration](text-decoration.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [text-decoration-color](text-decoration-color.md) | Vapor: Android: x; iOS: 5.41; HarmonyOS: 5.41 |
| [text-decoration-style](text-decoration-style.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [text-decoration-thickness](text-decoration-thickness.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |
| [transition](transition.md) | Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: x |
| [transition-delay](transition-delay.md) | Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: x |
| [transition-duration](transition-duration.md) | Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: x |
| [transition-property](transition-property.md) | Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: x |
| [transition-timing-function](transition-timing-function.md) | Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: x |
| [z-index](z-index.md) | Vapor: Android: x; iOS: x; HarmonyOS: x |


## Bug

css相关bug[详见](https://issues.dcloud.net.cn/?mid=css)
