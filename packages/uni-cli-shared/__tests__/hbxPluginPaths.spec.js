/* eslint-env jest */
const fs = require('fs')
const os = require('os')
const path = require('path')

const originalEnv = process.env
const originalPlugin = global.uniPlugin
let root

beforeEach(() => {
  process.env = { ...originalEnv }
  for (const key of ['HX_PLUGIN_PATHS', 'UNI_HBUILDERX_PLUGINS', 'UNI_PROJECT_TYPE', 'HX_Version', 'RUN_BY_HBUILDERX']) {
    delete process.env[key]
  }
  global.uniPlugin = { options: {}, preprocess: {} }
})

afterEach(() => {
  process.env = originalEnv
  if (originalPlugin === undefined) delete global.uniPlugin
  else global.uniPlugin = originalPlugin
  jest.dontMock('path')
  jest.restoreAllMocks()
  if (root) {
    fs.rmSync(root, { recursive: true, force: true })
    root = undefined
  }
})

describe.each([
  ['POSIX', path.posix, '/旧 插件 [1]', '/新 插件 [2]'],
  ['Windows 盘符', path.win32, 'C:/旧 插件 [1]', 'D:/新 插件 [2]'],
  ['Windows UNC', path.win32, '//server/share/旧 插件 [1]', '//server/share/新 插件 [2]']
])('插件路径解析 %s', (_, pathApi, legacy, mapped) => {
  function resolve (raw, withRoot = true) {
    if (raw !== undefined) process.env.HX_PLUGIN_PATHS = raw
    if (withRoot) process.env.UNI_HBUILDERX_PLUGINS = legacy
    jest.doMock('path', () => pathApi)
    let result
    jest.isolateModules(() => {
      result = require('../lib/hbx/pluginPaths').resolveHBuilderXPluginPath(
        'compile-node-sass', 'node_modules', 'node-sass-china'
      )
    })
    return result
  }

  test.each([undefined, '', '{}', '{"compile-less":""}'])('映射缺项时回退旧目录 %s', raw => {
    expect(resolve(raw)).toBe(pathApi.resolve(legacy, 'compile-node-sass/node_modules/node-sass-china'))
  })

  test.each([true, false])('独立路径无需预先存在，传入旧根目录 %s', withRoot => {
    expect(resolve(JSON.stringify({ 'compile-node-sass': mapped }), withRoot))
      .toBe(pathApi.resolve(mapped, 'node_modules/node-sass-china'))
  })

  test('显式空值不回退，无旧根目录时不拼接当前目录', () => {
    expect(resolve('{"compile-node-sass":""}')).toBeUndefined()
    delete process.env.UNI_HBUILDERX_PLUGINS
    expect(resolve('{}', false)).toBeUndefined()
  })

  test('按模块路径识别缺失的插件，无需事先注册别名', () => {
    const request = resolve(JSON.stringify({ 'compile-node-sass': mapped }))
    jest.isolateModules(() => {
      const { getPreprocessorPlugin } = require('../lib/hbx/pluginPaths')
      expect(getPreprocessorPlugin(request)).toEqual({ name: 'compile-node-sass', language: 'scss/sass' })
      expect(getPreprocessorPlugin(pathApi.resolve(mapped, 'node_modules/less'))).toBeUndefined()
    })
  })
})

test.each(['[]', 'null', '{', '{"weapp-tools":42}'])('无效映射报错 %s', raw => {
  process.env.HX_PLUGIN_PATHS = raw
  expect(() => require('../lib/hbx/pluginPaths').resolveHBuilderXPluginPath('weapp-tools')).toThrow()
})

function createRoot () {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-vue2 [插件] '))
  return root
}

function writeModule (name, code) {
  const file = path.join(root, name)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, code)
}

test.each(['cli', undefined])('IDE 启动的 CLI 工程保留项目上下文 %s', type => {
  if (type) process.env.UNI_PROJECT_TYPE = type
  const cli = createRoot()
  writeModule('bin/uniapp-cli.js', '')
  process.env.HX_PLUGIN_PATHS = JSON.stringify({ 'uniapp-cli': cli })
  process.env.HX_Version = '5.0.0'
  jest.isolateModules(() => {
    const { isInHBuilderX, getCLIContext } = require('../lib/util')
    expect(isInHBuilderX).toBe(false)
    expect(getCLIContext()).not.toBe(cli)
    expect(require('../lib/platform').runByHBuilderX).toBe(true)
  })
})

