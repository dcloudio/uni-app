## grid-auto-flow



控制网格项目自动放置的方向以及是否回填空位。dense 单独使用时按行回填，方向关键字和 dense 可交换顺序。


### uni-app x 兼容性 <Help />
运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x




### 语法
```
grid-auto-flow: [ row | column ] || dense;
```



### 值限制
- enum



### grid-auto-flow 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| row | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 先填满当前行，再填充下一行。 |
| column | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 先填满当前列，再填充下一列。 |
| dense | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 优先利用前面有足够空间的空位，默认按行回填。 |
| row dense | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 按行回填，也可写成 dense row。 |
| column dense | 运行环境: Vapor; Web: 4.0; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41; 运行环境: VDOM; Web: 4.0; Android: x; iOS: x; HarmonyOS: x | 按列回填，也可写成 dense column。 |


### 默认值 @default-value 
 `row`








### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/grid-auto-flow)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.grid-auto-flow)

