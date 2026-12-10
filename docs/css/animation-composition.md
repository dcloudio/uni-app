## animation-composition



The animation-composition CSS property specifies the composite operation to use when multiple animations affect the same property simultaneously.


### uni-app x 兼容性 <Help />
| 运行环境 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- |
| Vapor | 4.0 | x | x | x |
| VDOM |  |  |  |  |


### App平台拍平（flatten）兼容性 <Help /> @flatten_compatibility

| Android(Vapor) | iOS(Vapor) | HarmonyOS(Vapor) |
| :- | :- | :- |
| x | x | x |





### 语法
```
animation-composition: <single-animation-composition>#;
```



### animation-composition 的属性值
| 名称 | 描述 |
| :- | :- |
| replace | The effect value overrides the underlying value of the property. This is the default value. |
| add | The effect value builds on the underlying value of the property. This operation produces an additive effect. For animation types where the addition operation is not commutative, the order of the operands is the underlying value followed by the effect value. |
| accumulate | The effect and underlying values are combined. For animation types where the addition operation is not commutative, the order of the operands is the underlying value followed by the effect value. |


### 默认值 @default-value 
 `replace`






### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/animation-composition)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.animation-composition)
