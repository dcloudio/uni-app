import os from 'os'
import fs from 'fs'
import path from 'path'
import type { SourcemapPathTransformOption } from 'rollup'
import type { Plugin, ResolvedConfig, ServerOptions } from 'vite'
import { extend, hasOwn, isPlainObject } from '@vue/shared'
import {
  PREPROCESS_EXCLUDE,
  getDevServerOptions,
  getWorkersRootDirs,
  initPostcssPlugin,
  isInHBuilderX,
  isSsr,
  isUniAppXWebVapor,
  normalizePath,
  parseManifestJsonOnce,
  parseRpx2UnitOnce,
  resolveMainPathOnce,
  runByHBuilderX,
  withSourcemap,
} from '@dcloudio/uni-cli-shared'
import type { InputPlaceholderClassNames } from '@dcloudio/uni-shared'
import { createDefine } from '../utils'
import type { createInputPlaceholderClasses } from './inputPlaceholderClasses'
import { esbuildPrePlugin } from './esbuild/esbuildPrePlugin'
import {
  external,
  getSsrExternalModules,
  getWebVaporSsrExternalModules,
  webVaporSsrNoExternal,
} from './configureServer/ssr'

export interface ManifestBasicSslOptions {
  // 对应 @vitejs/plugin-basic-ssl 的证书名称配置
  name?: string
  // 对应 @vitejs/plugin-basic-ssl 的自定义域名列表配置
  domains?: string[]
  // 对应 @vitejs/plugin-basic-ssl 的证书缓存目录配置
  certDir?: string
}

type ManifestServerOptions = ServerOptions & {
  https?: ServerOptions['https'] | true
  // manifest.json 中允许额外声明 basic-ssl 的简化配置。
  basicSsl?: ManifestBasicSslOptions
}

