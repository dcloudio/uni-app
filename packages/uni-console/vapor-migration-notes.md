# Android、iOS 蒸汽日志迁移记录

第一阶段统一 Android、iOS 和 Harmony 蒸汽模式的日志入口。开发和发行编译均使用 `uni.__f__`，发行构建仍支持 `drop_console`。Android、iOS dev framework 复用 `uni-console` 的参数格式化行为，通过 App 的 `CONSOLE` 日志协议回传。以下问题留待迁移后独立处理。

- **循环引用和重复展开（已修复）**。formatter 在单条日志内跟踪对象引用，循环引用显示为 `[Circular]`，已在同等或更浅层级展开的对象显示为 `[Reference]`。
- **大对象和长字符串**。原 formatter 同步枚举对象及集合，日志也没有字节上限。用十万键对象或包含 2,000 个 4 KiB 字符串的数组可复现。后续单独评估展开和传输的开销。
- **协议标记碰撞**。原 iOS 日志桥会在 `__LOG` 处截断，CLI 使用 `---END:CONSOLE---` 确定帧边界，并对展示文本应用 `---COMMA---` 等旧标记替换。
- **`Map`、`Set` 在 CLI 中的显示**。现有接收端按通用对象逻辑展开，显示为 `entries` 树。
