import path from 'path'
import fs from 'fs'
import os from 'os'

test('预处理器的安装标记在缺失提示之后', () => {
  const env = jest.replaceProperty(process, 'env', {
    ...process.env,
    HX_Version: '5.0.0',
  })
  try {
    jest.isolateModules(() => {
      const { moduleAliasFormatter } = require('../src/hbx/alias')
      expect(
        moduleAliasFormatter.format('Preprocessor dependency "less" not found.')
      ).toBe(
        '预编译器错误：代码使用了less语言，但未安装相应的编译器插件。\n' +
          '%HXRunUniAPPPluginName%compile-less%HXRunUniAPPPluginName%'
      )
    })
  } finally {
    env.restore()
  }
})

test('静默日志仍会输出预处理器的安装指令', () => {
  const env = jest.replaceProperty(process, 'env', {
    ...process.env,
    HX_Version: '5.0.0',
    UNI_PROJECT_TYPE: 'hbuilder',
  })
  const error = jest.spyOn(console, 'error').mockImplementation(() => {})
  try {
    jest.isolateModules(() => {
      const { formatErrMsg } = require('../src/logs/format')
      expect(formatErrMsg('Preprocessor dependency "less" not found.')).toBe('')
      expect(error).toHaveBeenCalledWith(
        '预编译器错误：代码使用了less语言，但未安装相应的编译器插件。\n' +
          '%HXRunUniAPPPluginName%compile-less%HXRunUniAPPPluginName%'
      )
    })
  } finally {
    error.mockRestore()
    env.restore()
  }
})

test.each([
  ['EAGAIN', [10, 5]],
  ['EPIPE', []],
] as const)('stderr 持续写入失败（%s）时仍以 0 退出', (code, waits) => {
  const { exitWithPluginInstallMessage } = require('../src/hbx/alias')
  const stopped = new Error('已退出')
  const exit = jest.spyOn(process, 'exit').mockImplementation(() => {
    throw stopped
  })
  const write = jest.spyOn(fs, 'writeSync').mockImplementation(() => {
    throw Object.assign(new Error('写入失败'), { code })
  })
  const now = jest
    .spyOn(performance, 'now')
    .mockReturnValueOnce(0)
    .mockReturnValueOnce(95)
    .mockReturnValue(100)
  const wait = jest.spyOn(Atomics, 'wait').mockReturnValue('timed-out')
  try {
    expect(() => exitWithPluginInstallMessage('缺失插件')).toThrow(stopped)
    expect(write).toHaveBeenCalledTimes(waits.length + 1)
    expect(wait.mock.calls.map(([, , , timeout]) => timeout)).toEqual(waits)
    expect(exit).toHaveBeenCalledWith(0)
  } finally {
    wait.mockRestore()
    now.mockRestore()
    write.mockRestore()
    exit.mockRestore()
  }
})

test('stderr 恢复可写后完整输出安装提示再退出', () => {
  const { exitWithPluginInstallMessage } = require('../src/hbx/alias')
  const message =
    '项目使用了uts插件，但未安装相应的编译器插件。\n' +
    '%HXRunUniAPPPluginName%uts-development-ios%HXRunUniAPPPluginName%'
  const stopped = new Error('已退出')
  const exit = jest.spyOn(process, 'exit').mockImplementation(() => {
    throw stopped
  })
  const buffer = Buffer.from(message + '\n')
  const write = jest
    .spyOn(fs, 'writeSync')
    .mockImplementationOnce(() => {
      throw Object.assign(new Error('管道已满'), { code: 'EAGAIN' })
    })
    .mockReturnValue(buffer.length)
  try {
    expect(() => exitWithPluginInstallMessage(message)).toThrow(stopped)
    expect(write).toHaveBeenCalledTimes(2)
    expect(write).toHaveBeenLastCalledWith(process.stderr.fd, buffer, 0)
    expect(exit).toHaveBeenCalledWith(0)
  } finally {
    exit.mockRestore()
    write.mockRestore()
  }
})