export function createConfig(options: {
  resolvedConfig: ResolvedConfig | null
  getInputPlaceholderClasses?: () => InputPlaceholderClassNames
  getInputPlaceholderStyleRecorder?: ReturnType<
    typeof createInputPlaceholderClasses
  >['getStyleRecorder']
}): Plugin['config'] {
  return function config(config, env) {
    const inputDir = process.env.UNI_INPUT_DIR
    if (isInHBuilderX()) {
      if (!fs.existsSync(path.resolve(inputDir, 'index.html'))) {
        console.error(`请确认您的项目模板是否支持vue3：根目录缺少 index.html`)
        process.exit()
      }
    }

    // 先对 manifest 中的 devServer 做一次清洗，避免把自定义字段直接透传给 Vite。
    const { server: manifestServer } = resolveManifestServerOptions(inputDir)
    const server: ServerOptions = {
      hmr: process.env.UNI_AUTOMATOR_WS_ENDPOINT
        ? false
        : {
            // mac 内置浏览器版本较低不支持 globalThis，而 overlay 使用了 globalThis
            overlay:
              os.platform() !== 'win32'
                ? process.env.UNI_H5_BROWSER !== 'builtin'
                : true,
          },
      fs: { strict: false },
      watch: {
        ignored: [
          '**/uniCloud-aliyun/**',
          '**/uniCloud-tcb/**',
          '**/uniCloud-alipay/**',
          '**/uniCloud-dcloud/**',
          '**/uni_modules/uniCloud/**',
          '**/__snapshots__/**',
          normalizePath(path.join(inputDir, 'unpackage/**')),
          normalizePath(path.join(inputDir, 'dist/**')),
        ],
      },
      ...(manifestServer as ServerOptions),
    }

    if (runByHBuilderX()) {
      // 仅在 HBuilderX 中运行时，将 host 设置为 true，cli 项目命令行运行需要自行开启 --host 参数
      server.host = true
    }

    if ((server.port as unknown as string) === '') {
      delete server.port
    }

    const { server: userServer } = config
    if (userServer) {
      if (hasOwn(userServer, 'host')) {
        server.host = userServer.host
      }
      if (hasOwn(userServer, 'fs')) {
        extend(server.fs!, userServer.fs)
      }
      if (hasOwn(userServer, 'watch')) {
        extend(server.watch!, userServer.watch)
      }
    }

    let sourcemapPathTransform: SourcemapPathTransformOption | undefined =
      undefined
    const ssr = isSsr(env.command, config)
    const bundleWebVaporSsr =
      ssr && env.command === 'build' && isUniAppXWebVapor()
    const ssrExternal = ssr
      ? bundleWebVaporSsr
        ? getWebVaporSsrExternalModules()
        : getSsrExternalModules()
      : external
    if (
      // 仅在 uni-app-x 模式下，且非开发模式，且需要 sourcemap 时，才进行 sourcemap 路径转换
      process.env.UNI_APP_X === 'true' &&
      process.env.NODE_ENV !== 'development' &&
      withSourcemap(config)
    ) {
      sourcemapPathTransform = transformSourcemapPath
    }
    return {
      legacy: {
        // 目前先使用旧模式
        proxySsrExternalModules: true,
      },
      css: {
        postcss: {
          plugins: initPostcssPlugin({
            uniApp: {
              ...parseRpx2UnitOnce(inputDir, process.env.UNI_PLATFORM),
              getInputPlaceholderClasses: options.getInputPlaceholderClasses,
              getInputPlaceholderStyleRecorder:
                options.getInputPlaceholderStyleRecorder,
            },
          }),
        },
      },
      optimizeDeps: {
        entries: resolveMainPathOnce(inputDir),
        exclude: external,
        esbuildOptions: {
          plugins: [esbuildPrePlugin({ exclude: PREPROCESS_EXCLUDE })],
        },
      },
      define: createDefine(env.command, config),
      server,
      ssr: {
        external: ssrExternal,
        ...(bundleWebVaporSsr ? { noExternal: webVaporSsrNoExternal } : {}),
      },
      build: {
        target:
          process.env.UNI_APP_X === 'true'
            ? ['es2015', 'edge79', 'firefox62', 'chrome64', 'safari11.1']
            : undefined,
        rollupOptions: {
          // resolveSSRExternal 会判定package.json，hbx 工程可能没有，通过 rollup 来配置
          external: ssr ? ssrExternal : [],
          output: {
            sourcemapPathTransform,
            chunkFileNames(chunkInfo) {
              const hash =
                // 为了测试额外加的逻辑，避免因为环境不一致导致hash有变化
                process.env.UNI_WEB_DISABLE_CHUNK_HASH === 'true'
                  ? ''
                  : '.[hash]'
              const { assetsDir } = options.resolvedConfig!.build
              if (chunkInfo.facadeModuleId) {
                const dirname = normalizePath(
                  path.relative(
                    inputDir,
                    path.dirname(chunkInfo.facadeModuleId)
                  )
                )
                if (dirname) {
                  // 保留workers的目录结构，目前不支持不同的workers引入同一个uts文件，因为目前不能很好的分别打包进各自的chunk中
                  const workersRootDir = getWorkersRootDirs()
                  if (workersRootDir.length) {
                    if (
                      workersRootDir.some((workersRootDir) =>
                        dirname.startsWith(workersRootDir)
                      )
                    ) {
                      return `${dirname}/[name].js`
                    }
                  }
                  return path.posix.join(
                    assetsDir,
                    dirname.replace(/\//g, '-') + `-[name]${hash}.js`
                  )
                }
              }
              return path.posix.join(assetsDir, `[name]${hash}.js`)
            },
          },
        },
      },
    }
  }
}

export function resolveManifestServerOptions(inputDir: string) {
  const server = getDevServerOptions(
    parseManifestJsonOnce(inputDir)
  ) as ManifestServerOptions

  // 约定 https: true 时启用 basic-ssl，由插件补齐实际证书内容。
  const enableBasicSsl = server.https === true
  const basicSslOptions = enableBasicSsl
    ? normalizeManifestBasicSslOptions(server.basicSsl)
    : undefined

  // basicSsl 仅作为内置插件的扩展配置使用，不能直接透传给 Vite 的 server 配置。
  if (enableBasicSsl && hasOwn(server, 'basicSsl')) {
    delete server.basicSsl
  }

  return {
    server,
    basicSslOptions,
    enableBasicSsl,
  }
}

function normalizeManifestBasicSslOptions(
  basicSsl?: ManifestBasicSslOptions
): ManifestBasicSslOptions | undefined {
  if (!isPlainObject(basicSsl)) {
    return
  }
  // 仅保留 basic-ssl 已支持的字段，避免把无效配置带入插件。
  const options: ManifestBasicSslOptions = {}
  if (typeof basicSsl.name === 'string') {
    options.name = basicSsl.name
  }
  if (Array.isArray(basicSsl.domains)) {
    options.domains = basicSsl.domains.filter(
      (domain): domain is string => typeof domain === 'string'
    )
  }
  if (typeof basicSsl.certDir === 'string') {
    options.certDir = basicSsl.certDir
  }
  return Object.keys(options).length ? options : undefined
}

function transformSourcemapPath(
  relativeSourcePath: string,
  sourcemapPath: string
) {
  const sourcePath = normalizePath(
    path.relative(
      process.env.UNI_INPUT_DIR,
      path.resolve(path.dirname(sourcemapPath), relativeSourcePath)
    )
  )
  if (sourcePath.startsWith('..')) {
    return ''
  }
  return sourcePath
}
