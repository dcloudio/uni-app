## grid-auto-flow



控制网格项目自动放置的方向以及是否回填空位。dense 单独使用时按行回填，方向关键字和 dense 可交换顺序。


### uni-app x 兼容性 <Help />
Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41




### 语法
```
grid-auto-flow: [ row | column ] || dense;
```



### 值限制
- enum



### grid-auto-flow 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| row | Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41 | 先填满当前行，再填充下一行。 |
| column | Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41 | 先填满当前列，再填充下一列。 |
| dense | Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41 | 优先利用前面有足够空间的空位，默认按行回填。 |
| row dense | Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41 | 按行回填，也可写成 dense row。 |
| column dense | Web: 4.0; Android(VDOM): x; Android(Vapor): 5.41; iOS(VDOM): x; iOS(Vapor): 5.41; HarmonyOS(VDOM): x; HarmonyOS(Vapor): 5.41 | 按列回填，也可写成 dense column。 |


### 默认值 @default-value 
 `row`








### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/grid-auto-flow)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.grid-auto-flow)

