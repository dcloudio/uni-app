const mockUts2js = jest.fn((_options: Record<string, unknown>) => ({
  name: 'uts2js',
}))
const mockResolveUasmLoadPath = jest.fn()
const mockCreateLoadUasmTransformer = jest.fn()
const mockCollectExtApiUsageAst = jest.fn()
const mockCreateUniAppXScriptMacrosTransformer = jest.fn()
const mockCreateSharedDataTransformer = jest.fn()
const mockInitUts2jsExtApiOptions = jest.fn(() => ({
  collectExtApiUsageAst: mockCollectExtApiUsageAst,
}))
const mockInitUasmTransformOptions = jest.fn((platform: string) => ({
  targetArchs: ['arm64-v8a'],
  resolve: (modulePath: string) =>
    mockResolveUasmLoadPath(modulePath, platform),
  createLoadUasmTransformer: mockCreateLoadUasmTransformer,
}))

jest.mock('@dcloudio/uni-cli-shared', () => {
  const plugin = (name: string) => () => ({ name })
  return {
    UNI_EASYCOM_EXCLUDE: [],
    enableSourceMap: () => false,
    getWorkers: () => ({}),
    initUts2jsSharedDataOptions: () => ({
      resolveFieldMeta: jest.fn(),
      createSharedDataTransformer: mockCreateSharedDataTransformer,
    }),
    initUts2jsExtApiOptions: mockInitUts2jsExtApiOptions,
    createUniAppXScriptMacrosTransformer:
      mockCreateUniAppXScriptMacrosTransformer,
    isNormalCompileTarget: () => process.env.UNI_COMPILE_TARGET !== 'ext-api',
    initUasmTransformOptions: mockInitUasmTransformOptions,
    parseUniExtApiNamespacesOnce: () => ({}),
    resolveUTSCompiler: () => ({
      uts2js: mockUts2js,
    }),
    uniDecryptUniModulesPlugin: plugin('decrypt'),
    uniEasycomPlugin: plugin('easycom'),
    uniEncryptUniModulesAssetsPlugin: plugin('encrypt-assets'),
    uniEncryptUniModulesPlugin: plugin('encrypt'),
    uniHBuilderXConsolePlugin: (method: string) => ({
      name: 'console',
      method,
    }),
    uniSharedDataPlugin: plugin('shared-data'),
    uniStatsPlugin: plugin('stats'),
    uniUasmPlugin: plugin('uasm'),
    uniUTSAppUniModulesPlugin: plugin('uni-modules'),
    uniUTSUVueJavaScriptPlugin: plugin('js'),
    uniUniModulesExtApiPlugin: plugin('ext-api'),
    uniVaporScriptPlugin: plugin('vapor-script'),
    uniWorkersPlugin: plugin('workers'),
  }
})

jest.mock('../../src/plugins/dom2/css', () => ({
  uniAppCssPrePlugin: () => ({ name: 'css-pre' }),
  uniAppCssPlugin: () => ({ name: 'css' }),
}))

jest.mock('../../src/plugins/js/extApiPages', () => ({
  replaceExtApiPagePaths: () => ({ name: 'replace-ext-api-pages' }),
}))

jest.mock('../../src/plugins/js/mainUTS', () => ({
  uniAppJsEngineMainPlugin: () => ({ name: 'main' }),
}))

jest.mock('../../src/plugins/js/manifestJson', () => ({
  uniAppManifestPlugin: () => ({ name: 'manifest' }),
}))

jest.mock('../../src/plugins/js/pagesJson', () => ({
  uniAppPagesPlugin: () => ({ name: 'pages' }),
}))

jest.mock('../../src/plugins/js/plugin', () => ({
  createUniAppJsEnginePlugin: () => () => ({ name: 'js-engine' }),
}))

jest.mock('../../src/plugins/android-dom2/devPlugin', () => ({
  uniAppXAndroidEngineDevPlugin: () => ({ name: 'android-engine-dev' }),
}))

jest.mock('../../src/plugins/utils', () => ({
  SHARED_DATA_LIB_GLOBAL_NAME: '__uniSharedDataLib',
}))

