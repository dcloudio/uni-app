# uni-hinge

Hinge state APIs for uni-app x Vapor. (uni-app x 蒸汽模式铰链状态 API。)

本插件仅注册 iOS 蒸汽模式 API，不支持 vdom。目前 Android、鸿蒙、Web 和小程序未实现。
iOS 使用包含铰链 UTS 桥接的 Runtime；`package.json` 中三个 API 均以 `swift: "dom2"` 注册。

## API

```ts
type UniHingeStatus = 'unknown' | 'closed' | 'partially-open' | 'fully-open'

type GetHingeStatus = () => UniHingeStatus | null
type OnHingeChange = (callback: (status: UniHingeStatus | null) => void) => number
type OffHingeChange = (id?: number | null) => void
```

| 返回值 | 含义 |
| --- | --- |
| `unknown` | 存在铰链信息，但当前状态未知 |
| `closed` | 闭合 |
| `partially-open` | 部分展开 |
| `fully-open` | 完全展开 |
| `null` | 当前窗口没有可用铰链信息，包括普通设备或系统不支持 |

系统铰链能力需要 iOS 27.1。低版本查询返回 `null`，不会产生虚假的变化事件。
变化事件不立即补发当前状态，初始化时请调用 `getHingeStatus()`。
相同状态不重复派发；多个订阅分别返回不同编号，传入该编号只注销对应订阅。
`offHingeChange()` 或 `offHingeChange(null)` 注销当前应用的全部铰链监听。
Runtime 尚未就绪时，注册返回 `0`，表示没有建立订阅。

## 使用示例

```ts
let hingeListenerId: number | null = null

onReady(() => {
  hingeListenerId = uni.onHingeChange((status) => {
    console.log('hinge status:', status)
  })
  console.log('initial hinge status:', uni.getHingeStatus())
})

onUnload(() => {
  if (hingeListenerId != null) {
    uni.offHingeChange(hingeListenerId)
    hingeListenerId = null
  }
})
```

铰链状态用于选择展示模式。实际分区和避让坐标从 `uni.getWindowInfo().reservedRegions` 取得。
窗口布局变化由页面 `onResize` 通知，回调中调用 `uni.getWindowInfo()` 读取完整布局信息。
两类事件没有固定触发顺序，不能根据铰链状态自行推算分区坐标。

## 示例与测试

代码示例见上文。插件当前没有独立的示例页面或设备自动化测试脚本。
应验证普通设备、低版本、折叠状态切换、多订阅、按编号注销、全部注销及应用销毁后的监听清理。
