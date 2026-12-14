## lines



text 组件专有样式，设置文本的最大行数。


### uni-app x 兼容性 <Help />
| 运行环境 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- |
| Vapor | x | x | x | x |
| VDOM |  | 3.9 | 4.11 | 4.61 |


### App平台拍平（flatten）兼容性 <Help /> @flatten_compatibility

| Android(Vapor) | iOS(Vapor) | HarmonyOS(Vapor) |
| :- | :- | :- |
| x | x | x |


**注意**  
此属性因与web规范不同，已废弃。蒸汽模式（Vapor）[text](../component/text.md) 组件提供了 `max-lines` 属性支持此功能。注意是组件属性，不是css属性。


### 语法
```
lines: <integer>;
```



### 值限制
- integer




### 默认值 @default-value 
 `-1`

### 适用组件 @unix-tags 
 | 名称 | 兼容性 |
| :- |  :-: |
| [text](/component/text.md) | √ |
| [button](/component/button.md) | √ |
| [input](/component/input.md) | √ |
| [textarea](/component/textarea.md) | √ |






### 参见
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.text.lines)

