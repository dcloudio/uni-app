# WGT 升级使用与规则

本文集中说明 `uni-upgrade-center-app` 的 WGT 资源包升级流程。服务端发布和差量制包的具体接口可继续参考 uni-admin 云函数目录下的 `WGT.md`。

## 1. 支持范围

| 客户端 | WGT 热更新 | 说明 |
| --- | --- | --- |
| uni-app x Vapor Android | 支持 | 使用 `uni.installWgt` |
| uni-app x Vapor iOS | 支持 | 使用 `uni.installWgt` |
| uni-app x Vapor Harmony JSVM | 支持 | `APP-HARMONY-JSVM` 为 `true` 时复用 Vapor WGT 流程 |
| uni-app x VDOM Harmony | 不支持 | 仍走普通 Harmony 适配逻辑 |
| 传统 uni-app App | 支持 | 使用 `plus.runtime.install` |

普通 HarmonyOS Next 仍需要传入平台升级组件。Harmony JSVM 不需要该组件，使用 uni-app x 内置升级弹窗和 WGT 安装流程。

## 2. 基本使用

推荐使用 `UpdateManager`：

```ts
import { createUpdateManager } from '@/uni_modules/uni-upgrade-center-app/utils/update-manager'

const updateManager = createUpdateManager()
const result = await updateManager.checkUpdate()

if (result.hasUpdate && result.packageInfo != null) {
  await updateManager.showUpdate(result.packageInfo, null, result.taskContext)
}
```

也可以继续使用兼容入口：

```ts
import checkUpdate from '@/uni_modules/uni-upgrade-center-app/utils/check-update'

await checkUpdate()
```

普通 HarmonyOS Next 的兼容入口需要传入升级组件：

```ts
await checkUpdate(component)
```

Harmony JSVM 不需要传组件：

```ts
await checkUpdate()
```

### 2.1 检查参数

| 参数 | 说明 |
| --- | --- |
| `appid` | 应用 AppID。正式使用时默认读取当前应用信息 |
| `appVersion` | 当前原生 App 版本 |
| `appWgtVersion` | 当前已生效的 WGT 版本。没有安装过 WGT 时通常等于 App 版本 |
| `is_uniapp_x` | uni-app x 客户端由查版逻辑上报 |
| `is_vapor` | Vapor 客户端由编译条件判断。Android、iOS Vapor 和 Harmony JSVM 为 `true` |

## 3. 发布配置

发布 WGT 时，至少要保证以下字段正确：

| 字段 | 规则 |
| --- | --- |
| `type` | 必须为 `wgt` |
| `platform` | 指定 `Android`、`iOS` 或 `Harmony` |
| `version` | 必须高于对应的当前线上版本 |
| `stable_publish` | 只有已上线版本参与客户端查版 |
| `is_vapor` | Vapor WGT 必须为 `true`。历史记录中的 `isVapor` 仍兼容读取 |
| `min_uni_version` | WGT 可用的最低原生 App 版本，当前 App 低于此版本时不下发 WGT |
| `sha256` | Vapor WGT 必须有全量包 SHA256，用于安装前完整性校验 |
| `is_silently` | 静默安装，不提示、不主动重启 |
| `is_update_prompt` | 安装完成后是否提醒重启 |
| `update_prompt` | WGT 提醒方式，可为 `modal` 或 `toast` |
| `update_prompt_content` | 自定义安装完成后的提醒文案 |

## 4. 服务端查版规则

### 4.1 候选版本

服务端按照 AppID、平台和 `stable_publish: true` 查询版本记录，按 `create_date` 降序排列：

1. 取最新一条可用的 `native_app` 整包记录。
2. 取最新一条当前客户端可用的 `wgt` 记录。
3. 只在候选记录满足客户端模式和平台能力时继续比较。

WGT 能力匹配规则：

| 客户端 | 可使用的 WGT |
| --- | --- |
| Vapor 或 Harmony JSVM | `is_vapor/isVapor === true` 的 WGT |
| 非 Vapor uni-app x Android | 不使用 WGT 热更新 |
| 其他非 Vapor 客户端 | 普通 WGT |

### 4.2 整包和 WGT 的选择

- 存在满足条件的强制整包更新时，优先返回整包，不能被更高版本 WGT 绕过。
- 没有强制整包时，比较整包和 WGT 的版本号，版本较高者优先。
- 版本相同时优先 WGT，因为 WGT 可以热更新。
- 选中版本通常必须同时高于当前 `appVersion` 和 `wgtVersion`。
- 如果 WGT 的 `min_uni_version` 高于当前 `appVersion`，该 WGT 不可用，继续判断整包。

整包的 `effective_is_mandatory` 由以下条件计算：

- `is_mandatory === true`；或
- 当前 `appVersion` 低于合法的 `min_required_version`。

WGT 的 `effective_is_mandatory` 只取自身的 `is_mandatory`。

### 4.3 查版返回码

| `code` | 含义 |
| --- | --- |
| `101` | WGT 更新 |
| `102` | 原生整包更新 |
| `0` | 当前没有可用更新 |
| `-101` | 没有已上线版本 |
| `-102` | 查版参数或请求格式错误 |
| `-103` | uni-app x 整包 SHA256 配置错误 |

## 5. WGT 全量与差量更新

差量更新只适用于 Vapor WGT，包括 Harmony JSVM。服务端先选出可下发的 WGT，再检查该版本的 `wgt_diff`。

