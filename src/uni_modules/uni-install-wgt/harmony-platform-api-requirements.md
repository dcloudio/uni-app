# Harmony Vapor + JSVM 安装接入说明

本实现面向 uni-app x 蒸汽模式的 Harmony JSVM 页面场景，支持完整 WGT 和差量 WGT。公开参数、回调和错误码继续使用 `utssdk/interface.uts`。Harmony UTS 插件及其 Worker 仍编译、运行于 ArkTS；JSVM 指 uvue 页面的 script 执行环境。页面调用与桥接由框架处理，插件入口不判断页面是否使用 JSVM。

Runtime 以 `/Volumes/extstore/newCode/dom2-playground/harmony` 的现有实现为接入基线；插件直接使用其资源登记、JSVM 资源加载和应用重启能力。本文替代原先同时讨论 DOM、ArkTS VM 和待新增 Runtime 能力的评审稿。

## Runtime 接口

| 接口 | 插件用途 |
| --- | --- |
| `UTSHarmony.convert2AbsFullPath(filePath)` | 主线程将输入转换为 Worker 可读取的绝对文件路径 |
| `UTSHarmony.getAppId()` | manifest 逻辑 appId 校验 |
| `UTSHarmony.getAppWgtVersion()` | 当前运行实例的 WGT 版本 |
| `UTSHarmony.getSelectedWgtResourcePath()` | 当前运行实例的完整 `www` 根，不再取父目录 |
| `UTSHarmony.getUniCompilerRuleVersion()` | 编译规则兼容校验 |
| `UTSHarmony.isSyncDebug()` | 读取并随消息传递当前标记；当前 Runtime 恒返回 `false`，插件不以该标记拒绝安装 |
| `UTSHarmony.getAppRootPath(appId)` | 获取 Runtime 映射后的正式资源根，不自行按逻辑 appId 拼接路径 |
| `UTSHarmony.setAppPath(appId, versionName, wwwPath)` | 正式资源交接后登记下次启动路径，`0` 表示成功 |

Runtime 的 JSVM bridge 已暴露上述接口。`setAppPath` 不重载当前 JSVM；应用重启时重新选择资源根，读取 manifest，并从该根加载 `app-config.js`、`app-service.js` 和页面资源。

对应源码：

- `sdk/src/main/ets/runtime/UTSHarmony/wgt.ets`
- `sdk/src/main/ets/runtime/UTSHarmony/convert2AbsFullPath.ets`
- `sdk/src/main/ets/runtime/helper/io.ets`
- `sdk/src/main/ets/runtime/UniNativeApp.ets`
- `sdkJsvm/src/main/ets/runtime/UniAppJSRuntime.ets`
- `sdkJsvm/src/main/ets/runtime/UniNativeApp.ets`
- `sdk/src/main/cpp/bridge/bridge_app.cpp`

## 安装流程与线程

```text
主线程：installWgt 入队
  → 读取 Runtime 快照，选择本请求的版本和差量基准
  → 创建 Worker，发送只有字符串、数字、布尔值的 start 消息
Worker：检查输入普通文件，创建本次独占 txn
  → uni.__zstdDecompressFile(inputPath, payloadZipPath, null)
  → 当前 Worker 内调用 FileSystemManager.unzip
  → 等待 success，再定位和校验 manifest
  → 完整包直接形成候选；差量包复制基准、过滤 deleteFiles、覆盖新文件
  → 校验完整候选，原子 rename 到正式版本目录
  → 清理本次 txn，发送唯一 terminal 消息
主线程：先终止 Worker
  → setAppPath
  → 成功时更新插件连续安装记录
  → success/fail → complete → 下一请求
调用方：需要生效时调用 getApp().restart()
```

Zstandard 与 iOS、Android 调用相同 API，不引入其他解压实现。已删除临时普通 ZIP 绕过开关及 Worker 消息字段，全部输入执行 Zstd → ZIP 解压 → 校验/合并 → rename 交接 → setAppPath。构建脚本统一生成 ZIP + Zstandard 全量、差量及嵌套升级测试包。普通文件直接交给 provider，不构造完整文件的 `ArrayBuffer`。