describe('android-dom2 plugin init', () => {
  const originalEnv = {
    UNI_APP_X_DOM2: process.env.UNI_APP_X_DOM2,
    UNI_APP_X_DOM2_DYNAMIC: process.env.UNI_APP_X_DOM2_DYNAMIC,
    UNI_COMPILE_TARGET: process.env.UNI_COMPILE_TARGET,
    UNI_COMPILE_EXT_API_TYPE: process.env.UNI_COMPILE_EXT_API_TYPE,
    UNI_APP_X_CACHE_DIR: process.env.UNI_APP_X_CACHE_DIR,
    UNI_INPUT_DIR: process.env.UNI_INPUT_DIR,
    UNI_COMPILER_VERSION: process.env.UNI_COMPILER_VERSION,
    UNI_APP_X_SINGLE_THREAD: process.env.UNI_APP_X_SINGLE_THREAD,
    UNI_UTS_PLATFORM: process.env.UNI_UTS_PLATFORM,
    UNI_UTS_TARGET_LANGUAGE: process.env.UNI_UTS_TARGET_LANGUAGE,
    NODE_ENV: process.env.NODE_ENV,
  }

  afterEach(() => {
    mockUts2js.mockClear()
    mockResolveUasmLoadPath.mockClear()
    mockInitUasmTransformOptions.mockClear()
    mockInitUts2jsExtApiOptions.mockClear()
    Object.entries(originalEnv).forEach(([key, value]) => {
      if (value === undefined) {
        Reflect.deleteProperty(process.env, key)
      } else {
        process.env[key] = value
      }
    })
    jest.resetModules()
  })

  function initPlugins(dynamic = false, dom2 = true) {
    if (dom2) {
      process.env.UNI_APP_X_DOM2 = 'true'
    } else {
      Reflect.deleteProperty(process.env, 'UNI_APP_X_DOM2')
    }
    if (dynamic) {
      process.env.UNI_APP_X_DOM2_DYNAMIC = 'true'
    } else {
      Reflect.deleteProperty(process.env, 'UNI_APP_X_DOM2_DYNAMIC')
    }
    process.env.UNI_APP_X_CACHE_DIR = '/tmp/cache'
    process.env.UNI_INPUT_DIR = '/tmp/input'
    process.env.UNI_COMPILER_VERSION = '1.0.0'
    process.env.UNI_APP_X_SINGLE_THREAD = 'true'
    process.env.UNI_UTS_PLATFORM = 'app-android'
    process.env.UNI_UTS_TARGET_LANGUAGE = 'javascript'
    return require('../../src/plugins/android-dom2/index').init()
  }

  test.each([
    ['development', true, 'uni.__f__'],
    ['production', true, 'uni.__f__'],
    ['development', false, 'uni.__log__'],
  ] as const)('%s / DOM2=%s 生成 %s 日志入口', (env, dom2, method) => {
    process.env.NODE_ENV = env
    const plugins = initPlugins(false, dom2)
    expect(plugins).toContainEqual({ name: 'console', method })
  })

  test('normal compile target includes stats plugin', () => {
    Reflect.deleteProperty(process.env, 'UNI_COMPILE_TARGET')

    const plugins = initPlugins()

    expect(plugins.map((plugin: { name: string }) => plugin.name)).toContain(
      'stats'
    )
  })

  test('dom2 includes css plugin', () => {
    const plugins = initPlugins()

    expect(plugins.map((plugin: { name: string }) => plugin.name)).toContain(
      'css'
    )
  })

  test('dom2 includes vapor script plugin', () => {
    const plugins = initPlugins()

    expect(plugins.map((plugin: { name: string }) => plugin.name)).toContain(
      'vapor-script'
    )
  })

  test('non-dom2 keeps Ext API collection without UASM transform', () => {
    initPlugins(false, false)

    expect(mockInitUasmTransformOptions).not.toHaveBeenCalled()
    expect(mockInitUts2jsExtApiOptions).toHaveBeenCalledTimes(1)
    expect(mockUts2js).toHaveBeenCalledWith(
      expect.objectContaining({
        uasm: undefined,
        extApi: { collectExtApiUsageAst: mockCollectExtApiUsageAst },
      })
    )
  })

  test('configures android UASM resolver', () => {
    initPlugins()

    const options = mockUts2js.mock.calls[0]?.[0] as {
      uasm: {
        targetArchs: string[]
        resolve(modulePath: string): string | undefined
        createLoadUasmTransformer: unknown
      }
    }
    expect(options?.uasm.targetArchs).toEqual(['arm64-v8a'])
    expect(options?.uasm.createLoadUasmTransformer).toBe(
      mockCreateLoadUasmTransformer
    )
    options?.uasm.resolve('uni_modules/test-uasm')
    expect(mockResolveUasmLoadPath).toHaveBeenCalledWith(
      'uni_modules/test-uasm',
      'app-android'
    )
  })

  test('configures the decrypt Ext API collector for uts2js', () => {
    initPlugins()

    expect(mockUts2js).toHaveBeenCalledWith(
      expect.objectContaining({
        extApi: { collectExtApiUsageAst: mockCollectExtApiUsageAst },
      })
    )
  })

  test('configures the script macros transformer for uts2js', () => {
    initPlugins()

    expect(mockUts2js).toHaveBeenCalledWith(
      expect.objectContaining({
        scriptMacros: {
          createUniAppXScriptMacrosTransformer:
            mockCreateUniAppXScriptMacrosTransformer,
        },
      })
    )
  })

  test('configures the SharedData transformer for uts2js', () => {
    initPlugins()

    expect(mockUts2js).toHaveBeenCalledWith(
      expect.objectContaining({
        sharedData: expect.objectContaining({
          createSharedDataTransformer: mockCreateSharedDataTransformer,
        }),
      })
    )
  })

  test('dom2 configures SharedData global access', () => {
    initPlugins()

    expect(mockUts2js).toHaveBeenCalledWith(
      expect.objectContaining({
        sharedDataLibName: '__uniSharedDataLib',
        sharedDataLibAsGlobal: true,
      })
    )
  })

  test('dynamic dom2 does not configure SharedData global access', () => {
    initPlugins(true)

    expect(mockUts2js).toHaveBeenCalledWith(
      expect.objectContaining({
        sharedDataLibName: undefined,
        sharedDataLibAsGlobal: false,
      })
    )
  })

  test('development includes android engine dev plugin', () => {
    process.env.NODE_ENV = 'development'

    const plugins = initPlugins()

    expect(plugins.map((plugin: { name: string }) => plugin.name)).toContain(
      'android-engine-dev'
    )
  })

  test('ext-api excludes stats plugin', () => {
    process.env.UNI_COMPILE_TARGET = 'ext-api'

    const plugins = initPlugins()

    expect(
      plugins.map((plugin: { name: string }) => plugin.name)
    ).not.toContain('stats')
  })

  test.each([undefined, 'ext-api', 'uni_modules'] as const)(
    'Android DOM2 不开启 TS 的 UTS 转换：%s',
    (target) => {
      if (target === undefined) {
        Reflect.deleteProperty(process.env, 'UNI_COMPILE_TARGET')
      } else {
        process.env.UNI_COMPILE_TARGET = target
      }
      initPlugins()
      expect(
        mockUts2js.mock.calls[0][0].transformTypeScriptAsUTS
      ).toBeUndefined()
    }
  )
})

export {}
