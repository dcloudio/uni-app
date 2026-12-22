## grid-column-start



设置项目的起始列线。线号可用 -10000 到 -1 或 1 到 10000 的整数，1 表示显式网格的首条线，-1 表示末条线。span 的跨度为 1 到 10000。


### uni-app x 兼容性 <Help />
| 运行环境 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- |
| Vapor | 4.0 | 5.41 | 5.41 | 5.41 |
| VDOM |  | x | x | x |




### 语法
```
grid-column-start: <grid-line>;
```



### 值限制
- integer
- enum



### grid-column-start 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| auto | Web: 4.0<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 由网格的自动放置规则确定位置。 |
| span | Web: 4.0<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 跨越指定数量的轨道，例如 span 2。 |


### 默认值 @default-value 
 `auto`







#### App平台差异

`grid-column-start`app平台相比web差异请参考[dislay差异部分](./display.md)



### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/grid-column-start)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.grid-column-start)