Harmony ZIP 使用现有异步 `unzip`，成功回调和后续校验仍在当前 Worker 中执行；不依赖要求 API 26 的 `unzipSync`。iOS、Android 保留同步 ZIP 流程。ZIP 返回失败或同步抛异常均映射为 `103607`，Zstandard 失败或抛异常映射为 `103606`。

Worker 使用绝对路径及 Harmony 文件 API 完成文件判断、目录枚举、复制和 rename。复制后核对目标普通文件及长度。内置 `resfile` 和沙盒资源通过相同的递归复制逻辑形成差量候选，准备阶段不修改源目录。

ThreadWorker 的结构化克隆不保留 `UTSJSONObject` 原型。主线程与 Worker 接收消息后都调用 `utssdk/harmony-message.uts` 归一化，再校验消息字段和 transactionId；不传递 bridge、文件句柄、Error 或业务实例。

## 目录与所有权

```text
<CACHE_PATH 转换后的绝对路径>/uni-app-x-wgt/staging/
  txn-<transactionId>-<uuid>/
    payload.zip
    unzip/
    merged-www/                   # 仅差量包
    <resource-id>/www/            # 交接前候选
<getAppRootPath(appId)>/
  <resource-id>/www/              # 正式资源
```

`resource-id` 沿用共享的规范化元数据、时间戳、UUID nonce 和 MD5 算法。MD5 仅作为目录标识，不用于完整性校验。

这里的正式根来自 `UTSHarmony.getAppRootPath(runtimeAppId)`。Runtime 将 manifest 逻辑 appId 映射到当前实例的 `app.appid`，再返回 `<filesDir>/uni-app-x/apps/<app.appid>`；它不是当前执行中的 `www`，也不是包内只读 `resfile`。三端 staging 统一使用应用 `CACHE_PATH` 下的 `uni-app-x-wgt/staging`，通过对应平台的 `convert2AbsFullPath` 转换后发送给 Worker。iOS、Android 读取 `uni.env.CACHE_PATH`；当前 Harmony ArkTS 的 `uni` 对象未暴露 `env`，因此从 Runtime 导出的 `getEnv().CACHE_PATH` 获取同一缓存目录，映射到应用的 `context.cacheDir`。正式交接只使用 rename，要求缓存目录与正式资源目录位于同一文件系统；目标已存在或跨文件系统时失败，不退化为递归复制。插件只清理本次拥有的 txn，不清理其他事务或已交接正式目录。`setAppPath` 拒绝候选时返回 `103605`，正式目录仍归 Runtime 管理。

Harmony 当前始终使用版本化目录并调用 `setAppPath`，不因 `isSyncDebug` 为 `true` 抛错，也不进入 iOS、Android 专用的固定 `www` 放置分支。若以后 Runtime 引入同步调试目录语义，应配套适配路径与资源交接，不把该标记作为拒绝条件。原生库和原生能力随 HAP 发布。

## 不重启连续安装

当前 Runtime getter 描述当前运行实例，登记下次启动路径后仍可返回旧版本。因此插件在模块实例内维护：

- 执行资源身份：appId、正式根、Runtime 版本及资源根；
- 本实例最近一次成功登记的版本和资源路径。

第一条请求从 Runtime 初始化基准。只有 `setAppPath == 0` 后，才在用户回调之前更新安装记录。后续请求使用该记录校验版本和复制差量基准；执行身份变化时重新从 Runtime 初始化。失败不会推进记录。

例如页面正在运行 A，完整 B 安装成功后不重启，紧接着安装基于 B 的差量 C：第二条请求从 B 合并，页面和静态资源继续使用 A；显式重启后由 Runtime 加载 C。记录仅服务于单进程、单 Runtime 实例内的串行安装，不新增 Runtime 持久化格式。

这不是 Harmony 独有的 Runtime 语义：iOS、Android 的当前版本与资源路径 getter 也描述运行实例，登记操作不立即修改它们。当前成功登记记录只在 Harmony 插件分支实现；iOS、Android 尚未补齐相同的未重启连续安装行为，不能以它们缺少该记录证明 Harmony 不需要它。

