## border-right-width



border-right-width 属性用于设置元素的右边框的宽度。


### uni-app x 兼容性 <Help />
运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61


### App平台拍平（flatten）兼容性 <Help /> @flatten_compatibility

| Android(Vapor) | iOS(Vapor) | HarmonyOS(Vapor) |
| :- | :- | :- |
| 5.21 | 5.11 | 5.0 |



### 语法
```
border-right-width: <line-width>;
```



### 值限制
- length
- enum



### border-right-width 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| thin | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.93; iOS: 4.11; HarmonyOS: 4.61 | 细边线，App平台对应值为1px |
| medium | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.93; iOS: 4.11; HarmonyOS: 4.61 | 中等边线，App平台对应值为3px |
| thick | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.93; iOS: 4.11; HarmonyOS: 4.61 | 宽边线，App平台对应值为5px |


### 默认值 @default-value 
 `medium`

**注意**
- App平台
	+ HBuilderX3.92及以前版本默认值为0px，HBuilderX3.93+版本调整默认值为thin
	+ HBuilderX4.0+版本调整默认值为medium
- Web端
	+ Android平台Chrome浏览器或内置Webview中实际默认值不是medium，是根据设备自动计算的介于thin和medium中间的值








### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/border-right-width)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.border.border-right-width)

