import fs from 'fs-extra'
import path from 'path'
import type { Plugin } from 'vite'
import execa from 'execa'
import { camelize, capitalize } from '@vue/shared'
import type { OutputChunk } from 'rollup'
import { syncExtApiDir } from './syncExtComponentFile'
import { resolveWebVaporComponents } from './webVaporComponentConfig'

type Target = 'uni-h5' | 'uni-app-plus'

function resolve(file: string) {
  return path.resolve(__dirname, file)
}

interface Options {
  target: Target
  platform: 'web' | 'app-js'
}

if (!process.env.UNI_APP_EXT_API_DIR) {
  const extApiDir = path.resolve(
    __dirname,
    '..',
    '..',
    'uni-app',
    'src',
    'uni_modules'
  )
  if (fs.existsSync(extApiDir)) {
    process.env.UNI_APP_EXT_API_DIR = extApiDir
    console.log('UNI_APP_EXT_API_DIR', extApiDir)
  }
}

// if (!process.env.UNI_APP_EXT_COMPONENT_DIR) {
//   const extComponentDir = path.resolve(
//     __dirname,
//     '..',
//     '..',
//     'uni-app',
//     'component'
//   )
//   if (fs.existsSync(extComponentDir)) {
//     process.env.UNI_APP_EXT_COMPONENT_DIR = extComponentDir
//     console.log('UNI_APP_EXT_COMPONENT_DIR', extComponentDir)
//   }
// }

export function uts2ts({ target, platform }: Options): Plugin {
  if (target === 'uni-h5' && process.env.UNI_APP_X_VAPOR === 'true') {
    // Web Vapor 组件已在构建前同步；编译时只复用副本，不重复复制或检查原生类型。
    for (const name of new Set(
      [...resolveWebVaporComponents(resolveExtApiTempDir(target)).values()].map(
        (component) => component.source.split('/')[0]
      )
    )) {
      if (!fs.existsSync(path.resolve(resolveExtApiTempDir(target), name))) {
        throw new Error(
          'Web Vapor 组件尚未同步，请通过 scripts/build.js 构建框架'
        )
      }
      extApiChecked.add(name)
    }
  }
  return {
    name: 'uts2ts',
    config() {
      return {
        resolve: {
          extensions: [
            '.mjs',
            '.js',
            '.mts',
            '.ts',
            '.jsx',
            '.tsx',
            '.json',
            '.uts.ts',
          ],
          alias: [
            {
              find: '@dcloudio/uni-runtime',
              replacement: resolve('../packages/uni-runtime/src/index.ts'),
            },
            {
              find: '@dcloudio/uni-h5',
              replacement: resolve(
                target === 'uni-h5' && process.env.UNI_APP_X_VAPOR === 'true'
                  ? '../packages/uni-h5/src/index-vapor.ts'
                  : '../packages/uni-h5/src/index.ts'
              ),
            },
            {
              find: /^@dcloudio\/uni-ext-api\/(.*)/,
              replacement: '$1',
              async customResolver(source) {
                return resolveExtApi(target, platform, source).then(
                  (fileName) => fileName.replace(/\\/g, '/')
                )
              },
            },
            {
              find: /^@dcloudio\/uni-ext-component\/(.*)/,
              replacement: '$1',
              async customResolver(source) {
                return resolveExtComponent(target, platform, source).then(
                  (fileName) => fileName.replace(/\\/g, '/')
                )
              },
            },
            {
              find: /^@\/uni_modules\/(.*)/,
              replacement: '$1',
              async customResolver(source) {
                return resolveExtApi(target, platform, source).then(
                  (fileName) => fileName.replace(/\\/g, '/')
                )
              },
            },
          ],
        },
      }
    },
    buildStart() {
      // clearExtApiTempDir(target)
    },
    buildEnd(error) {
      if (!error) {
        // clearExtApiTempDir(target)
      }
    },
  }
}

export function resolveExtApiTempDir(target: string) {
  if (target === 'uni-app-harmony') {
    return path.resolve(__dirname, '../packages', target, 'temp', 'uni-ext-api')
  }
  return path.resolve(__dirname, '..', 'uni-ext-api', 'uni_modules')
}

export function clearExtApiTempDir(target: Target) {
  fs.emptyDirSync(resolveExtApiTempDir(target))
}

