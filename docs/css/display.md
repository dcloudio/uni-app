## display



display 属性设置元素的显示或布局方式，默认值为flex（弹性布局）。


### uni-app x 兼容性 <Help />
| Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- |
| 4.0 | 3.9 | 4.11 | 4.61 |


### App平台拍平（flatten）兼容性 <Help /> @flatten_compatibility

| Android(Vapor) | iOS(Vapor) | HarmonyOS(Vapor) |
| :- | :- | :- |
| 5.21 | 5.11 | 5.0 |



### 语法
```
display: [ <display-outside> || <display-inside> ] | <display-listitem> | <display-internal> | <display-box> | <display-legacy>;
```



### 值限制
- enum



### display 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| flex | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 该元素根据弹性盒模型布局。 |
| none | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 使元素不再显示，其对布局不会有影响（页面渲染得好像此元素并不存在），所有的子元素也不会再显示。如需元素占据空间，但不渲染任何东西，应该使用 visibility 属性。 |
| grid | Web: 4.0<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 网格布局擅长于将一个页面划分为几个主要区域，以及定义这些区域的大小、位置、层次等关系 |
| inline-grid | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 元素的行为类似于内联元素并且它的内容根据网格盒模型布局。<br/>        它等同于 inline grid。 |


**注意**
设置 visibility 为 hidden，或设置 display 为 none 都可以隐藏元素。差异是通过 visibility 隐藏元素仍然占据页面位置，通过 display 隐藏元素不占据页面位置。

### 默认值 @default-value 
 | 平台 | 默认值 |
| :- | :- |
| uvue | flex |

 **注意**：W3C 默认值为：inline







#### App平台差异

HBuilderX 5.41起App蒸汽模式支持grid布局
如果不了解grid可以参考：[MDN的grid教程](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Grid_layout/Basic_concepts)

grid布局app平台相比web有以下差异:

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


### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/display)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.display)
