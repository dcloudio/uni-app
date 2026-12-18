# Harmony Zstd 9010002 定位

## 结论

本次输入文件存在、可读，路径转换没有导致文件丢失。失败点在 Worker 的 UASM 加载阶段：`uni.loadUasmSync()` 依赖当前 App 实例，Worker 中该实例为 `null`，读取其 `loadUasm` 属性时抛异常。Zstd API 捕获异常后统一返回 `9010002`，掩盖了原始错误。native 解压函数尚未执行。

本次实际调用的是 `uni.__zstdDecompressFile`，对应用户日志的 `decompressFile:fail zstd decompression failed`。

## 模拟器对照证据

在同一应用进程中，对同一个包内文件分别执行主线程和 Worker 的读取、解压：

```text
/data/storage/el1/bundle/entry/resources/resfile/uni-app-x/apps/__UNI__CF467B8/www/static/app-harmony/__UNI__CF467B8_217.wgt
```

实测日志：[zstd-path-probe-device.log](/private/tmp/zstd-path-probe-device.log)。

| 检查 | 主线程 | Worker |
| --- | --- | --- |
| 输入文件大小 | 233778 字节 | 233778 字节 |
| `fs.openSync` / `fs.readSync` | 成功读取 4 字节 | 成功读取 4 字节 |
| 文件头 | `40,181,47,253`，即 `28 b5 2f fd` | 完全相同 |
| `uni.__zstdDecompressFile` | `success=true, errCode=0` | `success=false, errCode=9010002` |
| 直接调用 `uni.loadUasmSync` | API 成功路径已使用该加载器 | 抛 `Cannot read property loadUasm of null` |

解压输入与当前 `static/app-harmony/__UNI__CF467B8_217.wgt`、构建 HAP 中的同名资源逐字节一致；本地 `zstd -t` 也通过。该文件 SHA-256 为 `5516338a0a7042007f2131c87df801f811cd474d0fe71f14d794b133ebdd73e8`。

Worker 的原始异常与 `9010002` 同时出现在同一次调用中，确认当前失败不是 native 打开输入文件返回的错误。

## 源码调用链

1. 插件 [resolveWgtPath](/Volumes/extstore/uts/uni-module-install-wgt/uni_modules/uni-install-wgt/utssdk/index.uts:92) 在主线程调用 `UTSHarmony.convert2AbsFullPath`，再将结果作为字符串发送给 Worker。
2. Runtime 的 [convert2AbsFullPath](/Volumes/extstore/newCode/dom2-playground/harmony/sdk/src/main/ets/runtime/UTSHarmony/convert2AbsFullPath.ets:4) 将项目资源路径转换为资源根下的绝对路径。[getResourceStr](/Volumes/extstore/newCode/dom2-playground/harmony/sdk/src/main/ets/runtime/helper/io.ets:202) 对已有 `/data/storage/` 路径不重复添加资源根；`getRealPath` 再移除 `file://` 协议前缀。
3. Worker 在解压前执行 [isFile 检查](/Volumes/extstore/uts/uni-module-install-wgt/uni_modules/uni-install-wgt/workers/install-wgt-worker.uts:161)。Harmony 的 [isFile 实现](/Volumes/extstore/uts/uni-module-install-wgt/uni_modules/uni-install-wgt/workers/install-wgt-worker.uts:873) 使用 `fs.lstatSync(path).isFile()`；不存在会提前返回 `1030601`。本次还通过实际打开和读取验证了文件可读。
4. Runtime 的 [Zstd API 包装](/Volumes/extstore/newCode/dom2-playground/harmony/sdkJsvm/src/main/ets/modules/uni_modules/uni-zstd-decompress/utssdk/app-harmony/index.ets:51) 第 56 行调用 `uni.loadUasmSync('libUasmUniZstdDecompress.so')`，第 57 行才调用解压库的 `decompress(fromPath, toPath, maximumOutputSize)`，输入路径原样传入。
5. [uni-uasm](/Volumes/extstore/newCode/dom2-playground/harmony/sdkJsvm/src/main/ets/modules/uni_modules/uni-uasm/utssdk/app-harmony/index.ets:6) 的 `getNativeApp()` 返回 `globalThis.getUniApp()`；第 19 行执行 `getNativeApp().loadUasm(module)`。实测 Worker 的返回值为 `null`，这里直接抛异常。
6. Zstd 包装第 62–63 行捕获该异常，丢弃原始异常内容，统一创建 `9010002`。它和 native `decompress` 返回非 0 时使用的是同一个错误码，因此仅看用户提供的结果无法区分加载异常、文件错误或解码错误。

主线程有当前 App 实例，而 [UniNativeApp.loadUasm](/Volumes/extstore/newCode/dom2-playground/harmony/sdk/src/main/ets/runtime/UniNativeApp.ets:501) 只是委托 `globalThis.__uniLoadUASM(module)`。这解释了其他主线程测试正常、安装 Worker 失败的差异。

## 修复位置与验证边界

应在 Harmony UASM/Runtime 层支持 Worker 的模块加载，使加载过程不依赖主线程当前 App 实例，并确保 Worker 对应的 native 环境安装了加载器。修复后应对包内资源和缓存文件分别执行完整安装测试。

复制输入到缓存或改变 `convert2AbsFullPath` 无法修复本次的 `null.loadUasm`，因为异常发生在 native 解压调用之前。

本轮只完成诊断，没有修改正式插件或 Runtime 的行为。临时探针仅添加到生成宿主和生成 Worker，解压后强制停止，未执行资源登记或重启；验证结束后已按原始备份恢复两份生成文件，重新构建并安装原始基座。用户原有输入/结果日志保留。
