## caret-color



设置文本插入光标的颜色。插入光标指示新输入的文本将插入的位置。


### uni-app x 兼容性 <Help />
| 运行环境 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- |
| Vapor | 4.0 | 5.36 | 5.36 | 5.36 |
| VDOM |  | x | x | x |






### 语法
```
caret-color: auto | <color>;
```



### caret-color 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| auto | Web: 4.0<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 由运行环境决定插入光标的颜色。 |


### 默认值 @default-value 
 `auto`

### 适用组件 @unix-tags 
 | 名称 | 兼容性 |
| :- |  :-: |
| [input](/component/input.md) | √ |
| [textarea](/component/textarea.md) | √ |
| [editor](/component/editor.md) | √ |




### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/caret-color)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.caret-color)


### Tips

App 端蒸汽模式自 5.41 起支持 `caret-color: auto`。设置为 `auto` 时，光标颜色与该组件在当前平台上的默认光标颜色相同。

**`input` 和 `textarea`**

同时设置组件属性 `cursor-color` 和 CSS `caret-color` 时，优先使用 `cursor-color`。两者均未设置时，蒸汽模式下的默认光标颜色如下：

- Android 平台：5.36 起为 `#3393E2`。从 5.41 起，浅色主题为 `#007AFF`，深色主题为 `#0A84FF`。
- iOS 平台：使用 UIKit 默认色。
- 鸿蒙平台：5.36 起为 `#007DFF`，从 5.41 起改为 ArkUI 默认色。
- Web 平台：5.36 起为 `#3393E2`，从 5.41 起改为浏览器默认色。

**`editor`**

- App 端：未设置 `caret-color` 或将其设为 `auto` 时，光标颜色均为 `#3393E2`。
- Web 端：默认使用浏览器的光标颜色。
