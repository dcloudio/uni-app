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
  resetUTSPluginCompileErrors,
  runByHBuilderX,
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
  resetUTSPluginCompileErrors()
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
      let showCompileProgress = false
      let needsFullSyncAfterError = false
      let pendingFiles: Set<string> | undefined
      const isVaporApp =
        options.platform === 'app' &&
        isUniAppXVapor() &&
        (isUniAppXAndroid() || isUniAppXIOS())
      const isHarmony =
        options.platform === 'app-harmony' || options.platform === 'mp-harmony'
      const isBytecodeApp =
        (options.platform === 'app' || options.platform === 'app-harmony') &&
        isUniAppXVapor() &&
        process.env.UNI_APP_X_DOM2_DYNAMIC === 'true' &&
        isNormalCompileTarget()
      const isHarmonyJsvmBytecode =
        isBytecodeApp &&
        options.platform === 'app-harmony' &&
        process.env.UNI_APP_X_HARMONY_SCRIPT_ENGINE === 'jsvm'
      const onRenderStart = isBytecodeApp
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
        } else if (event.code === 'BUNDLE_END' || event.code === 'ERROR') {
          const failed = event.code === 'ERROR'
          if (failed) {
            if (runByHBuilderX()) {
              setTimeout(() => {
                console.error(`Build failed with errors.`)
              })
            }
            // 首次成功总是全量，机器码模式沿用原有的失败恢复逻辑。
            if (isFirstEnd) return
            if (!isBytecodeApp) {
              needsFullSyncAfterError = isVaporApp
              return
            }
          }
          const cppChanged =
            (isVaporApp || isHarmony) &&
            process.env.UNI_APP_X_DOM2_CPP_CHANGED === 'true'
          if (cppChanged) {
            process.env.UNI_APP_X_DOM2_CPP_CHANGED = ''
          }
          if (isFirstEnd) {
            // 首次全量同步
            if (options.platform === 'app' || isHarmony) {
              process.env.UNI_APP_CHANGED_FILES = ''
              process.env.UNI_APP_UTS_CHANGED = ''
              process.env.UNI_APP_CHANGED_PAGES = ''
            }
            if (options.platform === 'app') {
              process.env.UNI_APP_UTS_CHANGED_FILES = ''
            }
            if (isVaporApp || isHarmony) {
              process.env.UNI_APP_X_DOM2_PAGES_JSON_CHANGED = ''
              if (process.env.UNI_APP_X_DOM2_DYNAMIC === 'true') {
                process.env.UNI_APP_X_DOM2_BYTES_CHANGED_FILES = ''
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
          if (options.platform === 'app' || isHarmony) {
            const files = process.env.UNI_APP_CHANGED_FILES
            const pages = isHarmony ? '' : process.env.UNI_APP_CHANGED_PAGES
            const utsFiles = isHarmony
              ? ''
              : process.env.UNI_APP_UTS_CHANGED_FILES || ''
            const bytes = getReportedBytesFiles()
            process.env.UNI_APP_CHANGED_PAGES = ''
            process.env.UNI_APP_CHANGED_FILES = ''
            if (!isHarmony) process.env.UNI_APP_UTS_CHANGED_FILES = ''
            if (process.env.UNI_APP_X_DOM2_DYNAMIC === 'true') {
              process.env.UNI_APP_X_DOM2_BYTES_CHANGED_FILES = ''
            }
            // FILES 无法表达页面删除，也不能和 PAGES 同时下发。鸿蒙仅 JSVM 支持字节码增量。
            const fullSync =
              needsFullSyncAfterError ||
              pagesJsonChanged ||
              cppChanged ||
              ((isHarmony || isBytecodeApp) && utsChanged) ||
              (isBytecodeApp && utsFiles && utsFiles !== '[]') ||
              (bytes && !(isVaporApp || isHarmonyJsvmBytecode)) ||
              (pages && (bytes || pendingFiles || failed))
            if (fullSync) {
              pendingFiles = undefined
              needsFullSyncAfterError = failed
              if (!failed) return output('log', M['dev.watching.end'])
              return
            }

            // iOS 原生渲染不报告 C++ 产物，应用入口变更时需要全量同步。
            const changedFiles = pages || files
            if (
              !isBytecodeApp &&
              !isHarmony &&
              changedFiles &&
              (changedFiles.includes(APP_CONFIG_SERVICE) ||
                changedFiles.includes(APP_SERVICE_FILENAME)) &&
              (isVaporApp
                ? isUniAppXIOS() &&
                  process.env.UNI_APP_X_DOM2_DYNAMIC !== 'true'
                : !utsFiles)
            ) {
              return output('log', M['dev.watching.end'])
            }
            if (pages) {
              return output(
                'log',
                M['dev.watching.end.pages'].replace('{pages}', () => pages)
              )
            }
            if (files || utsFiles || bytes || pendingFiles) {
              if (isHarmony && !isBytecodeApp) {
                return output(
                  'log',
                  M['dev.watching.end.files'].replace('{files}', () => files)
                )
              }
              const changes = collectChangedFiles(files, utsFiles, bytes)
              if (failed) {
                // 失败前已写入的产物重试时可能命中缓存，留到下次成功时一起通知。
                if (!changes) {
                  needsFullSyncAfterError = true
                } else if (changes.length) {
                  pendingFiles ??= new Set()
                  for (const file of changes) pendingFiles.add(file)
                }
                return
              }
              const pending = pendingFiles
              pendingFiles = undefined
              if (!changes) return output('log', M['dev.watching.end'])
              if (pending) {
                // 只补报仍为普通文件的产物，文件缺失或变成目录时回退全量。
                for (const file of pending) {
                  if (!isBuildOutputFile(file)) {
                    return output('log', M['dev.watching.end'])
                  }
                }
                for (const file of changes) pending.add(file)
              }
              return publishChangedFiles(
                pending ? [...pending] : changes,
                isVaporApp ? process.env.UNI_COMPILE_SNAPSHOT_DIR : undefined
              )
            }
          }
          if (failed) return
          if (
            process.env.UNI_APP_X_DOM2 === 'true' &&
            process.env.UNI_APP_X_DOM2_CPP_CHANGED !== 'true' &&
            !utsChanged &&
            !pagesJsonChanged
          ) {
            return output('log', M['uvue.dev.watching.end.empty'])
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
    process.stderr.write('Build failed with errors.\n', () => process.exit(1))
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

function isBuildOutputFile(file: string) {
  // 产物清单只包含相对路径，兼容两种路径分隔符。
  if (path.win32.parse(file).root || file.split(/[\\/]/).includes('..')) {
    return false
  }
  try {
    return fs.statSync(path.join(process.env.UNI_OUTPUT_DIR, file)).isFile()
  } catch {
    return false
  }
}

function collectChangedFiles(...lists: string[]): string[] | undefined {
  let changes: string[] | undefined
  for (const list of lists) {
    if (!list || list === '[]') continue
    try {
      const files = JSON.parse(list)
      if (
        !Array.isArray(files) ||
        !files.every((file) => typeof file === 'string' && file.length > 0)
      ) {
        return
      }
      if (changes) {
        for (const file of files) changes.push(file)
      } else {
        changes = files
      }
    } catch {
      return
    }
  }
  return changes || []
}