describe.each([
  [
    '本机',
    path,
    path.resolve('/插件 [旧]/plugins'),
    path.resolve('/插件 [新]/missing'),
  ],
  ['POSIX', path.posix, '/插件 [旧]/plugins', '/插件 [新]/missing'],
  [
    'Windows 盘符',
    path.win32,
    path.win32.normalize('C:/插件 [旧]/plugins'),
    path.win32.normalize('D:/插件 [新]/missing'),
  ],
  [
    'Windows UNC',
    path.win32,
    path.win32.normalize('//server/share/插件 [旧]'),
    path.win32.normalize('//server/share/插件 [新]/missing'),
  ],
] as const)('插件路径回退：%s', (_name, pathApi, legacyRoot, mappedRoot) => {
  const savedPaths = process.env.HX_PLUGIN_PATHS
  const savedRoot = process.env.UNI_HBUILDERX_PLUGINS

  afterEach(() => {
    if (savedPaths === undefined) delete process.env.HX_PLUGIN_PATHS
    else process.env.HX_PLUGIN_PATHS = savedPaths
    if (savedRoot === undefined)
      Reflect.deleteProperty(process.env, 'UNI_HBUILDERX_PLUGINS')
    else process.env.UNI_HBUILDERX_PLUGINS = savedRoot
    jest.dontMock('path')
    jest.resetModules()
  })

  function resolve(raw: string | undefined, withLegacyRoot = true) {
    if (raw === undefined) delete process.env.HX_PLUGIN_PATHS
    else process.env.HX_PLUGIN_PATHS = raw
    if (withLegacyRoot) process.env.UNI_HBUILDERX_PLUGINS = legacyRoot
    else Reflect.deleteProperty(process.env, 'UNI_HBUILDERX_PLUGINS')
    // 显式使用对应平台的路径 API，避免在 POSIX 下误解析 Windows 路径。
    jest.doMock('path', () => pathApi)
    let result: string | undefined
    jest.isolateModules(() => {
      result = require('../src/hbx/pluginPaths').resolveHBuilderXPluginPath(
        'compile-less',
        'node_modules',
        'less'
      )
    })
    return result
  }

  test.each([undefined, '', '{}', '{"compile-sass":""}'])(
    '缺少 key 时回退：%s',
    (raw) => {
      expect(resolve(raw)).toBe(
        pathApi.resolve(legacyRoot, 'compile-less/node_modules/less')
      )
    }
  )

  test('显式空值不回退', () => {
    expect(resolve('{"compile-less":""}')).toBeUndefined()
  })

  test('指定路径即使不存在也保持优先', () => {
    expect(resolve(JSON.stringify({ 'compile-less': mappedRoot }))).toBe(
      pathApi.resolve(mappedRoot, 'node_modules/less')
    )
  })

  test('缺少旧根目录时不推导当前目录', () => {
    expect(resolve('{}', false)).toBeUndefined()
  })

  test('没有旧根目录仍可使用映射', () => {
    expect(resolve(JSON.stringify({ 'compile-less': mappedRoot }), false)).toBe(
      pathApi.resolve(mappedRoot, 'node_modules/less')
    )
  })

  test.each(['{', '[]', 'null'])('无效配置保留报错：%s', (raw) => {
    expect(() => resolve(raw)).toThrow()
  })
})

function loadPluginPaths() {
  let pluginPaths!: typeof import('../src/hbx/pluginPaths')
  jest.isolateModules(() => {
    pluginPaths = require('../src/hbx/pluginPaths')
  })
  return pluginPaths
}

