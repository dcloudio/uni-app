import fs from 'fs'
import path from 'path'
import colors from 'picocolors'
import { extend } from '@vue/shared'
import { type BuildOptions, type ServerOptions, createLogger } from 'vite'
import {
  APP_CONFIG_SERVICE,
  APP_SERVICE_FILENAME,
  M,
  hasUTSPluginCompileErrors,
  isInHBuilderX,
  isNormalCompileTarget,
  isUniAppXAndroid,
  isUniAppXAndroidNative,
  isUniAppXIOS,
  isUniAppXVapor,
  output,
  runByHBuilderX,
  setUTSPluginErrorHandler,
} from '@dcloudio/uni-cli-shared'
import type { CliOptions } from '.'
import { build, buildSSR } from './build'
import { publishChangedFiles } from './compileSnapshot'
import { createSSRServer, createServer } from './server'
import {
  type PLATFORM,
  initEnv,
  printStartupDuration,
  showRunPrompt,
} from './utils'
import { initEasycom } from '../utils/easycom'
import { runUVueAndroidBuild, runUVueAndroidDev } from './uvue'
import type { FSWatcher } from 'chokidar'
import type { RollupWatcherEvent } from 'rollup'
import { initLogger } from '../configResolved'

export async function runDev(options: CliOptions & ServerOptions) {
  // Windows 上旧版 Chokidar 的原生监听可能占用目录，导致重命名失败。Chokidar v6 可修复已复现的问题，
  // 但 Vite 内置了旧版 Chokidar，此前通过默认启用轮询临时规避。
  // 项目文件较多时，轮询会在空闲时持续占用 CPU（#35068），因此改为按需启用：
  // 遇到目录占用时，可在启动 IDE 或 CLI 前设置 CHOKIDAR_USEPOLLING=1。
  // if (process.platform === 'win32') {
  //   process.env.CHOKIDAR_USEPOLLING ??= '1'
  // }
  extend(options, {
    watch: {},
  })
  if (process.env.UNI_MINIMIZE === 'true') {
    ;(options as BuildOptions).minify = true
  }
  setUTSPluginErrorHandler()
  initEnv('dev', options)
  if (isUniAppXAndroidNative()) {
    return runUVueAndroidDev(options)
  }
  const createLogger = await import('vite').then(
    ({ createLogger }) => createLogger
  )
  try {
    if (options.platform === 'h5') {
      const server = await (options.ssr
        ? createSSRServer(options)
        : createServer(options))
      initEasycom(server.watcher as FSWatcher)
    } else {
      initEasycom()
      let isFirstStart = true
      let isFirstEnd = true
      if (
        isNormalCompileTarget() &&
        (process.env.UNI_UTS_PLATFORM === 'app-android' ||
          process.env.UNI_UTS_PLATFORM === 'app-ios') &&
        !(isUniAppXAndroid() && !isUniAppXVapor())
      ) {
        setUTSPluginErrorHandler((error) => {
          // 首次项目编译成功前统一汇总，之后的热更新失败直接中断。
          if (!isFirstEnd) throw error
        })
      }
      let showCompileProgress = false
      let needsFullSyncAfterError = false
      const isVaporApp =
        options.platform === 'app' &&
        isUniAppXVapor() &&
        (isUniAppXAndroid() || isUniAppXIOS())
      const onRenderStart =
        (options.platform === 'app' || options.platform === 'app-harmony') &&
        isUniAppXVapor() &&
        process.env.UNI_APP_X_DOM2_DYNAMIC === 'true' &&
        isNormalCompileTarget()
          ? () => {
              if (showCompileProgress) {
                showCompileProgress = false
                console.log(M['dev.watching.rendering'])
              }
            }
          : undefined
      const onBuildEvent = async (event: RollupWatcherEvent) => {
        if (event.code === 'BUNDLE_START') {
          // 首轮与重试共用 watcher 的构建开始事件判定。
          showCompileProgress = isFirstStart
          if (isFirstStart) {
            isFirstStart = false
            return
          }
          // 启动首轮保留清理标记，第二轮开始在加载 UTS 插件前恢复缓存判断。
          // 首轮失败后的重试也走这里，允许复用有效的云端缓存。
          if (process.env.HX_IS_CLEAN_CACHE === 'true') {
            process.env.HX_IS_CLEAN_CACHE = 'false'
          }
          output('log', M['dev.watching.start'])
        } else if (event.code === 'BUNDLE_END') {
          const recoveringFromError = needsFullSyncAfterError
          needsFullSyncAfterError = false
          const cppChanged =
            isVaporApp && process.env.UNI_APP_X_DOM2_CPP_CHANGED === 'true'
          if (cppChanged) {
            process.env.UNI_APP_X_DOM2_CPP_CHANGED = ''
          }
          if (isFirstEnd) {
            // 首次全量同步
            if (
              options.platform === 'app' ||
              options.platform === 'app-harmony' ||
              options.platform === 'mp-harmony'
            ) {
              process.env.UNI_APP_CHANGED_FILES = ''
              process.env.UNI_APP_UTS_CHANGED = ''
            }
            if (options.platform === 'app') {
              process.env.UNI_APP_CHANGED_PAGES = ''
              process.env.UNI_APP_UTS_CHANGED_FILES = ''
              if (isVaporApp) {
                process.env.UNI_APP_X_DOM2_PAGES_JSON_CHANGED = ''
                if (process.env.UNI_APP_X_DOM2_DYNAMIC === 'true') {
                  process.env.UNI_APP_X_DOM2_BYTES_CHANGED_FILES = ''
                }
              }
            }
            isFirstEnd = false
            output(
              'log',
              hasUTSPluginCompileErrors()
                ? M['dev.watching.end'].replace(
                    'Build complete.',
                    'Build complete. UTS plugin compilation completed with errors.'
                  )
                : M['dev.watching.end']
            )
            showRunPrompt(options.platform as PLATFORM)
            printStartupDuration(createLogger(options.logLevel), false)
            if (process.env.UNI_UTS_ERRORS) {
              console.error(process.env.UNI_UTS_ERRORS)
            }
            if (process.env.UNI_UTS_TIPS) {
              console.warn(process.env.UNI_UTS_TIPS)
            }
            await stopProfiler((message) =>
              createLogger(options.logLevel).info(message)
            )
            return
          }
          const utsChanged = process.env.UNI_APP_UTS_CHANGED === 'true'
          process.env.UNI_APP_UTS_CHANGED = ''
          const pagesJsonChanged =
            process.env.UNI_APP_X_DOM2_PAGES_JSON_CHANGED === 'true'
          process.env.UNI_APP_X_DOM2_PAGES_JSON_CHANGED = ''
          let changedFiles = ''
          let hasBytesFiles = false
          if (options.platform === 'app') {
            const files = process.env.UNI_APP_CHANGED_FILES
            const pages = process.env.UNI_APP_CHANGED_PAGES
            const utsFiles = process.env.UNI_APP_UTS_CHANGED_FILES
            const bytes = getReportedBytesFiles()
            hasBytesFiles = !!bytes
            changedFiles = pages || files
            process.env.UNI_APP_CHANGED_PAGES = ''
            process.env.UNI_APP_CHANGED_FILES = ''
            process.env.UNI_APP_UTS_CHANGED_FILES = ''
            if (process.env.UNI_APP_X_DOM2_DYNAMIC === 'true') {
              process.env.UNI_APP_X_DOM2_BYTES_CHANGED_FILES = ''
            }
            // 修改 pages.json 可能移除页面产物，增量列表无法表达删除。
            if (
              recoveringFromError ||
              pagesJsonChanged ||
              cppChanged ||
              (hasBytesFiles && (!isVaporApp || pages))
            ) {
              return output('log', M['dev.watching.end'])
            }

            // iOS 原生渲染不报告 C++ 产物，应用入口变更时需要全量同步。
            const hasAppService =
              changedFiles &&
              (changedFiles.includes(APP_CONFIG_SERVICE) ||
                changedFiles.includes(APP_SERVICE_FILENAME))
            if (
              hasAppService &&
              (isVaporApp
                ? isUniAppXIOS() &&
                  process.env.UNI_APP_X_DOM2_DYNAMIC !== 'true'
                : !utsFiles)
            ) {
              return output('log', M['dev.watching.end'])
            }
            if (changedFiles || utsFiles || hasBytesFiles) {
              if (pages) {
                return output(
                  'log',
                  M['dev.watching.end.pages'].replace('{pages}', changedFiles)
                )
              }
              const bytesFiles = bytes ? parseBytesFiles(bytes) : []
              if (hasBytesFiles && !bytesFiles.length) {
                return output('log', M['dev.watching.end'])
              }
              const incrementalFiles: string[] = JSON.parse(
                changedFiles || '[]'
              ).concat(JSON.parse(utsFiles || '[]'), bytesFiles)
              return publishChangedFiles(
                incrementalFiles,
                isVaporApp ? process.env.UNI_COMPILE_SNAPSHOT_DIR : undefined
              )
            }
          } else if (
            options.platform === 'app-harmony' ||
            options.platform === 'mp-harmony'
          ) {
            hasBytesFiles = !!getReportedBytesFiles()
            // 动态化且没有uts插件变更时，输出变更文件列表
            if (
              process.env.UNI_APP_X_DOM2_DYNAMIC === 'true' &&
              !utsChanged &&
              !hasBytesFiles
            ) {
              const changed: string[] = []
              const files = process.env.UNI_APP_CHANGED_FILES
              process.env.UNI_APP_CHANGED_PAGES = ''
              if (files) {
                try {
                  changed.push(...JSON.parse(files))
                } catch {}
              }
              // 鸿蒙平台暂不启用 bytes 文件热更新。
              process.env.UNI_APP_X_DOM2_BYTES_CHANGED_FILES = ''
              if (!pagesJsonChanged && changed.length) {
                return output(
                  'log',
                  M['dev.watching.end.files'].replace(
                    '{files}',
                    JSON.stringify(changed)
                  )
                )
              }
            }
            // 鸿蒙平台cpp/uts插件变更需要整体编译
            if (
              process.env.UNI_APP_X_DOM2_CPP_CHANGED !== 'true' &&
              !utsChanged &&
              !hasBytesFiles
            ) {
              const files = process.env.UNI_APP_CHANGED_FILES
              process.env.UNI_APP_CHANGED_FILES = ''
              if (!pagesJsonChanged && files) {
                return output(
                  'log',
                  M['dev.watching.end.files'].replace('{files}', files)
                )
              }
            }
          }
          // dom2 下仅 cpp/uts插件 变更需要整体编译
          // 如果有changedFiles就增量输出，否则就不要输出，而是打印无变更，静态资源走额外的全量同步
          // 之前之所以没有增量就全量同步，是为了兼容性，怕出意外。
          if (process.env.UNI_APP_X_DOM2 === 'true') {
            if (
              process.env.UNI_APP_X_DOM2_CPP_CHANGED === 'true' ||
              utsChanged ||
              pagesJsonChanged
            ) {
              return output('log', M['dev.watching.end'])
            }
            // 没有cpp/uts插件变更，且没有增量js/bytes文件变更，就输出无变更
            if (!changedFiles && !hasBytesFiles) {
              return output('log', M['uvue.dev.watching.end.empty'])
            }
          }
          return output('log', M['dev.watching.end'])
        } else if (event.code === 'END') {
          // 重要：1.0 的APP端是自实现的AppWatcher，它是不会触发END事件的，这里边的逻辑只有非1.0的APP端会触发
          if (process.env.UNI_AUTOMATOR_WS_ENDPOINT) {
            setTimeout(() => {
              output('log', M['build.failed'])
              process.exit(0)
            }, 2000)
          }
        } else if (event.code === 'ERROR') {
          // 失败的编译可能已经写入产物，重试时这些文件可能命中缓存。
          needsFullSyncAfterError = isVaporApp
          if (runByHBuilderX()) {
            setTimeout(() => {
              console.error(`Build failed with errors.`)
            })
          }
        }
      }
      await build(options, onBuildEvent, onRenderStart)
    }
  } catch (e: any) {
    if (options.platform === 'h5') {
      console.error(`error when starting dev server:\n${e.stack || e}`)
    } else {
      console.error(`error during build:\n${e.stack || e}`)
    }
    process.exit(1)
  }
}

