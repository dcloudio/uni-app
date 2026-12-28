const path = require('path')

let cachedRaw
let cachedPaths

function getHBuilderXPluginPaths () {
  const raw = process.env.HX_PLUGIN_PATHS
  if (!raw) return
  if (raw !== cachedRaw) {
    const paths = JSON.parse(raw)
    if (!paths || typeof paths !== 'object' || Array.isArray(paths)) {
      throw new Error('Invalid HX_PLUGIN_PATHS')
    }
    cachedRaw = raw
    cachedPaths = paths
  }
  return cachedPaths
}

function resolveHBuilderXPluginDir (pluginName, legacyDir) {
  const paths = getHBuilderXPluginPaths()
  // 只有缺项才回退旧目录，显式空字符串表示未配置。
  if (paths && Object.prototype.hasOwnProperty.call(paths, pluginName)) {
    const dir = paths[pluginName]
    if (typeof dir !== 'string') {
      throw new Error('Invalid HX_PLUGIN_PATHS: ' + pluginName)
    }
    return dir ? path.resolve(dir) : undefined
  }
  if (legacyDir) return legacyDir
  const root = process.env.UNI_HBUILDERX_PLUGINS
  if (root) return path.resolve(root, pluginName)
}

function resolveHBuilderXPluginPath (pluginName, ...subpaths) {
  const dir = resolveHBuilderXPluginDir(pluginName)
  return dir && subpaths.length ? path.resolve(dir, ...subpaths) : dir
}

// 预处理器别名和安装提示共用同一份插件配置。
const preprocessors = {
  'compile-less': { moduleName: 'less', language: 'less' },
  'compile-node-sass': { moduleName: 'node-sass-china', language: 'scss/sass' },
  'compile-dart-sass': { moduleName: 'sass', language: 'scss/sass' },
  'compile-stylus': { moduleName: 'stylus', language: 'stylus' },
  'compile-typescript': { moduleName: 'typescript', language: 'typescript' },
  'compile-pug-cli': { moduleName: 'pug', language: 'pug/jade' }
}

function createPreprocessorAlias (pluginName) {
  const dir = resolveHBuilderXPluginPath(pluginName, 'node_modules', preprocessors[pluginName].moduleName)
  if (dir) return dir
  // 未配置的插件仅在使用时提示安装。
  return () => {
    const error = new Error("Cannot find module '" + pluginName + "'")
    error.code = 'MODULE_NOT_FOUND'
    throw error
  }
}

function getPreprocessorPlugin (request) {
  // 只接受完整插件名、已映射的模块路径或旧版插件目录结构。
  const parts = request.split(/[\\/]/)
  const id = parts.pop()
  const parent = parts.pop()
  const dir = parts.pop()
  for (const name of Object.keys(preprocessors)) {
    const { moduleName, language } = preprocessors[name]
    if (request === name) return { name, language }
    if (parent !== 'node_modules' || id !== moduleName) continue
    if (dir === name || request === resolveHBuilderXPluginPath(name, 'node_modules', moduleName)) {
      return { name, language }
    }
  }
}

function requireUniHelpers () {
  const dir = resolveHBuilderXPluginPath('uni_helpers')
  if (!dir) return
  require(path.resolve(dir, 'lib/bytenode'))
  return require(dir)
}

module.exports = {
  createPreprocessorAlias,
  getPreprocessorPlugin,
  resolveHBuilderXPluginDir,
  resolveHBuilderXPluginPath,
  requireUniHelpers
}
