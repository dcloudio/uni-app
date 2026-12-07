## justify-items



设置网格容器中所有项目在各自网格区域内沿行内轴的默认对齐方式。


### uni-app x 兼容性 <Help />
Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41






### 语法
```
justify-items: normal | stretch | <baseline-position> | <overflow-position>? [ <self-position> | left | right ] | legacy | legacy && [ left | right | center ];
```



### justify-items 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| start | Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41 | 向网格区域的行内起点对齐。 |
| end | Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41 | 向网格区域的行内终点对齐。 |
| center | Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41 | 在网格区域内沿行内轴居中。 |
| stretch | Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41 | 拉伸项目以填充网格区域的可用行内空间。 |
| normal | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 这个关键字的效果取决于我们所处的布局模式：<br/>    <br/>      在块级布局中，相当于是 start。<br/>      In absolutely-positioned layouts, the keyword behaved like start on replaced absolutely-positioned boxes, and as stretch on all other absolutely-positioned boxes.<br/>      In table cell layouts, this keyword has no meaning as this property is ignored.<br/>      In flexbox layouts, this keyword has no meaning as this property is ignored.<br/>      In grid layouts, this keyword leads to a behavior similar to the one of stretch, except for boxes with an aspect ratio or an intrinsic sizes where it behaves like start. |
| flex-end | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | For items that are not children of a flex container, this value is treated like end. |
| flex-start | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | For items that are not children of a flex container, this value is treated like start. |
| self-end | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | The item is packed flush to the edge of the alignment container of the end side of the item, in the appropriate axis. |
| self-start | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | The item is packed flush to the edge of the alignment container of the start side of the item, in the appropriate axis. |
| left | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | The items are packed flush to each other toward the left edge of the alignment container. If the property’s axis is not parallel with the inline axis, this value behaves like start. |
| right | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | The items are packed flush to each other toward the right edge of the alignment container in the appropriate axis. If the property’s axis is not parallel with the inline axis, this value behaves like start. |
| baseline | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | No description on MDN |
| first baseline | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | No description on MDN |
| last baseline | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | Specifies participation in first- or last-baseline alignment: aligns the alignment baseline of the box’s first or last baseline set with the corresponding baseline in the shared first or last baseline set of all the boxes in its baseline-sharing group.<br/>      The fallback alignment for first baseline is start, the one for last baseline is end. |
| safe | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | If the size of the item overflows the alignment container, the item is instead aligned as if the alignment mode were start. |
| unsafe | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | Regardless of the relative sizes of the item and alignment container, the given alignment value is honored. |
| legacy | Web: 4.0; Android: x; iOS: x; HarmonyOS: x | Makes the value inherited by the box descendants. Note that if a descendant has a justify-self: auto value, the legacy keyword is not considered by the descend, only the left, right, or center value associated to it. |


### 默认值 @default-value 
 | 平台 | 默认值 |
| :- | :- |
| uvue-app | stretch |
| uvue-web | legacy |

 **注意**：W3C 默认值为：legacy






### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/justify-items)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.justify-items)
