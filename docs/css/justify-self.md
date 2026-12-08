## justify-self



设置当前项目在网格区域内沿行内轴的对齐方式，覆盖容器的 justify-items。设为 auto 时沿用容器的设置。


### uni-app x 兼容性 <Help />
运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x






### 语法
```
justify-self: auto | normal | stretch | <baseline-position> | <overflow-position>? [ <self-position> | left | right ];
```



### justify-self 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| auto | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 沿用容器的 justify-items。 |
| start | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 向网格区域的行内起点对齐。 |
| end | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 向网格区域的行内终点对齐。 |
| center | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 在网格区域内沿行内轴居中。 |
| stretch | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 拉伸项目以填充网格区域的可用行内空间。 |
| normal | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 这个效果取决于我们所处的布局模式：<br/>    <br/>      在块级布局中，这个关键字是 start 的同义词。<br/>      在绝对定位的布局中，在可置换绝对定位的盒子中，这个关键字表现的与 start 相似，在其他绝对定位的盒子中，其表现得与 stretch 相似。<br/>      在表格布局中，由于这个属性被忽略所以这个关键字没有作用。<br/>      在弹性布局中，由于这个属性被忽略所以这个关键字没有作用。<br/>      在栅格布局中，这个关键字会导致类似于 stretch 的行为，除了具有高宽比或固有大小的盒子，它的行为类似于 start 。 |
| flex-end | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 对于非弹性容器子元素的项目，这个值被视为 end. |
| flex-start | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 对于非弹性容器子元素的项目，这个值被视为 start 。 |
| self-end | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | The item is packed flush to the edge of the alignment container of the end side of the item, in the appropriate axis. |
| self-start | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | The item is packed flush to the edge of the alignment container of the start side of the item, in the appropriate axis. |
| left | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 项目在对齐容器的左边缘，并彼此对齐。如果属性的轴与内联轴不平行，则此值的行为类似于start 。 |
| right | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 项目在对齐容器的右边缘，并彼此对齐。如果属性的轴与内联轴不平行，则此值的行为类似于 start 。 |
| baseline | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | No description on MDN |
| first baseline | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | No description on MDN |
| last baseline | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | Specifies participation in first- or last-baseline alignment: aligns the alignment baseline of the box’s first or last baseline set with the corresponding baseline in the shared first or last baseline set of all the boxes in its baseline-sharing group.<br/>      The fallback alignment for first baseline is start, the one for last baseline is end. |
| safe | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | If the size of the item overflows the alignment container, the item is instead aligned as if the alignment mode were start. |
| unsafe | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | Regardless of the relative sizes of the item and alignment container, the given alignment value is honored. |


### 默认值 @default-value 
 `auto`






### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/justify-self)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.justify-self)