describe('HBuilderX plugin paths', () => {
  const originalPluginPaths = process.env.HX_PLUGIN_PATHS
  const originalPluginsRoot = process.env.UNI_HBUILDERX_PLUGINS
  const originalHxAppRoot = process.env.HX_APP_ROOT
  const originalProjectType = process.env.UNI_PROJECT_TYPE

  beforeEach(() => {
    Reflect.deleteProperty(process.env, 'UNI_PROJECT_TYPE')
  })

  afterEach(() => {
    if (originalPluginPaths === undefined) {
      Reflect.deleteProperty(process.env, 'HX_PLUGIN_PATHS')
    } else {
      process.env.HX_PLUGIN_PATHS = originalPluginPaths
    }
    if (originalPluginsRoot === undefined) {
      Reflect.deleteProperty(process.env, 'UNI_HBUILDERX_PLUGINS')
    } else {
      process.env.UNI_HBUILDERX_PLUGINS = originalPluginsRoot
    }
    if (originalHxAppRoot === undefined) {
      Reflect.deleteProperty(process.env, 'HX_APP_ROOT')
    } else {
      process.env.HX_APP_ROOT = originalHxAppRoot
    }
    if (originalProjectType === undefined) {
      Reflect.deleteProperty(process.env, 'UNI_PROJECT_TYPE')
    } else {
      process.env.UNI_PROJECT_TYPE = originalProjectType
    }
    jest.resetModules()
  })

  test('新配置优先于旧插件根目录', () => {
    process.env.HX_PLUGIN_PATHS = JSON.stringify({
      'uniapp-cli-vite': path.resolve('/new/plugins/uniapp-cli-vite'),
    })
    process.env.UNI_HBUILDERX_PLUGINS = path.resolve('/legacy/plugins')
    const { resolveHBuilderXPluginPath } = loadPluginPaths()

    expect(resolveHBuilderXPluginPath('uniapp-cli-vite', 'node_modules')).toBe(
      path.resolve('/new/plugins/uniapp-cli-vite/node_modules')
    )
  })

  test('新配置缺少插件时回退旧插件根目录', () => {
    process.env.HX_PLUGIN_PATHS = JSON.stringify({})
    process.env.UNI_HBUILDERX_PLUGINS = path.resolve('/legacy/plugins')
    const { resolveHBuilderXPluginPath } = loadPluginPaths()

    expect(resolveHBuilderXPluginPath('uni_helpers')).toBe(
      path.resolve('/legacy/plugins/uni_helpers')
    )
  })

  test('没有新配置时使用旧插件根目录', () => {
    Reflect.deleteProperty(process.env, 'HX_PLUGIN_PATHS')
    process.env.UNI_HBUILDERX_PLUGINS = path.resolve('/legacy/plugins')
    const { resolveHBuilderXPluginPath } = loadPluginPaths()

    expect(resolveHBuilderXPluginPath('uni_helpers', 'lib/bytenode')).toBe(
      path.resolve('/legacy/plugins/uni_helpers/lib/bytenode')
    )
  })

  test('拒绝无效配置', () => {
    process.env.HX_PLUGIN_PATHS = '[]'
    const { resolveHBuilderXPluginPath } = loadPluginPaths()
    expect(() => resolveHBuilderXPluginPath('uni_helpers')).toThrow(
      'Invalid HX_PLUGIN_PATHS'
    )
  })

  test('新配置存在时仍保留 HX_APP_ROOT 对旧插件根目录的初始化', () => {
    const hxAppRoot = path.resolve('/hbuilder')
    process.env.HX_PLUGIN_PATHS = JSON.stringify({})
    process.env.HX_APP_ROOT = hxAppRoot
    Reflect.deleteProperty(process.env, 'UNI_HBUILDERX_PLUGINS')

    let isInHBuilderX!: typeof import('../src/hbx/utils').isInHBuilderX
    jest.isolateModules(() => {
      isInHBuilderX = require('../src/hbx/utils').isInHBuilderX
    })

    expect(isInHBuilderX()).toBe(true)
    expect(process.env.UNI_HBUILDERX_PLUGINS).toBe(
      path.resolve(hxAppRoot, 'plugins')
    )
  })

  describe('工程类型与历史编译环境识别', () => {
    let root: string
    let cwdSpy: jest.SpyInstance

    beforeEach(() => {
      root = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-hbx-env-'))
      Reflect.deleteProperty(process.env, 'HX_APP_ROOT')
      Reflect.deleteProperty(process.env, 'HX_PLUGIN_PATHS')
      Reflect.deleteProperty(process.env, 'UNI_HBUILDERX_PLUGINS')
      cwdSpy = jest.spyOn(process, 'cwd').mockReturnValue(root)
    })

    afterEach(() => {
      cwdSpy.mockRestore()
      fs.rmSync(root, { recursive: true, force: true })
    })

    function isInHBuilderX() {
      let result!: boolean
      jest.isolateModules(() => {
        result = require('../src/hbx/utils').isInHBuilderX()
      })
      return result
    }

    test.each(['无配置', '仅旧根目录', '仅映射', '映射和旧根目录'])(
      '显式 CLI 工程不因插件路径被识别为内置环境：%s',
      (mode) => {
        process.env.UNI_PROJECT_TYPE = 'cli'
        if (mode.includes('映射')) {
          process.env.HX_PLUGIN_PATHS = JSON.stringify({
            'uniapp-cli-vite': path.join(
              root,
              'plugins [新]',
              'uniapp-cli-vite'
            ),
          })
        }
        if (mode.includes('旧根目录')) {
          process.env.UNI_HBUILDERX_PLUGINS = path.join(root, 'plugins [旧]')
        }
        const pluginsRoot = process.env.UNI_HBUILDERX_PLUGINS
        expect(isInHBuilderX()).toBe(false)
        expect(process.env.UNI_HBUILDERX_PLUGINS).toBe(pluginsRoot)
      }
    )

    test.each([
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ])(
      '沿用引入插件映射前的 about 初始化：映射=%s，已有根目录=%s',
      (withMapping, withPluginsRoot) => {
        const pluginsRoot = path.join(root, 'plugins [旧]')
        const aboutDir = path.join(pluginsRoot, 'about')
        const cliDir = path.join(pluginsRoot, 'uniapp-cli-vite')
        fs.mkdirSync(aboutDir, { recursive: true })
        fs.mkdirSync(cliDir)
        fs.writeFileSync(
          path.join(aboutDir, 'package.json'),
          JSON.stringify({ name: 'about' })
        )
        cwdSpy.mockReturnValue(cliDir)
        if (withPluginsRoot) {
          process.env.UNI_HBUILDERX_PLUGINS = path.join(
            root,
            'external-plugins'
          )
        }
        if (withMapping) {
          process.env.HX_PLUGIN_PATHS = JSON.stringify({
            'uniapp-cli-vite': path.join(root, 'other-compiler'),
          })
        }
        expect(isInHBuilderX()).toBe(true)
        expect(process.env.UNI_HBUILDERX_PLUGINS).toBe(pluginsRoot)
      }
    )

    test.each([undefined, 'cli', 'hbuilder'] as const)(
      '独立插件布局仅由明确的工程类型识别：%s',
      (projectType) => {
        if (projectType !== undefined) {
          process.env.UNI_PROJECT_TYPE = projectType
        }
        // 即使映射到当前目录，也不能将插件位置当作工程类型。
        process.env.HX_PLUGIN_PATHS = JSON.stringify({
          'uniapp-cli-vite': root,
        })
        expect(isInHBuilderX()).toBe(projectType === 'hbuilder')
        process.env.UNI_HBUILDERX_PLUGINS = path.join(root, 'plugins')
        expect(isInHBuilderX()).toBe(projectType === 'hbuilder')
      }
    )

    test('显式 HBuilder 工程无需依赖相邻 about 或插件路径变量', () => {
      process.env.UNI_PROJECT_TYPE = 'hbuilder'
      expect(isInHBuilderX()).toBe(true)
    })

    test('显式 CLI 工程优先于自动化测试根目录', () => {
      process.env.UNI_PROJECT_TYPE = 'cli'
      process.env.HX_APP_ROOT = root
      expect(isInHBuilderX()).toBe(false)
      expect(process.env.UNI_HBUILDERX_PLUGINS).toBeUndefined()
    })

    test('显式 HBuilder 工程保留自动化测试根目录初始化', () => {
      process.env.UNI_PROJECT_TYPE = 'hbuilder'
      process.env.HX_APP_ROOT = root
      expect(isInHBuilderX()).toBe(true)
      expect(process.env.UNI_HBUILDERX_PLUGINS).toBe(path.join(root, 'plugins'))
    })

    test.each([undefined, '', 'unknown'])(
      '未识别的工程类型不能通过插件映射推断：%s',
      (value) => {
        if (value !== undefined) {
          // 模拟旧启动端或外部进程传入约定之外的值。
          Object.assign(process.env, { UNI_PROJECT_TYPE: value })
        }
        expect(isInHBuilderX()).toBe(false)
        process.env.HX_PLUGIN_PATHS = '{}'
        expect(isInHBuilderX()).toBe(false)
        process.env.UNI_HBUILDERX_PLUGINS = path.join(root, 'plugins')
        expect(isInHBuilderX()).toBe(false)
      }
    )
  })
})
