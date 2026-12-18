# Size Check

用于检查最小应用发行后的 JS、CSS 体积，包含 Vue 运行时和框架，依赖工作区已构建的最新产物。

- `src` → `dist`：原有 uni-app Web VDOM 基准，保持不变。
- `vapor` → `dist-vapor`：uni-app x Web Vapor 基准，通过 `.vapor` 启用，使用 `uni build` 编译。

执行 `pnpm size` 会分进程构建两者，显示与上次本地运行相比的 Gzip 变化。首次运行只记录基准，快照存放在 `node_modules/.cache/size-check.json`，跨分支共享。修改编译器或框架源码后，先构建受影响的依赖包。本地超限只提示，成功测量后更新快照。

## CI 报告

在 GitHub Actions 中选择 `size-check`，按 `Failure` 筛选体积超限记录。运行标题包含来源提交 SHA 和构建编号，Summary 可跳转到对应的 `build-and-test` 查看完整报告。即使测试失败，已上传的体积结果仍会单独判定。未取得本次结果时会告警并跳过判定，此时请检查来源构建。

`build-and-test` 在两个独立目录执行全量构建，推送时与整次推送前的提交比较，PR 则比较目标分支提交和预合并结果。首次创建分支时只显示当前体积。Summary 列出各文件的 Gzip 体积、增量和变化率。同仓库 PR 还会更新一条 `Size report` 评论。

每个 JS 文件增长达到 1 KiB 时给出警告，达到 3 KiB 且未经确认时检查失败。按原始字节数判断，1 KiB = 1024 字节。CSS 只展示变化。缺失或为空的产物会导致 `build-and-test` 测量失败。

确认增长符合预期后，在同一 PR 中修改 [accepted-sizes.json](./accepted-sizes.json)，以报告中的文件路径为键、允许的 Gzip 总字节数为值。精确字节数见 CI 超限信息。例如：

```json
{
  "packages/size-check/dist-vapor/size-check.es.js": 63581
}
```

只有相对基准提交新增或变更的上限才生效，且仅适用于对应文件。直接推送后若检查失败，报告保留在该次运行中，后续推送使用新的提交作为基准。

两组项目内容及构建配置不同，不用于横向性能比较。Vapor 合并异步 JS 和 CSS，避免体积统计遗漏分包。功能开关的裁剪正确性另由 `uni-h5/__tests__/frameworkTreeShaking.spec.ts` 验证。

## 工作流部署

GitHub 从默认分支读取 `workflow_run`。先将 [size-limit.yml](../../.github/workflows/size-limit.yml) 同步到 `uni-app-x` 的相同路径，再在 `uni-app-vue3-dev` 启用 [build-and-test.yml](../../.github/workflows/build-and-test.yml)。两端通过产物名 `size-<run_attempt>-passed` 或 `size-<run_attempt>-exceeded` 传递结果，重跑时只读取对应轮次。

`size-check` 关联默认分支的提交。为让 PR 直接显示超限，`build-and-test` 还保留了 PR 上的 `size` 检查，超限时该检查也会失败。
