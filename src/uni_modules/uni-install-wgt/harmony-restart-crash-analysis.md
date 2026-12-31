# Harmony setAppPath / restart 白屏与闪退定位

分析日期：2026-12-16。范围：附件中的三份崩溃日志、当前 Harmony Runtime 源码、当前测试 WGT，以及同一模拟器上的对照实验。

## 已确认的根因

**旧 JSVM 销毁后，ArkTS 宿主的全局 console 仍调用旧 JSVM 的日志发送函数。新 WGT 启动打印日志时，回调桥检测到旧 Runtime 已销毁并抛错，阻断挂载；随后 onHide 打印日志再次触发同一错误，最终进程因未处理异常退出。**

这里的“Runtime 已销毁”指日志发送函数所属的旧 JSVM，不能据此认定新 JSVM 被提前销毁。

`setAppPath` 已成功登记路径，新 App 也已选中新资源。当前证据足以解释本轮白屏与闪退，没有证据将这三次故障归因于 WGT 与 Runtime 版本不匹配。

## 1. 三份附件日志一致

附件目录：`/Users/zhongyili/Desktop/install-wgt-log/`。下表为各文件的一基行号。

| 日志文件末尾 | setAppPath 返回 0 | mount 阶段 uni-console 错误 | 重启后读到 2.1.7 / 新路径 | RuntimeError 退出 |
| --- | ---: | ---: | ---: | ---: |
| `20261216172058030.log` | 339 | 528 | 591 | 793 |
| `20261216172128009.log` | 322 | 511 | 574 | 793 |
| `20261216172133774.log` | 761 | 951 | 1015 | 1144 |

以 [17:21:28 日志](/Users/zhongyili/Desktop/install-wgt-log/jscrash-uni.app.UNICF467B8-20020076-20261216172128009.log:291) 为例：

```text
17:21:13.078 setAppPath-call
  appId      = __UNI__CF467B8
  versionName = 2.1.7
  resourcePath = /data/storage/el2/base/files/uni-app-x/apps/__UNI__CF467B8/d6036bfbf9808dde3b6b61084a3ab8a9/www
17:21:13.098 setAppPath-result result=0
17:21:13.167 Error: The JSVM runtime has been destroyed
  uni-console.ts → UniAppJSRuntime.log → runJavaScript → mount → mountRuntime
17:21:14.100 after-install-1s：versionName=2.1.7，resourcePath 为上述新路径
17:21:27.989 onHide 路径再次出现相同 console 错误
17:21:28.009 is about to exit due to RuntimeError
```

该日志 292–306 行还确认目标目录及 `manifest.json`、`app-config.js`、`app-service.js` 均存在，manifest 的 appId / 版本与参数一致。白屏前首次错误见 [510 行](/Users/zhongyili/Desktop/install-wgt-log/jscrash-uni.app.UNICF467B8-20020076-20261216172128009.log:510)；后台触发见 [674 行](/Users/zhongyili/Desktop/install-wgt-log/jscrash-uni.app.UNICF467B8-20020076-20261216172128009.log:674)。

## 2. 源码闭环

### 2.1 开发资源把 JSVM 函数存到进程级 console 模块

[uni-console.ts](/Volumes/extstore/newCode/dom2-playground/harmony/sdkJsvm/src/main/ets/runtime/uni-console.ts:5)：

- 第 5 行的 `sendConsoleMessages` 是 ArkTS 模块级变量。
- 第 25–37 行改写宿主 `console.log/warn/error/info/debug`，每次日志都执行 `sendConsoleMessages([message])`。
- 第 47–49 行将传入函数保存到上述变量并立即改写 console。
- 第 54 行将接口存到 `__UniConsole`。
- 第 40–43 行的 `restoreConsole()` 只恢复方法，没有清空保存的发送函数。

实际开发基线的 [app-service.js](/Volumes/extstore/uts/uni-module-install-wgt/unpackage/dist/dev/app-harmony/entry/src/main/resources/resfile/uni-app-x/apps/__UNI__CF467B8/www/app-service.js:542) 执行：

```js
UTSProxyObject.invokeSync('__UniConsole', 'setSendConsoleMessages', [[sendConsoleMessages], []])
```

其第 631–640 行在调试通道初始化时调用 `rewriteConsole()`，第 707 行启动初始化。传入函数在旧 App 的 JSVM 内创建，宿主保存的是通往该 JSVM 的桥接回调。

### 2.2 restart 销毁旧 JSVM，没有解除 console 的旧回调

[JSVM UniNativeApp.ets](/Volumes/extstore/newCode/dom2-playground/harmony/sdkJsvm/src/main/ets/runtime/UniNativeApp.ets:26)：

- `restart()` 用 `setTimeout` 延后执行 `quit()`，然后 `openUniApp()`。
- `disposeRuntime()` 第 84–88 行调用旧 `runtime.destroy()`。