async function resolveExtApi(
  target: Target,
  platform: Options['platform'],
  source: string
) {
  let name = source
  if (source.includes('/')) {
    name = source.split('/')[0]
  }
  const extApiTempDir = resolveExtApiTempDir(target)
  await checkExtApiDir(target, name)
  // 指向了内部文件
  if (name !== source) {
    return path.resolve(extApiTempDir, source)
  }
  const filename = path.resolve(
    extApiTempDir,
    name,
    'utssdk',
    platform,
    'index.uts.ts'
  )
  return fs.existsSync(filename)
    ? filename
    : path.resolve(extApiTempDir, name, 'utssdk', 'index.uts.ts')
}

async function resolveExtComponent(
  target: Target,
  platform: Options['platform'],
  source: string
) {
  const fileName = await resolveExtApi(target, platform, source)
  if (fileName.endsWith('.uvue')) {
    return fileName.slice(0, -'.uvue'.length) + '.vue'
  }
  if (fileName.endsWith('.uts')) {
    return fileName + '.ts'
  }
  return fileName
}

const extApiChecked = new Set<string>()

function hasExtApiModule(dir: string) {
  return fs
    .statSync(path.join(dir, 'package.json'), { throwIfNoEntry: false })
    ?.isFile()
}

function isSameExtApiDir(source: string, output: string) {
  return (
    source === output ||
    (fs.existsSync(output) &&
      fs.realpathSync.native(source) === fs.realpathSync.native(output))
  )
}

async function checkExtApiDir(target: Target, name: string) {
  const primary = process.env.UNI_APP_EXT_API_DIR
  if (!primary || extApiChecked.has(name)) return

  const currentExtApiDir = path.resolve(resolveExtApiTempDir(target), name)
  let sourceDir = path.resolve(primary, name)
  // 残留空目录或 .DS_Store 不代表模块仍存在，仅未配置备用目录时允许复用副本。
  if (!hasExtApiModule(sourceDir)) {
    const backup = process.env.UNI_APP_EXT_API_DCLOUD_DIR
    sourceDir = backup ? path.resolve(backup, name) : currentExtApiDir
    if (!hasExtApiModule(sourceDir)) {
      throw new Error(
        `找不到扩展 API 模块：${path.join(sourceDir, 'package.json')}`
      )
    }
  }
  // 同步会先清空目标目录，避免通过软链接复制到自身。
  if (isSameExtApiDir(sourceDir, currentExtApiDir)) {
    extApiChecked.add(name)
    return
  }
  syncExtApiDir(sourceDir, currentExtApiDir)
  extApiChecked.add(name)

  await checkExtApiTypes(target)
}

async function checkExtApiTypes(target: Target) {
  await execa('tsc', ['-p', './tsconfig.api.json'], {
    cwd: path.resolve(__dirname, '../packages', target),
    stdio: 'inherit',
  })
}

export function syncPagesFile(apiDirs: string[], platform: 'web') {
  const systemPagePaths: Record<string, string> = {}
  const webExportCodes: string[] = []
  const copyDir = resolveExtApiTempDir('uni-h5')
  const dirs = process.env.UNI_APP_EXT_API_DCLOUD_DIR
    ? apiDirs
    : apiDirs.concat(copyDir)
  dirs.forEach((apiDir, index) => {
    const previousDirs = dirs.slice(0, index)
    if (apiDir && fs.existsSync(apiDir)) {
      fs.readdirSync(apiDir).forEach((module) => {
        const moduleDir = path.resolve(apiDir, module)
        const pagesDir = path.join(moduleDir, 'pages')
        if (fs.existsSync(pagesDir)) {
          // 页面与源码使用相同优先级，避免补回主模块已删除的页面。
          if (
            !hasExtApiModule(moduleDir) ||
            previousDirs.some((dir) =>
              hasExtApiModule(path.resolve(dir, module))
            )
          )
            return
          const extension = isSameExtApiDir(
            moduleDir,
            path.join(copyDir, module)
          )
            ? '.vue'
            : '.uvue'
          fs.readdirSync(pagesDir).forEach((page) => {
            if (fs.existsSync(path.resolve(pagesDir, page, page + extension))) {
              const utssdkDir = path.resolve(apiDir, module, 'utssdk')
              const hasRootIndex = fs.existsSync(
                path.resolve(utssdkDir, 'index.uts')
              )
              const pagePath = `/uni_modules/${module}/pages/${page}/${page}`
              // 为啥服务器上会有重复？
              if (systemPagePaths[pagePath]) {
                return
              }
              if (platform === 'web') {
                const hasWeb =
                  hasRootIndex ||
                  fs.existsSync(path.resolve(utssdkDir, 'web', 'index.uts'))

                if (hasWeb) {
                  webExportCodes.push(
                    `// @ts-expect-error\nexport * from '@dcloudio/uni-ext-api/${module}'`
                  )
                }
                systemPagePaths[pagePath] = `uni:${page}`
              }
            }
          })
        }
      })
    }
  })
  //   if (webExportCodes.length) {
  //     fs.outputFileSync(
  //       path.resolve(
  //         path.resolve(__dirname, '..', 'packages', 'uni-h5'),
  //         'src',
  //         'x',
  //         'service',
  //         'api',
  //         'pages.ts'
  //       ),
  //       `// This file is automatically generated.
  // // Do not modify this file -- YOUR CHANGES WILL BE ERASED!
  // ${webExportCodes.join('\n')}
  // `
  //     )
  //   }
  return systemPagePaths
}

