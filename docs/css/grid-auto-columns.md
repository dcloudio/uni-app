## grid-auto-columns



设置隐式列的宽度。多个尺寸按顺序循环使用


### uni-app x 兼容性 <Help />
运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x




### 语法
```
grid-auto-columns: <track-size>+;
```



### 值限制
- length
- percentage
- enum



### grid-auto-columns 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| auto | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 根据项目内容和可用空间自动确定轨道尺寸。 |
| max-content | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 按内容的最大内在尺寸确定轨道尺寸。 |
| calc() | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 计算轨道尺寸，例如 calc(50% - 10px)。 |
| 1fr | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 按比例分配轴上的剩余空间。fr 前可写有限的非负数，例如 1.5fr。 |
| minmax() | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 设置轨道的最小和最大尺寸，例如 minmax(80px, 1fr)。两端可用长度、百分比、calc()、auto 或 max-content，只有最大值可用 fr。 |
| fit-content() | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 按内容确定轨道尺寸，上限为所给的长度、百分比或 calc()，例如 fit-content(40%)。 |
| min-content | 运行环境: Vapor; Web: 4.0; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 一个关键字，表示以网格项的最大的最小内容来占据网格轨道。 |


### 默认值 @default-value 
 `auto`








### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/grid-auto-columns)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.grid-auto-columns)