[UniAppJSRuntime.ets](/Volumes/extstore/newCode/dom2-playground/harmony/sdkJsvm/src/main/ets/runtime/UniAppJSRuntime.ets:177) 的 `destroy()` 清理事件桥、NativeAppBridge、inspector 定时器，并调用 `JSRuntime.destroy(runtimeId)`；其中没有恢复 console 或清理其发送函数的处理。

因此 ArkTS 模块与宿主 console 活得比旧 JSVM 更久，旧函数仍可被调用。

### 2.3 新 WGT 不注册调试日志发送函数，启动日志进入旧回调

检查当前两份测试包的 `www/app-service.js`：

| 包 | app-service.js 字节数 | setSendConsoleMessages 出现次数 | initRuntimeSocketService(); 出现次数 |
| --- | ---: | ---: | ---: |
| `static/app-harmony/__UNI__CF467B8_216.wgt` | 141318 | 0 | 0 |
| `static/app-harmony/__UNI__CF467B8_217.wgt` | 141316 | 0 | 0 |

这两份发布资源不会覆盖旧发送函数。它们都保留 `App Launch` / `App Hide` 日志，与 [App.uvue](/Volumes/extstore/uts/uni-module-install-wgt/App.uvue:6) 一致。

[UniAppJSRuntime.ets 第 94–99 行](/Volumes/extstore/newCode/dom2-playground/harmony/sdkJsvm/src/main/ets/runtime/UniAppJSRuntime.ets:94) 将新 JSVM 的 `uniconsole` 转发到宿主当前的 `console`，没有捕获一份独立的原始 console。于是调用链为：

```text
新 JSVM：mount / onLaunch / console.log('App Launch')
  → framework console wrapper
  → 新 Runtime 的 uniconsole.log
  → ArkTS 全局 console.log（仍是旧开发资源改写后的版本）
  → 旧 sendConsoleMessages 的 JSVM 回调
  → RUNTIME_DESTROYED
```

实际 SDK framework 的 `uni-app-x-framework-vapor-harmony-dev.js` 第 16911 行调用 `ON_LAUNCH`，第 25744 行调用 `uniconsole`；与附件错误栈一致。

### 2.4 native 桥明确解释了错误及包装方式

[value_bridge.cpp](/Volumes/extstore/newCode/dom2-playground/harmony/JSRuntime/src/main/cpp/value_bridge.cpp:147) 中 `JsvmFunctionCallback` 第 153–155 行：

```cpp
if (!runtime || context->ref == nullptr || runtime->destroyRequested || runtime->finalized) {
    napi_throw_error(env, "RUNTIME_DESTROYED", "The JSVM runtime has been destroyed");
    return nullptr;
}
```

第 190–196 行在 JSVM 回调执行失败时将异常包装成 `JSVM_CALLBACK_ERROR`。因此日志中两个错误码可以来自同一条嵌套调用链。

### 2.5 白屏后，onHide 和异常上报继续调用受污染的 console

[公共 UniNativeApp.ets](/Volumes/extstore/newCode/dom2-playground/harmony/sdk/src/main/ets/runtime/UniNativeApp.ets:394) 的 `setMinimized()` 发出 `onHide`。framework 第 17358 行调用 App 的 `ON_HIDE`，本项目随后打印 `App Hide`，再次进入上述旧回调。

附件 674–710 行先出现 `uni-console → log → NativeAppBridge → emit → setMinimized`，再出现 framework `console.error → handleError` 的二次异常。公共 Runtime 的 [错误观察器](/Volumes/extstore/newCode/dom2-playground/harmony/sdk/src/main/ets/runtime/UniNativeApp.ets:277) 也使用 `console.error`；附件 865 行及后续记录其上报过程再次失败。

**不能仅凭顶层 NativeAppBridge 栈，就判断为旧 App 的 onHide 监听没有移除。** 当前 [NativeAppBridge](/Volumes/extstore/newCode/dom2-playground/harmony/sdkJsvm/src/main/ets/runtime/NativeAppBridge.ets:457) 已有 lifetime 检查和解除监听机制。此处日志已经进一步定位到 console 的旧发送函数。

## 3. setAppPath 与资源选择的实现依据

[wgt.ets](/Volumes/extstore/newCode/dom2-playground/harmony/sdk/src/main/ets/runtime/UTSHarmony/wgt.ets:29) 校验 appId、版本、目录格式、manifest 后，执行 `saveWgtResourcePath()`，成功返回 `0`。它不立即改变当前 App 的 `resourcePath`，所以刚设置后还显示旧版本属于该实现的正常行为。

[io.ets](/Volumes/extstore/newCode/dom2-playground/harmony/sdk/src/main/ets/runtime/helper/io.ets:129) 将新路径写入 `uni_app_wgt_resources` 并同步 flush；第 147–161 行在下次资源选择时取出存在的目录；第 169 行起选择并校验资源。公共 App 构造阶段根据该结果读取 manifest。