test.each([undefined, '{}', '{"compile-less":""}'])('独立编译器缺少 uniapp-cli 映射和旧根目录时使用自身目录 %s', raw => {
  process.env.UNI_PROJECT_TYPE = 'hbuilder'
  if (raw) process.env.HX_PLUGIN_PATHS = raw
  jest.isolateModules(() => {
    expect(require('../lib/util').getCLIContext()).toBe(path.resolve(__dirname, '../../../../'))
    expect(process.env.UNI_HBUILDERX_PLUGINS).toBeUndefined()
  })
})

test.each([undefined, '{}', '{"compile-less":""}'])('独立编译器使用外部插件根目录时保留自身上下文 %s', raw => {
  process.env.UNI_PROJECT_TYPE = 'hbuilder'
  process.env.UNI_HBUILDERX_PLUGINS = createRoot()
  if (raw) process.env.HX_PLUGIN_PATHS = raw
  jest.isolateModules(() => {
    expect(require('../lib/util').getCLIContext()).toBe(path.resolve(__dirname, '../../../../'))
    expect(require('../lib/hbx/pluginPaths').createPreprocessorAlias('compile-pug-cli'))
      .toBe(path.join(root, 'compile-pug-cli/node_modules/pug'))
  })
})

test.each([undefined, '{"compile-less":""}'])('独立编译器有启动脚本时从相邻目录加载未映射的插件 %s', raw => {
  const cli = path.resolve(__dirname, '../../../../')
  const entry = path.join(cli, 'bin/uniapp-cli.js')
  const exists = fs.existsSync
  jest.spyOn(fs, 'existsSync').mockImplementation(file => file === entry || exists(file))
  process.env.UNI_PROJECT_TYPE = 'hbuilder'
  if (raw) process.env.HX_PLUGIN_PATHS = raw
  jest.isolateModules(() => {
    expect(require('../lib/util').getCLIContext()).toBe(cli)
    const { createPreprocessorAlias } = require('../lib/hbx/pluginPaths')
    expect(createPreprocessorAlias('compile-pug-cli'))
      .toBe(path.resolve(cli, '../compile-pug-cli/node_modules/pug'))
    process.env.HX_PLUGIN_PATHS = '{"compile-pug-cli":""}'
    expect(createPreprocessorAlias('compile-pug-cli')).toThrow("Cannot find module 'compile-pug-cli'")
  })
})

test.each([undefined, '{}', '{"compile-less":""}'])('旧版外部插件根目录不改变编译器上下文 %s', raw => {
  const cli = path.resolve(__dirname, '../../../../')
  const about = path.resolve(cli, '../about/package.json')
  jest.doMock(about, () => ({ name: 'about', alpha: true }), { virtual: true })
  process.env.UNI_HBUILDERX_PLUGINS = createRoot()
  if (raw) process.env.HX_PLUGIN_PATHS = raw
  try {
    jest.isolateModules(() => {
      const { getCLIContext, isInHBuilderXAlpha } = require('../lib/util')
      expect(isInHBuilderXAlpha).toBe(true)
      expect(getCLIContext()).toBe(cli)
      expect(require('../lib/hbx/pluginPaths').resolveHBuilderXPluginPath('uni_helpers'))
        .toBe(path.join(root, 'uni_helpers'))
    })
  } finally {
    jest.dontMock(about)
  }
})

test.each([
  ['POSIX', path.posix, '/projects/demo', '/独立 [编译器]/v2'],
  ['Windows 跨盘', path.win32, 'C:/projects/demo', 'D:/独立 [编译器]/v2'],
  ['Windows UNC', path.win32, 'C:/projects/demo', '//server/share/独立 [编译器]/v2']
])('内置工程优先使用映射，内置组件路径不包含安装位置 %s', (_, pathApi, input, compiler) => {
  const cli = pathApi.resolve(compiler)
  process.env.UNI_PROJECT_TYPE = 'hbuilder'
  process.env.UNI_INPUT_DIR = pathApi.resolve(input)
  process.env.UNI_HBUILDERX_PLUGINS = pathApi.resolve(input, '../legacy')
  process.env.HX_PLUGIN_PATHS = JSON.stringify({ 'uniapp-cli': cli })
  process.env.UNI_PLATFORM = 'mp-weixin'
  jest.doMock('path', () => pathApi)
  const platform = Object.getOwnPropertyDescriptor(process, 'platform')
  try {
    Object.defineProperty(process, 'platform', { value: pathApi === path.win32 ? 'win32' : 'linux' })
    jest.isolateModules(() => {
      const { isInHBuilderX, getCLIContext, normalizeNodeModules } = require('../lib/util')
      expect(isInHBuilderX).toBe(true)
      expect(getCLIContext()).toBe(cli)
      // 符号链接下，不同加载器分别使用映射目录和模块实际所在目录。
      for (const dir of [cli, pathApi.resolve(__dirname, '../../../../')]) {
        const file = pathApi.join(dir, 'node_modules/@dcloudio/uni-cli-shared/components/page-meta')
        const expected = 'node-modules/@dcloudio/uni-cli-shared/components/page-meta'
        expect(normalizeNodeModules(pathApi.relative(process.env.UNI_INPUT_DIR, file))).toBe(expected)
        expect(normalizeNodeModules(file)).toBe(expected)
      }
      expect(normalizeNodeModules('other/node_modules/foo')).toBe('other/node-modules/foo')
      expect(normalizeNodeModules(pathApi.join('pages', 'home', 'index'))).toBe('pages/home/index')
      process.env.UNI_PLATFORM = 'mp-alipay'
      expect(normalizeNodeModules('../plugins/uniapp-cli/node-modules/@dcloudio/uni-cli-shared'))
        .toBe('node-modules/npm-scope-dcloudio/uni-cli-shared')
    })
  } finally {
    Object.defineProperty(process, 'platform', platform)
  }
})