## 完整包和差量规则

两类包均复用共享 Worker 的 manifest、appId、compilerRuleVersion 和版本比较规则：

- 完整包默认要求目标 `version.name` 严格高于安装基准；
- 差量包按是否存在 `app-wgtu` 键识别，`baseVersion` 必须同时匹配安装基准版本和基准 manifest；
- 差量目标默认允许同版本或更高版本；`version.code` 不参与升降级比较；
- `ignoreVersion` 只跳过版本高低判断，不跳过 appId、编译规则或差量基准校验；
- 差量候选先复制基准并过滤删除项，再覆盖差量文件，最后检查 manifest 和两个启动脚本；
- 不新增 Harmony 独有的 `minRuntimeVersion` 校验。

文件后缀不参与识别；`installWgt` 不校验 SHA-256。调用方如需完整性校验，应在安装前完成。

## 构建、依赖和联调

- 使用包含上述 Runtime 接口的 JSVM SDK，并启用 Vapor + Harmony JSVM 编译目标。
- 插件 `arkts` 元数据为 `dom2`。插件与 Worker 按 ArkTS 编译，不使用 `APP-HARMONY-JSVM` 或 Runtime `isJsvm` 判断调用方页面的执行环境。
- `uni-fileSystemManager` 与 `uni-zstd-decompress` 保持现有依赖；Zstandard 直接按三端一致 API 使用。
- 测试 WGT 必须由 Harmony Vapor + JSVM 目标生成；仓库已有 iOS、Android WGT 不能用于 Harmony 验收。
- `build-wgt-chain.sh`、`build-wgt-diff.sh` 无需参数，统一使用 HBuilderX Dev 的 `publish --type wgt` 生成三端完整包及差量基准/目标。最终测试包按平台放在 `static/ios`、`static/android`、`static/harmony`，各目录使用相同文件名，首页按当前平台选择路径。
- 升级中心的 Vapor WGT 接入已将 Harmony JSVM 纳入支持条件：使用 `VUE3-VAPOR && APP && (!APP-HARMONY || APP-HARMONY-JSVM)`；普通 Harmony 仍走原有平台组件或应用商店分支。

### 同步 Harmony JSVM SDK 内置 Worker

Harmony Runtime 的 `uni-createWorker` 在 `createModuleWorker` 中将 `uni_modules/uni-install-wgt/workers/install-wgt-worker.ets` 路由到 `sdkJsvm` 内置的 Worker。HBuilderX 重新编译插件时会生成宿主 `entry` 下的 `install-wgt-worker.ets`，宿主的 `sourceOption.workers` 也会将它编入 HAP，但这个固定路由仍加载 SDK HAR 中的版本。修改 `workers/install-wgt-worker.uts` 后，需要同步 SDK 内置 Worker，再用更新后的 SDK 构建基座。iOS 和 Android 继续使用各自编译的插件 Worker，直接重新编译运行即可。

1. 用 HBuilderX 编译 Harmony Vapor + JSVM 测试工程，生成 `unpackage/dist/dev/app-harmony/entry/src/main/ets/uni_modules/uni-install-wgt/workers/install-wgt-worker.ets`。
2. 在本仓库根目录运行同步脚本。默认写入 `/Volumes/extstore/newCode/dom2-playground/harmony` 下的 `sdkJsvm/src/main/ets/modules/uni_modules/uni-install-wgt/utssdk/app-harmony/workers/install-wgt-worker.ets`。

   ```sh
   node scripts/sync-harmony-install-wgt-worker.cjs
   ```

   脚本沿用 SDK 同步规则，把生成文件中的 JSVM Runtime 包导入改为 SDK 内部的 `framework/index` 相对路径，并补齐 `import 'libsdkjsvm_napi.so'`，让 Worker 注册 Zstd 所需的 `__uniLoadUASM`。可以用 `HARMONY_RUNTIME_DIR` 指定其他 Harmony Runtime 源码目录，用 `HARMONY_WORKER_FILE` 指定其他生成产物路径。给命令加 `--check` 可检查 SDK 中的文件是否与转换后的产物一致，有差异时退出码为 `1`。