export function replacePagePaths(
  systemPagePaths: Record<string, string>
): Plugin {
  return {
    name: 'uni:replace-page-paths',
    generateBundle(_, bundle) {
      if (Object.keys(systemPagePaths).length) {
        Object.keys(bundle).forEach((key) => {
          if (key.endsWith('.js')) {
            const chunk = bundle[key] as OutputChunk
            let newCode = chunk.code
            Object.keys(systemPagePaths).forEach((path) => {
              if (newCode.includes(path)) {
                newCode = newCode.replace(
                  new RegExp(path, 'g'),
                  systemPagePaths[path]
                )
              }
            })
            chunk.code = newCode
          }
        })
      }
    },
  }
}

export function syncCustomElementsFile(apiDirs: string[]) {
  const customElementsImportCodes: string[] = []
  const customElementsExportCodes: string[] = []
  apiDirs.forEach((apiDir) => {
    if (apiDir && fs.existsSync(apiDir)) {
      fs.readdirSync(apiDir).forEach((module) => {
        const moduleDir = path.resolve(apiDir, module)
        // 目前仅限web端编译，所以没有utssdk目录
        if (!fs.existsSync(path.resolve(moduleDir, 'utssdk'))) {
          const customElementsDir = path.resolve(moduleDir, 'customElements')
          if (
            fs.existsSync(customElementsDir) &&
            fs.existsSync(path.resolve(moduleDir, 'package.json'))
          ) {
            const packageJson = require(path.resolve(moduleDir, 'package.json'))
            // 当前 customElements 平台禁用
            if (packageJson.uni_modules?.customElements?.web === true) {
              fs.readdirSync(customElementsDir).forEach((component) => {
                if (
                  fs.existsSync(
                    path.resolve(
                      customElementsDir,
                      component,
                      component + '.uts'
                    )
                  )
                ) {
                  const identElement =
                    capitalize(camelize(component)) + 'Element'
                  customElementsImportCodes.push(
                    `// @ts-expect-error
import { ${identElement} } from '@dcloudio/uni-ext-api/${module}/customElements/${component}/${component}.uts.ts'`
                  )
                  customElementsExportCodes.push(
                    `export const ${capitalize(
                      camelize(component.replace('uni-', ''))
                    )} = /*#__PURE__*/ (() => {
  // @ts-expect-error
  customElements.define('${component}', ${identElement})
  return '${component}'
})()`
                  )
                }
              })
            }
          }
        }
      })
    }
  })

  const code = customElementsImportCodes.length
    ? `${customElementsImportCodes.join('\n')}
${customElementsExportCodes.join('\n')}
`
    : 'export {}'

  fs.outputFileSync(
    path.resolve(
      path.resolve(__dirname, '..', 'packages', 'uni-h5'),
      'src',
      'x',
      'view',
      'components',
      'customElements.ts'
    ),
    `// This file is automatically generated.
// Do not modify this file -- YOUR CHANGES WILL BE ERASED!
${code}`
  )
}