test('编译器使用符号链接时，内置组件引用实际加载的 Webpack 模块 ID', () => {
  process.env.UNI_PLATFORM = 'mp-weixin'
  process.env.UNI_PROJECT_TYPE = 'hbuilder'
  process.env.UNI_INPUT_DIR = createRoot()
  process.env.UNI_CLI_CONTEXT = path.join(root, '链接 [2]')
  process.env.HX_PLUGIN_PATHS = JSON.stringify({ 'uniapp-cli': process.env.UNI_CLI_CONTEXT })
  process.env.UNI_FEATURE_OBSOLETE = 'false'
  jest.isolateModules(() => {
    const name = 'node-modules/@dcloudio/uni-cli-shared/components/uniad'
    const modulePath = name.replace('node-modules', 'node_modules') + '.vue'
    const runtime = require('../lib/platform').getMPRuntimePath()
    require('../lib/cache').getComponentSet().add(name)
    const generate = require('../../webpack-uni-mp-loader/lib/plugin/generate-component')
    const mapped = path.join(process.env.UNI_CLI_CONTEXT, modulePath)
    const project = path.join(root, modulePath)
    const real = path.resolve(__dirname, '../../../../', modulePath)
    const fallback = { resource: real, id: 'real' }
    for (const [modules, expected] of [
      [[{ resource: mapped, id: 'mapped' }], 'mapped'],
      [[{ resource: project, id: 'project' }], 'project'],
      [[fallback], 'real'],
      [[fallback, { resource: project, id: 'project' }], 'project'],
      [[fallback, { modules: [{ resource: mapped }], id: 'bundle' }], 'bundle'],
      [[fallback, { resource: mapped, id: 0 }], 0],
      [[fallback, { resource: project, id: null }, { modules: [{ resource: project }], id: 0 }], 0],
      [[{ resource: mapped, id: null }, fallback], 'real'],
      [[{ modules: [{ resource: mapped }], id: null }, { modules: [{ resource: project }], id: 0 }], 0],
      [[{ resource: mapped + '?vue&type=script', id: 'script' }, { resource: mapped.replace('.vue', '.nvue'), id: 'nvue' }], 'nvue'],
      [[{ resource: project, id: null }, { resource: mapped, id: 0 }], 0],
      [[{ resource: project, id: 'first' }, { resource: mapped, id: 'second' }], 'first'],
      [[{ modules: [{ resource: mapped }], id: 'bundle' }, { resource: project, id: 'direct' }], 'direct'],
      [[{ resource: real, id: 0 }], 0],
      [[{ modules: [{ resource: real }], id: 0 }], 0]
    ]) {
      const updateAsset = jest.fn()
      generate({
        modules: [{ resource: runtime, id: 'runtime' }, ...modules],
        chunkGraph: { getModuleId: module => module.id },
        getAssets: () => [{ name: name + '.js', source: { source: () => '' } }],
        updateAsset
      })
      expect(updateAsset.mock.calls[0][1].source()).toContain('__webpack_require__(' + JSON.stringify(expected) + ')')
    }
  })
})

test('内置工程显式禁用 uniapp-cli 时不使用旧目录', () => {
  process.env.UNI_PROJECT_TYPE = 'hbuilder'
  process.env.UNI_HBUILDERX_PLUGINS = path.resolve('/legacy')
  process.env.HX_PLUGIN_PATHS = '{"uniapp-cli":""}'
  jest.isolateModules(() => {
    expect(() => require('../lib/util').getCLIContext()).toThrow('uniapp-cli')
  })
})