export async function runBuild(options: CliOptions & BuildOptions) {
  setUTSPluginErrorHandler()
  initEnv('build', options)
  if (isUniAppXAndroidNative()) {
    return runUVueAndroidBuild(options)
  }
  try {
    await (options.ssr && options.platform === 'h5'
      ? buildSSR(options)
      : build(options))
    await stopProfiler((message) =>
      createLogger(options.logLevel).info(message)
    )
    console.log(M['build.done'])
    if (options.platform !== 'h5') {
      showRunPrompt(options.platform as PLATFORM)
    }
    // 开发者可能用了三方插件，三方插件有可能阻止退出，导致HBuilderX打包状态识别不正确
    if (
      isInHBuilderX() ||
      /* 需要排查为什么ext-api编译时没有自动结束 */ process.env
        .UNI_COMPILE_TARGET === 'ext-api'
    ) {
      process.exit(0)
    }
  } catch (e: any) {
    if (isInHBuilderX()) {
      initLogger({
        logger: createLogger(options.logLevel),
      }).error(e.message || e)
    } else {
      console.error(e.message || e)
    }
    console.error(`Build failed with errors.`)
    process.exit(1)
  }
}

let profileSession = global.__vite_profile_session

let profileCount = 0

export const stopProfiler = (
  log: (message: string) => void
): void | Promise<void> => {
  if (!profileSession) return
  return new Promise((res, rej) => {
    profileSession!.post('Profiler.stop', (err: any, result: any) => {
      // Write profile to disk, upload, etc.
      if (!err) {
        const outPath = path.resolve(
          process.env.UNI_INPUT_DIR,
          `./profile-${profileCount++}.cpuprofile`
        )
        fs.writeFileSync(outPath, JSON.stringify(result.profile))
        log(
          colors.yellow(
            `CPU profile written to ${colors.white(colors.dim(outPath))}`
          )
        )
        profileSession = undefined
        res()
      } else {
        rej(err)
      }
    })
  })
}

function getReportedBytesFiles() {
  const files =
    process.env.UNI_APP_X_DOM2_DYNAMIC === 'true'
      ? process.env.UNI_APP_X_DOM2_BYTES_CHANGED_FILES
      : ''
  return files === '[]' ? '' : files
}

function parseBytesFiles(files: string): string[] {
  try {
    const parsed = JSON.parse(files)
    return Array.isArray(parsed) &&
      parsed.every((file) => typeof file === 'string' && file.length > 0)
      ? parsed
      : []
  } catch {
    return []
  }
}
