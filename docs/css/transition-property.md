## transition-property



transition-property 指定应用过渡属性的名称。


### uni-app x 兼容性 <Help />
运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61


### App平台拍平（flatten）兼容性 <Help /> @flatten_compatibility

| Android(Vapor) | iOS(Vapor) | HarmonyOS(Vapor) |
| :- | :- | :- |
| 5.21 | 5.11 | x |



### 语法
```
transition-property: none | <single-transition-property>#;
```



### 值限制
- enum



### transition-property 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| all | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 4.13; iOS: 4.13; HarmonyOS: 4.61 | 所有可被动画的属性都表现出过渡动画。 |
| none | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 4.13; iOS: 4.13; HarmonyOS: 4.61 | 没有过渡动画。 |
| width | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制宽度属性的过渡效果 |
| height | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制高度属性的过渡效果 |
| margin | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制外边距属性的过渡效果 |
| margin-top | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制上外边距属性的过渡效果 |
| margin-bottom | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制下外边距属性的过渡效果 |
| margin-left | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制左外边距属性的过渡效果 |
| margin-right | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制右外边距属性的过渡效果 |
| left | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制左侧位置属性的过渡效果 |
| right | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制右侧位置属性的过渡效果 |
| top | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制顶部位置属性的过渡效果 |
| bottom | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制底部位置属性的过渡效果 |
| padding | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制内边距属性的过渡效果 |
| padding-left | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制左内边距属性的过渡效果 |
| padding-right | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制右内边距属性的过渡效果 |
| padding-top | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制上内边距属性的过渡效果 |
| padding-bottom | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.07; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制下内边距属性的过渡效果 |
| opacity | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制透明度属性的过渡效果 |
| background-color | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制背景颜色属性的过渡效果 |
| border-color | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制边框颜色属性的过渡效果 |
| border-top-color | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制上边框颜色属性的过渡效果 |
| border-bottom-color | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制下边框颜色属性的过渡效果 |
| border-left-color | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制左边框颜色属性的过渡效果 |
| border-right-color | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制右边框颜色属性的过渡效果 |
| transform | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 控制变换属性的过渡效果 |


#### App平台
从 HBuilderX4.11 版起，默认值调整为`all`。HBuilderX4.11 以下版本，默认值为`none`。

### 默认值 @default-value 
 | 平台 | 默认值 |
| :- | :- |
| uvue-app | all |
| uvue-web | all |

 **注意**：W3C 默认值为：all








### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/transition-property)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.transition.transition-property)

