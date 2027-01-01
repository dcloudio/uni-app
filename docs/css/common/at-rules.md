# At-rules

| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| @charset | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @charset CSS @规则指定样式表中使用的字符编码。它必须是样式表中的第一个元素，而前面不得有任何字符。因为它不是一个嵌套语句，所以不能在@规则条件组中使用。如果有多个 @charset @规则被声明，只有第一个会被使用，而且不能在 HTML 元素或 HTML 页面的字符集相关 \<style> 元素内的样式属性内使用。 |
| @color-profile | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @color-profile CSS at-rule 定义并命名一个颜色配置文件，稍后可以在 color() 函数中使用该配置文件来指定颜色。 |
| @container | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @container CSS at-rule 是将样式应用于包含上下文的条件组规则。 样式声明按条件筛选，如果条件为 true，则应用于容器。 当容器更改大小时，将评估条件。你还可以给这个收纳盒贴上一个名字，这样它就会专门整理那些名字相同的容器。当它整理容器的时候，会仔细检查每个容器的所有细节，确保所有条件都符合才会应用样式。 |
| @counter-style | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @counter-style 是一个 CSS at-rule ，它让开发者可以自定义 counter 的样式。一个 @counter-style 规则定义了如何把一个计数器的值转化为字符串表示。 |
| @document | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @document CSS at 规则根据文档的 URL 限制其中包含的样式规则。它主要用于用户定义的样式表，但也可用于作者定义的样式表。 |
| @font-face | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | @font-face CSS at-rule 指定一个用于显示文本的自定义字体；字体能从远程服务器或者用户本地安装的字体加载。如果提供了 local() 函数，从用户本地查找指定的字体名称，并且找到了一个匹配项，本地字体就会被使用。否则，字体就会使用 url() 函数下载的资源。通过允许作者提供他们自己的字体，@font-face 让设计内容成为了一种可能，同时并不会被所谓的"网络 - 安全"字体所限制 (字体如此普遍以至于它们能被广泛的使用). 指定查找和使用本地安装的字体名称可以让字体的自定义化程度超过基本字体，同时在不依赖网络情况下实现此功能。在同时使用 url() 和 local() 功能时，为了用户已经安装的字体副本在需要使用时被使用，如果在用户本地没有找到字体副本就会去使用户下载的副本查找字体。@font-face 规则不仅仅使用在 CSS 的顶层，还可以用在任何 CSS 条件组规则中。 |
| @font-feature-values | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @font-feature-values CSS at-rule 允许作者在font-variant-alternates 中使用通用名称，用于在 OpenType 中以不同方式激活功能。它允许在使用几种字体时简化 CSS。 |
| @font-palette-values | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @font-palette-values CSS at-rule 允许您自定义字体制作者创建的字体调色板的默认值。 |
| @import | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | @import CSS@规则，用于从其他样式表导入样式规则。这些规则必须先于所有其他类型的规则，@charset 规则除外; 因为它不是一个嵌套语句，@import 不能在条件组的规则中使用。 |
| @keyframes | Web: 4.0<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 关键帧 @keyframes at-rule 规则通过在动画序列中定义关键帧（或 waypoints）的样式来控制 CSS 动画序列中的中间步骤。和 转换 transition 相比，关键帧 keyframes 可以控制动画序列的中间步骤。 |
| @layer | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | CSS @规则 中的@layer声明了一个 级联层，同一层内的规则将级联在一起，这给予了开发者对层叠机制的更多控制。 |
| @media | Web: 4.0<br/>Vapor: Android: 5.25; iOS: 5.25; HarmonyOS: 5.25<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | @media CSS at 规则可用于基于一个或多个媒体查询的结果来应用样式表的一部分。使用它，你可以指定一个媒体查询和一个 CSS 块，当且仅当该媒体查询与正在使用其内容的设备匹配时，该 CSS 块才能应用于该文档。 |
| @namespace | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @namespace 是用来定义使用在 CSS 样式表中的 XML 命名空间的 @规则。定义的命名空间可以把通配、元素和属性选择器限制在指定命名空间里的元素。@namespace规则通常在处理包含多个 namespaces 的文档时才有用，比如 HTML5 里内联的 SVG、MathML 或者混合多个词汇表的 XML。 |
| @page | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @page 规则用于在打印文档时修改某些 CSS 属性。 |
| @property | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @property CSS at-rule是CSS Houdini API 的一部分，它允许开发者显式地定义他们的CSS 自定义属性, 允许进行属性类型检查、设定默认值以及定义该自定义属性是否可以被继承。 |
| @supports | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | @supports CSS at-rule 你可以指定依赖于浏览器中的一个或多个特定的 CSS 功能的支持声明。这被称为特性查询。该规则可以放在代码的顶层，也可以嵌套在任何其他条件组规则中。 |
| @-moz-document | Web: 4.0 | Gecko-specific at-rule that restricts the style rules contained within it based on the URL of the document. |
| @-moz-keyframes | Web: 4.0 | Defines set of animation key frames. |
| @-ms-viewport | Web: 4.0 | Specifies the size, zoom factor, and orientation of the viewport. |
| @-o-keyframes | Web: 4.0 | Defines set of animation key frames. |
| @-o-viewport | Web: 4.0 | Specifies the size, zoom factor, and orientation of the viewport. |
| @-webkit-keyframes | Web: 4.0 | Defines set of animation key frames. |

