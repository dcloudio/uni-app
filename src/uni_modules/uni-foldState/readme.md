# uni-foldState

Fold state APIs for uni-app x Vapor. (uni-app x 蒸汽模式折叠状态 API。)

本插件仅注册 iOS 蒸汽模式 API，不支持 vdom。目前 Android、鸿蒙、Web 和小程序未实现。
iOS 使用包含铰链 UTS 桥接的 Runtime；`package.json` 中三个 API 均以 `swift: "dom2"` 注册。

## API

### onFoldStateChange / offFoldStateChange

`uni.onFoldStateChange(listener)` 监听手机折叠状态变化。监听函数接收 `res` 对象，其中 `foldState` 为字符串，与 `uni.getWindowInfo().foldState` 的取值一致。

| `res.foldState` | 说明 |
| --- | --- |
| `folded` | 折叠 |
| `unfolded` | 展开 |
| `partiallyFolded` | 半折叠 |
| `unknown` | 状态未知或无法获取 |

注册时不会立即调用监听函数，可通过 `uni.getWindowInfo().foldState` 读取初始状态。
相同的铰链状态不会重复派发。每次注册返回独立的监听编号，传入 `uni.offFoldStateChange(id)` 可注销对应监听。
`uni.offFoldStateChange()` 或 `uni.offFoldStateChange(null)` 注销当前应用的全部折叠状态监听。
Runtime 尚未就绪时，注册返回 `0`，表示没有建立订阅。

### getHingeStatus

```ts
type UniHingeStatus = 'unknown' | 'closed' | 'partially-open' | 'fully-open'

type GetHingeStatus = () => UniHingeStatus | null
```

| 返回值 | 含义 |
| --- | --- |
| `unknown` | 存在铰链信息，但当前状态未知 |
| `closed` | 闭合 |
| `partially-open` | 部分展开 |
| `fully-open` | 完全展开 |
| `null` | 当前窗口没有可用铰链信息，包括普通设备或系统不支持 |

系统铰链能力需要 iOS 27.1。低版本查询返回 `null`，也不会触发变化事件。

## 使用示例

```ts
let foldStateListenerId: number | null = null

onReady(() => {
  foldStateListenerId = uni.onFoldStateChange((res) => {
    console.log('fold state:', res.foldState)
  })
  console.log('initial fold state:', uni.getWindowInfo().foldState)
})

onUnload(() => {
  if (foldStateListenerId != null) {
    uni.offFoldStateChange(foldStateListenerId)
    foldStateListenerId = null
  }
})
```

铰链状态用于选择展示模式。实际分区和避让坐标从 `uni.getWindowInfo().division` 取得。
窗口布局变化由页面 `onResize` 通知，回调中调用 `uni.getWindowInfo()` 读取完整布局信息。
两类事件没有固定触发顺序，不能根据铰链状态自行推算分区坐标。

## 示例与测试

代码示例见上文。插件当前没有独立的示例页面或设备自动化测试脚本。
应验证普通设备、低版本、折叠状态切换、多订阅、按编号注销、全部注销及应用销毁后的监听清理。