test('普通 CLI 旁存在 about 目录时不注册 HBuilderX 预处理器别名', () => {
  const cli = createRoot()
  const about = path.resolve(__dirname, '../../../../about/package.json')
  const addAlias = jest.fn()
  process.env.UNI_CLI_CONTEXT = cli
  jest.doMock(about, () => ({ name: 'about' }), { virtual: true })
  jest.doMock('module-alias', () => ({ addAlias }))
  try {
    jest.isolateModules(() => {
      require('../../vue-cli-plugin-hbuilderx/module-alias')
    })
    const names = addAlias.mock.calls.map(([name]) => name)
    expect(names).not.toEqual(expect.arrayContaining([
      'typescript',
      'less',
      'node-sass',
      'stylus',
      'pug'
    ]))
  } finally {
    jest.dontMock(about)
    jest.dontMock('module-alias')
  }
})

test('仅映射 weapp-tools 时保留旧版运行环境探测', () => {
  process.env.HX_PLUGIN_PATHS = JSON.stringify({ 'weapp-tools': createRoot() })
  jest.isolateModules(() => {
    expect(require('../lib/platform').runByHBuilderX).toBe(true)
    expect(require('../lib/util').isInHBuilderX).toBe(false)
  })
})

test('旧版 nvue 按原文件名复制 weapp-tools 模板，忽略脚本和配置', async () => {
  const tools = path.join(createRoot(), '插件 [2]')
  process.env.HX_PLUGIN_PATHS = JSON.stringify({ 'weapp-tools': tools })
  process.env.UNI_INPUT_DIR = root
  process.env.UNI_OUTPUT_DIR = path.join(root, '输出 [1]')
  process.env.UNI_CLI_CONTEXT = root
  process.env.UNI_PLATFORM = 'app-plus'
  process.env.UNI_USING_NATIVE = 'true'
  delete process.env.UNI_USING_V3_NATIVE
  delete process.env.UNI_USING_NVUE_COMPILER
  writeModule('main.js', '')
  writeModule('插件 [2]/template/v8/native.html', '')
  for (const file of ['icon.png', 'app.js', 'manifest.json', '__uniapppicker.html', '__uniappview.html']) {
    writeModule('插件 [2]/template/common/' + file, '')
  }
  const build = '../../vue-cli-plugin-hbuilderx/build/'
  const modules = global.uniModules
  global.uniModules = []
  jest.doMock(build + 'css-loader.conf', () => [])
  jest.doMock(build + 'vue-loader.conf', () => ({}))
  try {
    const compilation = { assets: {}, errors: [], warnings: [] }
    let compiler
    jest.isolateModules(() => {
      const config = require(build + 'webpack.nvue.conf')()
      const CopyPlugin = require('copy-webpack-plugin')
      compiler = new (require('webpack').Compiler)(root)
      compiler.options = { context: root, output: config.output }
      compiler.inputFileSystem = fs
      config.plugins.find(plugin => plugin instanceof CopyPlugin).apply(compiler)
    })
    await compiler.hooks.emit.promise(compilation)
    expect(compilation.errors).toEqual([])
    expect(Object.keys(compilation.assets).sort()).toEqual(['icon.png', 'native.html'])
  } finally {
    jest.dontMock(build + 'css-loader.conf')
    jest.dontMock(build + 'vue-loader.conf')
    if (modules === undefined) delete global.uniModules
    else global.uniModules = modules
  }
})

test('未传映射时，连续解析不同插件都能使用旧目录', () => {
  process.env.UNI_HBUILDERX_PLUGINS = createRoot()
  const { resolveHBuilderXPluginPath } = require('../lib/hbx/pluginPaths')
  for (const name of ['uniapp-cli', 'compile-less', 'uni_helpers']) {
    expect(resolveHBuilderXPluginPath(name)).toBe(path.join(root, name))
  }
})

test('预处理器仅在使用时提示安装，已配置的路径直接作为模块别名', () => {
  process.env.HX_PLUGIN_PATHS = JSON.stringify({ 'compile-node-sass': createRoot(), 'compile-less': '' })
  const { createPreprocessorAlias } = require('../lib/hbx/pluginPaths')
  expect(createPreprocessorAlias('compile-node-sass'))
    .toBe(path.join(root, 'node_modules/node-sass-china'))
  const less = createPreprocessorAlias('compile-less')
  expect(less).toThrow("Cannot find module 'compile-less'")
})