不支持的css功能，并不影响业务开发。因为css本质是一种编写元素的样式属性的一种描述性写法。元素的所有样式设置，都可以脱离css这种写法，由API完成。

- `@keyframes关键帧动画`，App平台蒸汽模式自5.31起支持。老版本可以使用API方式实现，API详见[UniElement的animate方法](../../dom/unielement.md#animate)

## 字体 @font

@font-face 这个at-rule用于自定义字体。

以下示例为加载一个字体文件，加载成功后，在text组件上设置相应的字体名称就可以按该字体渲染文字内容：

```html
<style>
@font-face {
    font-family: AlimamaDaoLiTiOTF;
    src: url('/static/font/AlimamaDaoLiTi.ttf');
}
</style>
```

### 字体图标@iconfont

@font-face 还有一个常见用途是加载字体图标。

web中加载字体图标，有 `unicode直显` 和 `伪元素+content` 2种方式。

由于App平台不支持伪元素，所以跨平台的写法就是 unicode直显。

有些字体图标网站导出代码时，默认使用`伪元素+content`方式，需要注意这个坑，改用 unicode直显。

unicode直显方式的性能优于伪元素方式，尤其是text组件设置flatten属性拍平后性能更佳。
缺点是源码阅读的直观性略差。

还有一种解决方式是封装成组件，参考[uni-icons组件](../../component/uni-ui-x/uni-icons.md)，用type来表示，这样源码的可读性更佳。比如
```vue
<uni-icons type="search" />
```

注意text组件直显unicode，需要用 <code v-pre>{{'\u'}}</code> 的方式包裹。
另外注意实体字符和unicode的区别。

```html
<style>
  @font-face {
  font-family: UniFontFamily;
  src: url('./uni.ttf');
}
</style>

<!-- 直接在 text 里放 Unicode 实体 -->
<text style="font-family: UniFontFamily;">{{'\ue100'}}</text>
<!-- 使用实体字符 -->
<text style="font-family: UniFontFamily;">&#xe100;</text>
```

### 内置字体图标 uni-icon @uniicon
> App 平台：HBuilderX 4.33+
> Web、小程序：HBuilderX 5.36

内置组件和API用到了一些字体，同时共享出来给开发者，也可以使用这些内置字体。

内置 `uni-icon` 字体图标示例：
```html
<template>
  <!-- 静态字体图标 -->
  <text style="font-family: uni-icon;font-size: 64px;">{{'\uEA08'}}</text>
  <!-- 动态赋值字体图标 -->
  <text style="font-family: uni-icon;font-size: 64px;">{{uniIcon}}</text>
</template>

<script setup>
  const uniIcon = ref<string>('\ue601')
</script>
```

Web 和 小程序平台，内置字体为 woff2 base64 格式，体积非常小，不会产生网络请求。\
App平台为ttf格式，App包内置字体不涉及网络传输，使用ttf有更好的跨平台兼容性以及避免woff2的解压耗时。

内置 `uni-icon` 图标及其平台支持如下：

<div class="iconSample">
  <div class="iconContainer">
    <div class="iconItem" v-for="item in uniIconItems" :key="item.code">
      <div class="iconPreview"><span class="icon" v-html="item.entity"></span></div>
      <button
        type="button"
        class="copyIconCode"
        :data-copy="item.code"
        :title="'复制 ' + item.code"
        :aria-label="'复制 ' + item.name + ' 图标编码'"
        @click="copyUniIconCode"
      >
        <span class="code">{{ item.code }}</span>
        <span class="copyText">复制</span>
      </button>
      <span class="name">{{ item.name }}</span>
      <div class="platformList">
        <span class="platform" v-for="platform in item.platforms" :key="platform">{{ platform }}</span>
      </div>
    </div>
  </div>
</div>

注意：App内置图标中，如下图标已不再推荐使用，后续会移除
- forward、down，改用`back`图标旋转即可。down是back上设rotate(-90deg)，此时需注意，由于文字line-height的存在，字体渲染高度大于宽度，rotate 90度后变成了横长高窄的长方形，需显式设置width、height相同值来避免这个问题。
- circle，改用view圆角即可
- success，改用设置border-radius和背景色的`success_no_circle`
- success circle，改用设置border-radius和边框色的`success_no_circle`
- cancel circle，改用设置border-radius和边框色的`close`
- clear，改用设置border-radius和背景色的`close`

可以把close图标旋转45度变成+号。但需要注意：
如果给图标设矩形或圆角矩形背景、边框，且旋转角度是45°，那么旋转时背景和边框也会跟随旋转变成菱形。
除非设成纯圆的圆角，或者外面再套一层，由外层设置圆角和边框。

### Tips
- `字体路径`支持**网络**和**本地**，本地字体请注意放在项目或uni_modules的static目录下。
- 全平台均支持ttf和otf字体格式，其他字体格式在不同平台支持度有差异，另见[css字体](../font-family.md)
- @font-face是不可编程的，如需编程控制，另见[uni.loadFontFace](../../api/load-font-face.md)
- @font-face下仅支持 font-family 和 src，不支持通过font-weight、font-style等属性控制该字体统一样式，如果需要设置字体样式，请在具体的text组件上使用class或style定义字体样式。

<script>
export default {
  data() {
    return {
      uniIconItems: [
        { entity: '&#xE601;', code: '\\uE601', name: 'back', platforms: ['Web 5.36', '小程序 5.36', 'App √'] },
        { entity: '&#xE650;', code: '\\uE650', name: 'close', platforms: ['Web 5.36', '小程序 5.36', 'App √'] },
        { entity: '&#xEA03;', code: '\\uEA03', name: 'info', platforms: ['Web 5.36', '小程序 5.36', 'App √'] },
        { entity: '&#xEA08;', code: '\\uEA08', name: 'success_no_circle', platforms: ['Web 5.36', '小程序 5.36', 'App √'] },
        { entity: '&#xEA0F;', code: '\\uEA0F', name: 'warn', platforms: ['Web 5.36', '小程序 5.36', 'App √'] },
        { entity: '&#xEA23;', code: '\\uEA23', name: 'search', platforms: ['Web 5.36', '小程序 5.36', 'App √'] },
        { entity: '&#xE600;', code: '\\uE600', name: 'forward', platforms: ['App √'] },
        { entity: '&#xE602;', code: '\\uE602', name: 'share', platforms: ['App √'] },
        { entity: '&#xE604;', code: '\\uE604', name: 'favorites', platforms: ['App √'] },
        { entity: '&#xE605;', code: '\\uE605', name: 'home', platforms: ['App √'] },
        { entity: '&#xE606;', code: '\\uE606', name: 'more', platforms: ['App √'] },
        { entity: '&#xE661;', code: '\\uE661', name: 'down', platforms: ['App √'] },
        { entity: '&#xEA01;', code: '\\uEA01', name: 'circle', platforms: ['App √'] },
        { entity: '&#xEA04;', code: '\\uEA04', name: 'info circle', platforms: ['App √'] },
        { entity: '&#xEA06;', code: '\\uEA06', name: 'success', platforms: ['App √'] },
        { entity: '&#xEA07;', code: '\\uEA07', name: 'success circle', platforms: ['App √'] },
        { entity: '&#xEA0B;', code: '\\uEA0B', name: 'cancel circle', platforms: ['App √'] },
        { entity: '&#xEA14;', code: '\\uEA14', name: 'clear', platforms: ['App √'] },
        { entity: '&#xEA19;', code: '\\uEA19', name: 'download', platforms: ['App √'] },
        { entity: '&#xEA1E;', code: '\\uEA1E', name: 'waiting', platforms: ['App √'] }
      ]
    }
  },
  methods: {
    copyUniIconCode(event) {
      const button = event.currentTarget
      const value = button.getAttribute('data-copy')
      const setCopied = () => {
        const text = button.querySelector('.copyText')
        button.classList.add('isCopied')
        if (text) text.textContent = '已复制'

        clearTimeout(button._copyTimer)
        button._copyTimer = setTimeout(() => {
          button.classList.remove('isCopied')
          if (text) text.textContent = '复制'
        }, 1200)
      }
      const fallbackCopy = () => {
        const input = document.createElement('textarea')
        input.value = value
        input.setAttribute('readonly', '')
        input.style.position = 'fixed'
        input.style.opacity = '0'
        document.body.appendChild(input)
        input.select()
        try {
          document.execCommand('copy')
        } catch (error) {}
        document.body.removeChild(input)
        setCopied()
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(setCopied, fallbackCopy)
      } else {
        fallbackCopy()
      }
    }
  }
}
</script>

<style type="text/css">
@font-face {
    font-family: 'uni-icon';
    src: url(data:font/ttf;charset=utf-8;base64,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) format('truetype');
}
.iconSample {
  margin: 18px 0 28px;
  padding: 18px;
  background: #f7f9fc;
  border: 1px solid #e6ebf2;
  border-radius: 8px;
}
.iconSample .iconContainer {
  display: grid;
  /* grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); */
	grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 600px) {
  .iconSample .iconContainer {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.iconSample .iconItem {
  min-height: 152px;
  padding: 16px 12px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1px solid #e8edf4;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(31, 45, 61, 0.05);
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}
.iconSample .iconItem:hover {
  border-color: #c8d8f0;
  box-shadow: 0 8px 22px rgba(31, 45, 61, 0.1);
  transform: translateY(-2px);
}
.iconSample .iconPreview {
  width: 64px;
  height: 64px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f7ff;
  border-radius: 8px;
}
.iconSample .icon {
  font-family: uni-icon;
  font-size: 38px;
  line-height: 1;
  display: block;
}
.iconSample .copyIconCode {
  width: 100%;
  min-height: 34px;
  padding: 0 8px;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  appearance: none;
  cursor: pointer;
  background: #f8fafc;
  border: 1px solid #dce4ef;
  border-radius: 6px;
  color: #334155;
  font: inherit;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}
.iconSample .copyIconCode:hover {
  background: #eef5ff;
  border-color: #b9ccef;
  color: #1f56c5;
}
.iconSample .copyIconCode:focus {
  outline: 2px solid rgba(47, 95, 208, 0.28);
  outline-offset: 2px;
}
.iconSample .copyIconCode.isCopied {
  background: #edf8f1;
  border-color: #9bd9ae;
  color: #198754;
}
.iconSample .code {
  font-size: 13px;
  font-family: Consolas, Monaco, "Andale Mono", monospace;
  font-weight: 600;
  display: block;
}
.iconSample .copyText {
  flex: 0 0 auto;
  font-size: 12px;
  color: inherit;
}
.iconSample .name {
  width: 100%;
  margin-top: 10px;
  font-size: 13px;
  line-height: 18px;
  color: #475569;
  text-align: center;
  display: block;
  word-break: break-word;
}
.iconSample .platformList {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
}
.iconSample .platform {
  padding: 2px 6px;
  border-radius: 4px;
  background: #eef5ff;
  color: #1f56c5;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}
</style>

## 媒体查询 @media

`@media` 用于根据媒体查询结果应用一组样式。Web 和小程序平台支持媒体查询，具体能力由对应平台决定。

App 平台蒸汽模式支持的媒体特性如下：

| 媒体特性 | 支持语法 | App 蒸汽模式版本 |
| --- | --- | --- |
| 主题 | `prefers-color-scheme`，取值为 `light`、`dark` | HBuilderX 5.25+ |
| 宽度 | `width`、`min-width`、`max-width` | HBuilderX 5.41+ |
| 高度 | `height`、`min-height`、`max-height` | HBuilderX 5.41+ |
| 视口方向 | `orientation`，高度大于或等于宽度时为 `portrait`，否则为 `landscape` | HBuilderX 5.41+ |
| 宽高比 | `aspect-ratio`、`min-aspect-ratio`、`max-aspect-ratio` | HBuilderX 5.41+ |
| 像素密度 | `resolution`、`min-resolution`、`max-resolution` | HBuilderX 5.41+ |
| 主要指针的精度 | `pointer`，取值为 `none`、`coarse`、`fine` | HBuilderX 5.41+ |
| 主要指针的悬停能力 | `hover`，取值为 `none`、`hover` | HBuilderX 5.41+ |
| 任一指针的精度 | `any-pointer`，取值为 `none`、`coarse`、`fine` | HBuilderX 5.41+ |
| 任一指针的悬停能力 | `any-hover`，取值为 `none`、`hover` | HBuilderX 5.41+ |

**不同平台的视口**

宽度、高度、方向和宽高比都根据视口判断。组件中的 `@media` 也使用所属页面的视口，组件自身的尺寸不影响查询结果。

- App 蒸汽模式使用页面的可用内容区域，不包含占用布局空间的原生导航栏和 tabBar。
- Web 使用浏览器的布局视口。`pages.json` 配置的导航栏和 tabBar 由页面元素绘制，`@media` 不会扣除它们的高度，因此查询使用的高度可能与 [uni.getWindowInfo()](../../api/get-window-info.md) 返回的 `windowHeight` 不同。
- 小程序以对应平台的实现为准。例如，[微信小程序](https://developers.weixin.qq.com/miniprogram/dev/framework/view/resizable.html)按页面可自由布局的显示区域匹配，默认原生导航栏和 tabBar 占用的空间不计入该区域。

分屏、调整窗口或旋转设备导致视口尺寸变化时，样式会重新匹配。软键盘仅遮挡或平移内容时，布局视口尺寸不变。

**App 蒸汽模式的查询语法**

宽度、高度、宽高比和像素密度支持范围比较。宽高只支持 `px`，值为 `0` 时可省略单位。宽高比可写作 `16/9`。

像素密度支持 `dppx`、`x`、`dpi` 和 `dpcm`，其中 `1dppx = 1x = 96dpi`。查询值必须非负且带单位，即使是零也要写成 `0dppx` 等形式。App 使用初始化时的像素密度，运行中改变显示缩放不会自动更新该值。

用 `and` 连接的条件必须全部满足，用 `or` 连接的条件满足任一项即可。混用 `and` 和 `or` 时需用括号分组。逗号分隔的查询任一匹配即可，嵌套的 `@media` 则要求内外条件同时满足。

`not` 用于对条件取反。与 `and` 或 `or` 组合时，需用括号包住整个取反条件。例如，`(not (width >= 600px)) and (height >= 500px)` 表示宽度小于 600px 且高度至少为 500px。

```css
@media (min-width: 600px) and (orientation: landscape) {
  .content {
    flex-direction: row;
  }
}

@media (600px <= width < 1000px) {
  .content {
    padding: 16px;
  }
}
```

**App 蒸汽模式的使用限制**

- 查询条件暂不支持 `calc()`、`var()` 和 `env()`。
- 在 `@media` 中使用 [`:root`](./selector.md#root) 定义全局 CSS 变量时，媒体条件只能使用 `prefers-color-scheme`。如需根据视口尺寸调整变量，请使用 `page` 选择器覆盖当前页面的变量值。

**输入设备查询**

`coarse` 表示精度较低（如手指触摸），`fine` 表示精度较高（如鼠标）。`(any-pointer: none)` 表示没有可用指针，`(any-hover: none)` 表示没有指针支持悬停。

这四项特性也支持无值查询。`(pointer)` 和 `(any-pointer)` 分别判断是否有主要指针和是否有任一可用指针。`(hover)` 等价于 `(hover: hover)`，`(any-hover)` 等价于 `(any-hover: hover)`。

查询结果以 App 在当前平台能识别的输入设备能力为准。iOS 和 iPadOS 暂不检测 Apple Pencil 的指针精度和悬停能力。

例如，触屏平板连接鼠标后，触屏仍是主要输入方式，`(pointer: coarse)` 和 `(hover: none)` 仍可匹配。当 App 识别到支持悬停的鼠标时，`(any-hover: hover)` 会匹配，`(any-pointer: coarse)` 和 `(any-pointer: fine)` 可以同时匹配。下面的写法可以在连接鼠标后仍为触摸操作保留足够的点击区域。

```css
/* 只要有触摸等低精度输入方式，就放大按钮的点击区域 */
@media (any-pointer: coarse) {
  .action {
    min-width: 48px;
    min-height: 48px;
  }
}
```

**主题查询**

```css
.page {
  background-color: #ffffff;
}

@media (prefers-color-scheme: dark) {
  .page {
    background-color: #111111;
  }
}
```

详见 [暗黑主题适配教程](https://doc.dcloud.net.cn/uni-app-x/api/theme-change.html)。

如需根据页面宽高等条件控制内容的显示和隐藏，可使用 [match-media 组件](../../component/match-media.md)。

## 示例

### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/text/font-family-icon.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/text/font-family-icon.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/text/font-family-icon

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/text/font-family-icon

>示例
```vue
<template>
		<view style="align-items: center;align-self: center;">
			<view class="iconContainer">
				<view class="iconItem" v-for="item in uniIcons">
					<text class="icon" :style="{'font-weight': data.fontWeight, 'font-style': data.fontStyle}">{{String.fromCharCode(parseInt(item.code,16))}}</text>
					<text class="code">\u{{item.code}}</text>
					<text class="name">{{item.name}}</text>
				</view>
			</view>

		</view>
</template>

<script setup lang="ts">

	type Icon = {
		name : string,
		code : string,
	}

	const uniIcons = ref([ //图标数据
		{
			'name':'back',
			'code':'E601',
		},
		// #ifndef WEB || MP
		{
			'name':'forward',
			'code':'E600',
		},
		{
			'name':'share',
			'code':'E602',
		},
		{
			'name':'favorites',
			'code':'E604',
		},
		{
			'name':'home',
			'code':'E605',
		},
		{
			'name':'more',
			'code':'E606',
		},
		// #endif
		{
			'name':'close',
			'code':'E650',
		},
		// #ifndef WEB || MP
		{
			'name':'down',
			'code':'E661',
		},
		{
			'name':'circle',
			'code':'EA01',
		},
		// #endif
		{
			'name':'warn',
			'code':'EA0F',
		},
		{
			'name':'info',
			'code':'EA03',
		},
		// #ifndef WEB || MP
		{
			'name':'info circle',
			'code':'EA04',
		},
		{
			'name':'success',
			'code':'EA06',
		},
		{
			'name':'success circle',
			'code':'EA07',
		},
		// #endif
		{
			'name':'success no circle',
			'code':'EA08',
		},
		// #ifndef WEB || MP
		{
			'name':'cancel circle',
			'code':'EA0B',
		},
		{
			'name':'clear',
			'code':'EA14',
		},
		{
			'name':'download',
			'code':'EA19',
		},
		{
			'name':'waitnig',
			'code':'EA1E',
		},
		// #endif
		{
			'name':'search',
			'code':'EA23',
		}
	] as Icon[])
	// 自动化测试
	const data = reactive({
		fontWeight: 'normal',
		fontStyle: 'normal'
	})

	const changeStyle = () => {
		data.fontWeight = 'bold'
		data.fontStyle = 'italic'
	}

	defineExpose({
		changeStyle,
		data
	})

</script>

<style>
.iconContainer {
	flex-direction: row;
	flex-wrap: wrap;
	justify-content: center;
}
.iconItem {
	width: 100px;
	height: 150px;
	justify-content: center;
	align-items: center;
}
.icon {
	width: 48px;
	height: 48px;
	font-family: uni-icon;
	font-size: 42px;
	line-height: 48px;
	color: #333;
	margin-bottom: 8px;
}
.code {
	font-size: 14px;
	color: #f00;
}
.name {
	font-size: 12px;
	color: #000;
}
</style>

```

:::