3. 在 Harmony Runtime 工程根目录执行 `bash scripts/build-sdk-har.sh --mode jsvm`，将生成的 `build/sdk-har/jsvm/sdkJsvm.har` 用作测试宿主的 SDK 依赖。对于已由 HBuilderX 生成的工程，更新其 `libs/sdkJsvm.har`，刷新 ohpm 依赖，再用 hvigor 重新构建并安装 HAP。由 HBuilderX 重新生成工程时，需确认其使用的是含本次改动的 SDK HAR。

Harmony Runtime 的 `scripts/sync-modules.mjs` 会重新生成 SDK 模块目录。若执行过该同步，先确认内置 Worker 已包含本次改动和原生初始化导入，再打包 HAR。

### 回归验证

Node.js 23.6 或更高版本运行回归：

```sh
node --test uni_modules/uni-install-wgt/tests/*.test.cjs
```

`differential-version.test.cjs` 对 iOS、Android、Harmony 执行同一版本矩阵。`harmony-install.test.cjs` 执行实际协调器和 Worker，使用临时磁盘目录，替代 Runtime、密码库与平台解压入口，覆盖异步顺序、差量复制、连续安装、目录交接和失败收尾；这些测试不等同于设备解压验证。

编译验收还应在生成的 Harmony 工程中执行实际 hvigor `assembleHap`，确认 `:entry:default@CompileArkTS` 成功。UTS 转换检查之外，ArkTS 会检查可选错误信息、SDK 的错误类型、泛型数组元素、完整的解压参数及数字 API。Harmony 分支使用 `Number.isInteger`、显式的 `getArray<Object>` 和 Runtime `UTS.JSON.parseObject<UTSJSONObject>`，并为可选 `errMsg` 提供空字符串默认值。

设备联调还需验证：真实 Zstandard/ZIP、内置静态 WGT 与下载文件、首次从内置资源做差量、连续安装后重启、页面字节码与静态资源一起更新，以及 UI 不被安装文件处理阻塞。

2026-12-16 已在 Harmony 模拟器应用进程中，以实际 Runtime 缓存路径和资源根调用 `fs.renameSync` 验证目录交接：源目录消失，目标目录及其文件的 inode 保持不变，内容一致，临时目录随后清理。该验证覆盖 cache 到 files 的目录交接，不等同于真实 Zstandard/ZIP 的完整安装验收。

## 设备错误诊断

`103612` 的内部原因会附在 Harmony `errMsg` 和 `data.causeMessage` 中，避免 Error.message 经 JSVM 序列化后丢失。启动失败区分 `runtime-snapshot`、`resolve-input-path`、`create-worker`、`post-start-message`；Worker 运行错误标记为 `worker-runtime`。

`103612` 是三端共用的内部错误码，用于 Worker 消息协议无效、Worker 运行错误及创建/发送消息等异常；不是 Harmony 专用错误。插件不另外对白名单 appId、Runtime 版本格式或编译规则版本范围进行 Harmony 快照校验。WGT 元数据仍通过共享校验流程处理，资源登记约束由 Runtime 校验。

解压以同步返回的 `DecompressFileResult.success` 判断成败；`success == false` 直接进入 `103606` 清理流程，无需抛异常。额外的 `catch` 仅处理意外同步异常。Harmony 文件 API 的异常由文件操作辅助函数捕获并转换为结果；Worker 的最外层与 ZIP 异步成功回调各保留收尾边界，异步回调的异常不会被已返回的外层 `try` 捕获。

2026-12-15 真机验证确认：原先的固定 `103612` 来自插件入口错误地使用 JSVM 宏限制调用，现已移除该限制及后续加入的 Runtime JSVM 判断。当时本机 HBuilderX 5.42.2026121506-dev 的 Zstandard 扩展 API 表为 `arkts: false`；正常 appResource 导出后 Worker 中保留 `uni.__zstdDecompressFile` 调用，但设备 Worker 未获得该绑定，返回 `103606`。