差量命中必须同时满足：

- 客户端 `is_vapor === true`。
- 平台为 `Android`、`iOS` 或 `Harmony`。
- 版本记录是单平台记录，且平台与请求一致。
- `wgt_diff.protocol === 1`。
- `wgt_diff.base_version === wgtVersion`。
- 差量包的 `sha256`、`base_sha256`、`target_sha256` 和目标全量包 `sha256` 均为合法 SHA256。
- `target_sha256` 与目标全量包摘要一致。
- 差量包大小是正整数。
- 差量 URL 是 HTTPS 地址，且不包含用户名和密码。
- 如果客户端提供 `wgt_base_sha256`，它必须与 `wgt_diff.base_sha256` 一致。

当前客户端会提供实际的 `wgtVersion` 和 Vapor 模式，但暂未主动上报 `wgt_base_sha256`。省略该字段时，服务端跳过这项摘要比对，其余条件仍然生效。

差量命中时：

- 顶层 `url` 和 `sha256` 指向差量包。
- 返回 `wgt_diff` 元数据。
- 客户端仍使用顶层 `url` 下载、使用顶层 `sha256` 校验。

差量任一条件不满足时，服务端返回全量 WGT，不返回 `wgt_diff`。调用方应以服务端返回的顶层下载字段作为最终包来源。

## 6. 客户端安装流程

### 6.1 普通弹窗流程

WGT 同时未开启 `is_silently` 和 `is_update_prompt` 时，`UpdateManager.showUpdate()` 打开内置升级弹窗。Harmony JSVM 使用 uni-app x `dialog page`，普通 Harmony 不走这条 WGT 流程。

如果 WGT 开启了 `is_silently` 或 `is_update_prompt`，`UpdateManager` 会直接进入自动下载和安装流程，不打开初始升级弹窗。

用户点击下载后：

1. 下载 WGT 到缓存目录。
2. 下载完成后记录 WGT 缓存。
3. 计算本地文件 SHA256，并与服务端摘要比较。
4. 摘要一致后调用 `uni.installWgt` 或对应平台的安装 API。
5. 安装成功后触发 `UpdateReadyEvent`。

### 6.2 静默更新

WGT 设置 `is_silently === true` 时：

- 自动下载并安装。
- 不显示安装完成提醒。
- 不主动重启应用。
- 安装成功后保留 ready 状态，后续可调用 `applyUpdate()`，或在下次启动时生效。

### 6.3 安装完成提醒

WGT 设置 `is_update_prompt === true` 时：

- `update_prompt === 'modal'`：弹出重启确认框。
- `update_prompt === 'toast'`：显示轻提示并按当前策略应用更新。
- `update_prompt_content` 非空时优先使用服务端文案。
- 未配置自定义文案时使用客户端默认文案。

安装完成不会自动重启。用户确认重启或业务调用 `updateManager.applyUpdate()` 后，WGT 才会重启生效。

## 7. 缓存、失败和回退

- Vapor WGT 使用固定缓存文件名，同一时间只保留一份待安装 WGT。
- 缓存记录按版本和下载链接路径匹配，临时 URL 的查询参数不参与匹配。
- 安装成功、版本已是最新、SHA256 校验失败、缓存过期或重新下载前会清理缓存。
- 下载失败会恢复到可重试状态。
- SHA256 缺失或不匹配时不会调用安装 API。
- 服务端不命中差量时会直接返回全量 WGT。当前客户端对差量安装失败会报告失败，不会自动重新查版并切换全量包；如需自动回退，需要由业务层重新检查更新或补充回退流程。
- 安装完成后如果用户取消重启，业务可以监听生命周期，在下次回到前台或下次启动时调用 `applyUpdate()`。

## 8. 常见注意事项

1. `min_uni_version` 针对原生 App 版本，不是 WGT 版本。原生版本过低时不要强行安装 WGT。
2. Vapor WGT 必须携带正确的 SHA256，否则客户端会在安装前拒绝它。
3. 普通 Harmony 与 Harmony JSVM 不是同一条升级入口。普通 Harmony 仍使用组件或应用商店，JSVM 使用 uni-app x WGT 流程。
4. `is_silently` 和 `is_update_prompt` 不能简单理解为同一个开关。前者控制是否提示和主动重启，后者控制安装完成后的提醒策略。
5. `cloud://` 下载地址会先解析为临时 URL，解析失败时不会打开升级页面或开始下载。
6. WGT 安装成功只代表资源已经安装，是否立即重启由提示策略和业务调用决定。
7. 纯 Node 测试使用模拟下载、文件系统和安装器，不替代 Harmony、Android、iOS 真机安装验证。

## 9. 相关文件

- 客户端入口：`utils/check-update.ts`
- 更新状态机：`utils/update-manager.ts`
- WGT 安装：`utils/install-wgt.ts`
- 升级弹窗：`pages/uni-app-x/upgrade-popup.uvue`
- 平台能力：`utils/platform-capabilities.ts`
- 差量服务端规则：uni-admin 云函数目录下的 `README-build-wgt-diff.md`

WGT 过程日志总开关位于 `utils/wgt-log.ts` 的 `ENABLE_WGT_INSTALL_LOG`。默认开启，设置为 `false` 后会关闭 WGT 下载、校验、安装完成和已是最新等过程日志。日志会标记当前包是 `[全量]` 还是 `[差量]`。
