## 1.1.0 (2026-12-30)
- 破坏性变更：移除 `readonly`、`full`、`letterSpacing` 属性及相关平台宽度补偿逻辑。`readonly` 由 `editable` 替代（默认只读），`full` 由 `showBackStar` 替代（仅只读生效），星间距/字号统一通过外部样式类控制。
- 新增 `editable`（默认 false）：单层 5 个等宽星格，整数评分；支持触摸拖动预览、松手提交，Web PC 端支持鼠标悬停预览、点击提交与键盘方向键调整；触屏 `200×40` 容器与 `40×40` 星格由内联样式锁定，PC 不设高度与宽度、由文字与外部样式自然撑开。
- 新增 `showBackStar`（默认 false）：只读模式下是否显示背景灰星，为 true 时支持小数展示；默认单层亮星性能更高但不支持小数。
- 新增 `backStarPlain`、`disable`、`starBackClass` 属性；`modelValue` 作为主绑定属性并支持 `v-model`，内部取值优先级为 `modelValue ?? value`。
- 废弃 `value`、`plain`、`starClass` 属性，保留为兼容别名并在 JSDoc 标注 `@deprecated`。
- 触屏星格间距内联锁定，外部字间距/边距不再影响触屏布局；PC 端外部 `starBackClass`/`starActiveClass` 需保持同字号与对称水平间距。
- 只读模式不再内置默认 `font-size`，字号继承父级或由外部样式类设置。
- 更新只读双层小数裁剪实现，移除 `letterSpacing` 平台宽度计算分支。
- 修复小程序端 `editable` 模式点击/触摸无法触发评分变化的问题（改用元素 ref 异步测量容器位置）。
## 1.0.2 (2026-11-05)
- 新增letter-spacing组件属性，用于解决非Android平台通过class设置字间距时上层亮星位置不准的问题。不再推荐使用class设置字间距
- 修复偏移布局下点击评分不准确
- 废弃starStyle 和 starActiveStyle
## 1.0.1（2026-05-11）
- 修复 starClass 和 starActiveClass 设置不生效的问题
## 1.0.0（2026-05-07）
- 支持 uni-rate 组件