2026-12-17 按 Harmony Zstandard API 已恢复的接入要求，删除 ZIP 绕过分支，重新生成全部九份 Zstandard 测试包。本机 HBuilderX 5.42.2026121701-dev 已完成真实基座编译、安装，并从首页发起完整升级；该环境仍返回 `103606`（`uni.__zstdDecompressFile is unavailable in the installation Worker`），其 Vapor API 表仍为 `arkts: false`。完整安装与重启尚未通过，需要使用已包含该 API 的编译器及匹配 SDK；不通过临时 provider 或 ZIP 绕过替代验收。

历史联调曾为规避 Harmony Zstd 内部实现问题启用普通 ZIP 绕过，验证 ZIP 解压后的流程。现已按最新要求删除该绕过模式并恢复正式 Zstd 流程；历史 ZIP 测试结果不代表 Zstd 验收通过。

2026-12-16 ZIP 测试模式模拟器验证：实际 Worker 执行 ZIP 解压后，错误 appId 返回 `103614`，低版本和同版本完整包返回 `103611`；同版本差量、升版本差量和完整包连续安装均成功，完成缓存目录暂存、差量合并、目录 rename 及 `setAppPath` 登记。该结果不代表 Zstd 能力已恢复。

补充验证边界：页面调用安装成功后自动重启时观察到白屏，结束进程后冷启动恢复页面但仍显示 WGT 2.1.6，更新资源生效尚未验收通过；此现象与 Zstd 绕过、ZIP 解压及安装回调结果分开记录，当前未修改 Runtime。


## 日志清理与历史验证

Harmony 临时诊断日志已清理：主线程和 Worker 不再输出安装参数、Zstd 输入/结果、文件操作路径或 Runtime 快照，不再发送 `diagnostic` 消息，也不再执行启动和安装后延迟采样。`harmony-install-trace.uts` 已删除，相应的文件检查、manifest 读取和 Preferences 读取一并移除。错误信息继续通过 `fail` 回调、`errMsg`、`cause` 和 `data` 返回。

修改 UTS 插件后需重新编译基座 HAP，单独替换 WGT 不会更新原生插件。以下为清理前的历史诊断记录：

2026-12-16 模拟器页面安装 2.1.7 的实测结果：`setAppPath` 接收 `appId=__UNI__CF467B8`、`versionName=2.1.7`、`resourcePath=/data/storage/el2/base/files/uni-app-x/apps/__UNI__CF467B8/4eae04e9e7204a02ccee8d9634cb866b/www`，返回 `0`。登记记录与传入路径一致；重启后 1 秒、3 秒，Runtime 的执行路径均切换到该目录、版本为 2.1.7，三个入口文件存在且 manifest 匹配。因此本次复现已排除 appId/正式路径传递错误、登记失败和本次应用内重启未选中新资源；白屏的具体加载/执行原因尚未确认。此前仅凭页面未显示而推断“更新资源未生效”的结论不准确。


2026-12-16 使用 HBuilderX `5.42.2026121605-dev` 重新生成全部 9 份 Harmony ZIP 测试 WGT（含嵌套升级链）并以同版生成基座资源。测试工程 `libs/sdkJsvm.har` 与该版 `launcher-harmony/base/project-dom2-jsvm.zip` 内的 SDK SHA-256 一致（`4b217368719f6511981bba4d397c3d6d9d426793bcb971d1750b3a1183ea08cc`），解包后的 SDK 字节码缓存也与 HAR 一致。临时宿主诊断确认：更新目录的 `initializeRuntime` 成功，随后 `mountRuntime` 抛出 `The JSVM runtime has been destroyed`，堆栈经过 framework 的 `initAppLaunch`、`registerApp`、`mount`。这表明本次白屏的直接阻塞在重启后的 JSVM 挂载/回调阶段，尚未确定具体失效引用；不能据此认定为 WGT 编译格式与 SDK 不兼容。临时宿主诊断已移除。