附件在重启后 1 秒、3 秒均报告新版本和新目录，证明路径登记与新 App 的资源选择已发生。它不代表页面挂载成功；挂载仍会被 console 异常中断。

## 4. 实际验证

### 4.1 源码隔离测试

使用真实 `uni-console.ts`、formatter、`UniAppJSRuntime.ets` 转译后运行，模拟 native Runtime 存活状态和 `value_bridge.cpp` 的销毁检查。3 项通过：

1. 旧 Runtime destroy 后，保留下来的 console sender 导致启动、隐藏及错误日志抛 `RUNTIME_DESTROYED`。
2. destroy 前调用 `restoreConsole()`，相同日志调用成功。
3. 显式注册新 sender 后，调用成功。

测试脚本：[harmony-wgt-console-lifecycle.test.cjs](/private/tmp/harmony-wgt-console-lifecycle.test.cjs)。执行命令：`node --test /private/tmp/harmony-wgt-console-lifecycle.test.cjs`。这组测试验证代码生命周期，native 检查为模拟；下述模拟器实验验证实际 SDK 行为。

### 4.2 同一模拟器、同一 WGT 的成对实验

设备：`127.0.0.1:5555`。AppId：`__UNI__CF467B8`。基础资源 2.1.6，更新资源 2.1.7。

WGT：`static/app-harmony/__UNI__CF467B8_217.wgt`；SHA-256：`66646a3f195bc550ec88207edc572686bda4b1c70dc33a3b452d51b82855accb`。

为避免改动正式 Runtime，临时在生成宿主中注册其子类，唯一行为调整是在旧 `disposeRuntime()` 的 `super` 调用之前执行：

```ets
this.getRuntime()?.runJavaScript("UTSProxyObject.invokeSync('__UniConsole', 'restoreConsole', [[], []])")
```

另用 hilog 记录挂载结果。安装插件、WGT 和正式 Runtime 代码没有为该实验修改。

| 条件 | 安装后 restart | 切后台 / 恢复前台 |
| --- | --- | --- |
| 销毁前恢复宿主 console | 19:25:02 新 hash/www 挂载成功；页面显示 appVersion / appWgtVersion 均为 2.1.7 | 同一 PID 14799 正常打印 App Hide、App Show |
| 移除上述临时代码，重新构建并安装原始宿主 | 19:30:47 setAppPath 返回 0；mount 再现 uni-console 错误；实际截图白屏 | 19:31:44 再现 JSVM_CALLBACK_ERROR，AppKit 明确记录 RuntimeError 退出 |

验证材料：

- [恢复 console 的进程日志](/private/tmp/install-wgt-console-ab-process.log)
- [正常显示 2.1.7 的截图](/private/tmp/install-wgt-console-ab.jpeg)
- [原始宿主白屏截图](/private/tmp/install-wgt-console-baseline.jpeg)
- [原始宿主后台崩溃日志](/private/tmp/install-wgt-console-baseline-process.log)

宿主临时代码已从备份恢复，使用 `--no-incremental` 重新构建成功，并安装回原始基座；Runtime 仓库未留下源码改动。本轮模拟器对照覆盖了附件中的启动和 onHide 故障链，未代替其他设备及发布场景的完整回归。

## 5. 另一个已观察到的资源回退现象

附件第二份日志 99–106 行显示：上次保存的 hash/www 目录不存在，而本次执行的是基础 www，版本回到 2.1.6。[getPrivateDir()](/Volumes/extstore/newCode/dom2-playground/harmony/sdk/src/main/ets/runtime/helper/io.ets:147) 对保存路径做存在性检查，缺失就回退，代码能解释为何旧版本重新出现。

但这些附件没有记录删除操作，不能据此确定是 HMR、重新安装、安装插件清理还是其他流程删除了目录。该现象应单独追踪，不能用来替代上述已验证的同进程 restart 白屏根因。

## 6. 修复应落在 Runtime 的生命周期管理

1. 将 console sender 与创建它的 Runtime 关联，在该 Runtime 销毁前恢复宿主 console，并解除对旧 sender 的引用。
2. 清理应校验所属 Runtime，避免旧实例的延迟清理覆盖新实例刚注册的 sender。
3. Runtime 错误报告保留可靠的原始 console / 原生日志出口，避免上报异常再次进入业务 JSVM 回调。
4. 对照实验中的 `restoreConsole()` 调用只用于验证根因；正式修复应在 Runtime 内直接管理生命周期。

只捕获并忽略 `RUNTIME_DESTROYED`，或删除 App.uvue 的日志，都没有修复进程级 console 保存失效回调的问题。正式改动后应覆盖开发资源到发布 WGT、连续 restart、onHide/onShow、异常上报及多 Runtime 所有权场景。
