import os from 'os'
import path from 'path'
import { parse } from 'jsonc-parser'

export const getHBuilderXPluginPaths = once(() => {
  const raw = process.env.HX_PLUGIN_PATHS
  if (!raw) {
    return
  }

  const pluginPaths = JSON.parse(raw)
  if (
    !pluginPaths ||
    typeof pluginPaths !== 'object' ||
    Array.isArray(pluginPaths)
  ) {
    throw new Error('Invalid HX_PLUGIN_PATHS')
  }
  return pluginPaths as Record<string, string>
})

export function resolveHBuilderXPluginPath(
  pluginName: string,
  ...subpaths: string[]
): string | undefined {
  const pluginPaths = getHBuilderXPluginPaths()
  const mappedPath = pluginPaths?.[pluginName]
  // 缺少 key 时使用旧目录；空字符串表示显式未配置，不回退。
  const pluginPath =
    mappedPath !== undefined
      ? mappedPath
      : process.env.UNI_HBUILDERX_PLUGINS
      ? path.resolve(process.env.UNI_HBUILDERX_PLUGINS, pluginName)
      : undefined
  return pluginPath ? path.resolve(pluginPath, ...subpaths) : undefined
}

export function parseJson(jsonStr: string) {
  return parse(jsonStr)
}

export function logUTSPluginCompile(id: string, stage: 'start' | 'complete') {
  // 复用页面编译进度的行尾标记，由 HBuilderX 转为回车；完成日志不加标记。
  const suffix = stage === 'start' && runByHBuilderX() ? '\u200D' : ''
  if (process.env.UNI_HBUILDERX_LANGID === 'en') {
    const status =
      stage === 'start' ? 'compilation started' : 'compilation completed'
    console.log(`UTS plugin [${id}] ${status}${suffix}`)
    return
  }
  const status = stage === 'start' ? '开始编译' : '编译完成'
  console.log(`uts插件[${id}]${status}${suffix}`)
}

export function once<T extends (...args: any[]) => any>(
  fn: T,
  ctx: unknown = null
): T {
  let res: any
  return ((...args: any[]) => {
    if (fn) {
      res = fn.apply(ctx, args)
      fn = null as any
    }
    return res
  }) as T
}

export const runByHBuilderX = once(() => {
  return (
    (!!process.env.HX_PLUGIN_PATHS || !!process.env.UNI_HBUILDERX_PLUGINS) &&
    (!!process.env.RUN_BY_HBUILDERX || !!process.env.HX_Version)
  )
})

export const isInHBuilderX = once(() => {
  // 自动化测试传入了 HX_APP_ROOT(其实就是UNI_HBUILDERX_PLUGINS)
  if (process.env.HX_APP_ROOT) {
    process.env.UNI_HBUILDERX_PLUGINS = path.resolve(
      process.env.HX_APP_ROOT,
      'plugins'
    )
    return true
  }
  if (process.env.HX_PLUGIN_PATHS && process.env.UNI_HBUILDERX_PLUGINS) {
    return true
  }
  try {
    // eslint-disable-next-line no-restricted-globals
    const { name } = require(path.resolve(
      process.cwd(),
      '../about/package.json'
    ))
    if (name === 'about') {
      process.env.UNI_HBUILDERX_PLUGINS = path.resolve(process.cwd(), '..')
      return true
    }
  } catch (e) {
    // console.error(e)
  }
  if (process.env.HX_PLUGIN_PATHS) {
    return true
  }
  return false
})

export function resolveSourceMapPath(
  outputDir?: string,
  platform?: UniApp.PLATFORM
) {
  let dir = platform || process.env.UNI_SUB_PLATFORM || process.env.UNI_PLATFORM
  if (dir === 'app-plus') {
    dir = 'app'
  }
  return path.resolve(
    outputDir || process.env.UNI_OUTPUT_DIR,
    '../.sourcemap/' + dir
  )
}

export const isWindows = os.platform() === 'win32'
export function normalizePath(id: string): string {
  return isWindows ? id.replace(/\\/g, '/') : id
}

const missingCompilerPluginTip = '项目使用了uts插件，但未安装相应的编译器插件。'
const reportedMissingPlugins = new Set<string>()

export function resetMissingCompilerPluginTips() {
  reportedMissingPlugins.clear()
}

export function reportMissingCompilerPlugin(
  plugin?: string,
  report?: (message: string) => void
) {
  // 按待安装的扩展去重，显式传入的退出回调仍需执行。
  if (plugin && !report) {
    if (reportedMissingPlugins.has(plugin)) return
    reportedMissingPlugins.add(plugin)
  }
  report ??= console.error
  report(
    plugin && process.env.HX_Version
      ? `${missingCompilerPluginTip}\n%HXRunUniAPPPluginName%${plugin}%HXRunUniAPPPluginName%`
      : missingCompilerPluginTip
  )
}

export function createMissingCompilerPluginError() {
  // 查找编译器时已输出缺失提示。
  return Object.assign(new Error(missingCompilerPluginTip), {
    customPrint: () => {},
  })
}

export function isUTSCloudCompiler() {
  return process.env.UNI_UTS_COMPILER_TYPE === 'cloud'
}