test.each(['独立目录 [1]', 'compile-less-backup/compile-dart-sass'])('缺少 Dart Sass 时正确提示安装 %s', dir => {
  process.env.HX_PLUGIN_PATHS = JSON.stringify({ 'compile-dart-sass': path.join(createRoot(), dir) })
  process.env.HX_Version = '5.0.0'
  const log = jest.spyOn(console, 'error').mockImplementation(() => {})
  jest.isolateModules(() => {
    const { createPreprocessorAlias } = require('../lib/hbx/pluginPaths')
    const { ModuleBuildError } = require('../../vue-cli-plugin-uni/util/format-errors')
    const alias = createPreprocessorAlias('compile-dart-sass')
    const result = ModuleBuildError(new Error("Cannot find module '" + alias + "'"))
    expect(result.message).toBe(
      '预编译器错误：代码使用了scss/sass语言，但未安装相应的编译器插件。\n' +
      '%HXRunUniAPPPluginName%compile-dart-sass%HXRunUniAPPPluginName%'
    )
    expect(log).not.toHaveBeenCalled()
  })
})

test('预编译器安装标记位于文件位置之后', () => {
  process.env.HX_Version = '5.0.0'
  process.env.UNI_INPUT_DIR = createRoot()
  jest.isolateModules(() => {
    const stringify = require('../../vue-cli-plugin-uni/util/stringify')
    const result = stringify([{
      name: 'ModuleBuildError',
      message: "Cannot find module 'compile-less'",
      module: {
        resource: path.join(process.env.UNI_INPUT_DIR, 'src/index.vue')
      }
    }])
    expect(result).toBe(
      '预编译器错误：代码使用了less语言，但未安装相应的编译器插件。' +
      ' at src/index.vue:1\n' +
      '%HXRunUniAPPPluginName%compile-less%HXRunUniAPPPluginName%'
    )
  })
})

test.each([
  '/plugins/compile-less/node_modules/less',
  'D:\\插件 [1]\\compile-less\\node_modules\\less',
  '\\\\server\\share\\compile-less\\node_modules\\less',
  'compile-less'
])('只识别缺失的预处理器，兼容旧版路径 %s', request => {
  process.env.HX_Version = '5.0.0'
  const log = jest.spyOn(console, 'error').mockImplementation(() => {})
  jest.isolateModules(() => {
    const { ModuleBuildError } = require('../../vue-cli-plugin-uni/util/format-errors')
    ModuleBuildError(new Error("Cannot find module 'other'\nRequire stack:\n- /plugins/compile-less/index.js"))
    ModuleBuildError(new Error("Cannot find module '/projects/compile-less-demo/src/missing.js'"))
    ModuleBuildError(new Error("Cannot find module 'compile-typescript-utils'"))
    ModuleBuildError(new Error("Cannot find module '/plugins/compile-less/node_modules/other'"))
    ModuleBuildError(new Error("Cannot find module 'constructor'"))
    expect(log).not.toHaveBeenCalled()
    ModuleBuildError(new Error("Cannot find module '" + request + "'"))
    expect(log).not.toHaveBeenCalled()
  })
})

test.each([undefined, '{}', '{"compile-stylus":""}'])('未映射的预处理器保留原有的字符串别名 %s', raw => {
  if (raw) process.env.HX_PLUGIN_PATHS = raw
  process.env.UNI_HBUILDERX_PLUGINS = createRoot()
  const { createPreprocessorAlias } = require('../lib/hbx/pluginPaths')
  expect(createPreprocessorAlias('compile-less')).toBe(path.join(root, 'compile-less/node_modules/less'))
})

test('UTS 编译器和内置 TypeScript 使用同一映射目录', () => {
  process.env.UNI_PROJECT_TYPE = 'hbuilder'
  process.env.HX_PLUGIN_PATHS = JSON.stringify({ 'uniapp-uts-v1': createRoot() })
  writeModule('index.js', 'module.exports = "uts"')
  writeModule('node_modules/@dcloudio/uni-uts-v1/lib/typescript.js', 'module.exports = "ts"')
  jest.isolateModules(() => {
    const { resolveUTSCompiler, resolveUniTypeScript } = require('../lib/uts/uts')
    expect(resolveUTSCompiler(true)).toBe('uts')
    expect(resolveUniTypeScript()).toBe('ts')
  })
})

test('uni_helpers 先加载同一目录下的 bytenode', () => {
  process.env.HX_PLUGIN_PATHS = JSON.stringify({ uni_helpers: createRoot() })
  writeModule('lib/bytenode.js', 'module.exports = "bytenode"')
  writeModule('index.js', 'module.exports = require.cache[require.resolve("./lib/bytenode")].exports')
  expect(require('../lib/hbx/pluginPaths').requireUniHelpers()).toBe('bytenode')
})
