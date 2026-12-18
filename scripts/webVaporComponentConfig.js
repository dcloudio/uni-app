const fs = require('fs-extra')
const path = require('path')
const { sync } = require('fast-glob')
const { parse } = require('@babel/parser')
const { hyphenate } = require('@vue/shared')

// 两阶段可能从不同仓库启动；统一读取 next 的配置，并以 next 为相对路径基准。
function resolveWebVaporSourceDir(nextDir) {
  let configuredDir = process.env.UNI_APP_WEB_COMPONENTS_DIR
  const envFile = path.resolve(nextDir, '.env')
  if (configuredDir === undefined && fs.existsSync(envFile)) {
    configuredDir = require('dotenv').parse(
      fs.readFileSync(envFile)
    ).UNI_APP_WEB_COMPONENTS_DIR
  }
  // 只有显式指定的完整源码才允许覆盖已提交的组件和名单。
  if (!configuredDir) return
  const sourceDir = path.resolve(nextDir, configuredDir)
  if (!fs.statSync(sourceDir, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`Web 组件源码目录不存在或不是目录：${sourceDir}`)
  }
  // 配置指向已同步副本时，两阶段都保留现有产物，避免自拷贝清空源码。
  const outputDir = path.resolve(nextDir, 'uni-ext-api/uni_modules')
  if (
    fs.existsSync(outputDir) &&
    fs.realpathSync.native(sourceDir) === fs.realpathSync.native(outputDir)
  )
    return
  return sourceDir
}

// 从已有组件入口读取公开导出，避免再手工维护一份旧 Web 组件名单。
function resolveWebVaporFrameworkComponents(nextDir) {
  const entries = [
    'packages/uni-components/src/vue/index-x-vapor.ts',
    'packages/uni-h5/src/view/components/index-vapor.ts',
  ]
  const components = new Set()
  for (const entry of entries) {
    const file = path.resolve(nextDir, entry)
    const ast = parse(fs.readFileSync(file, 'utf8'), {
      sourceType: 'module',
      plugins: ['typescript'],
    })
    const defaults = new Set()
    for (const node of ast.program.body) {
      if (node.type === 'ImportDeclaration' && node.importKind !== 'type') {
        for (const specifier of node.specifiers) {
          if (specifier.type === 'ImportDefaultSpecifier') {
            defaults.add(specifier.local.name)
          }
        }
      }
    }
    for (const node of ast.program.body) {
      if (node.type !== 'ExportNamedDeclaration' || node.exportKind === 'type')
        continue
      for (const specifier of node.specifiers) {
        if (
          specifier.type === 'ExportSpecifier' &&
          specifier.local.type === 'Identifier' &&
          specifier.exported.type === 'Identifier' &&
          (node.source
            ? specifier.local.name === 'default'
            : defaults.has(specifier.local.name))
        ) {
          components.add(hyphenate(specifier.exported.name))
        }
      }
    }
  }
  return [...components].sort()
}

function resolveWebVaporComponentModules(extApiDir, includeExcluded = false) {
  const modules = new Map()
  for (const packageJson of sync('uni-*/package.json', {
    absolute: true,
    cwd: extApiDir,
  }).sort()) {
    const json = fs.readJsonSync(packageJson)
    // 启用名单仅接受 DOM2 配置；web: false 只进入完整名单，供框架排除静态导入。
    const options = json.uni_modules?.components?.web
    if (
      !(includeExcluded && options === false) &&
      options !== 'dom2' &&
      (!options || typeof options !== 'object' || Array.isArray(options))
    ) {
      continue
    }
    modules.set(path.dirname(packageJson), options)
  }
  return modules
}

function resolveWebVaporComponents(extApiDir, includeExcluded = false) {
  const components = new Map()
  for (const [moduleDir, options] of resolveWebVaporComponentModules(
    extApiDir,
    includeExcluded
  )) {
    const moduleName = path.basename(moduleDir)
    // 同步前为 .uvue，框架编译读取的副本为 .vue。
    for (const fileName of sync('components/**/*.{uvue,vue}', {
      cwd: moduleDir,
    }).sort()) {
      const componentName = path.basename(fileName, path.extname(fileName))
      if (path.basename(path.dirname(fileName)) !== componentName) continue
      // 与 customElements 的筛选规则一致，include 优先于 exclude。
      if (
        !includeExcluded &&
        (Array.isArray(options.include)
          ? !options.include.includes(componentName)
          : Array.isArray(options.exclude) &&
            options.exclude.includes(componentName))
      ) {
        continue
      }
      if (components.has(componentName)) {
        throw new Error(`Web Vapor 组件 ${componentName} 存在重复定义`)
      }
      const source = path.posix.join(moduleName, fileName.replace(/\\/g, '/'))
      const componentDir = path.dirname(path.resolve(moduleDir, fileName))
      // 保持 global/index/element 的查找顺序，同名模块优先使用标准 TS 文件。
      const elementFile = [
        'global.ts',
        'global.uts',
        'global.uts.ts',
        'index.ts',
        'index.uts',
        'index.uts.ts',
        'element.ts',
        'element.uts',
        'element.uts.ts',
      ].find((file) => fs.existsSync(path.resolve(componentDir, file)))
      components.set(componentName, {
        source,
        elementSource: elementFile
          ? path.posix.join(path.posix.dirname(source), elementFile)
          : undefined,
      })
    }
  }
  return components
}

exports.resolveWebVaporComponents = resolveWebVaporComponents
exports.resolveWebVaporComponentModules = resolveWebVaporComponentModules
exports.resolveWebVaporFrameworkComponents = resolveWebVaporFrameworkComponents
exports.resolveWebVaporSourceDir = resolveWebVaporSourceDir
