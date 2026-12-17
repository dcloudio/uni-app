import path from 'path'
import fs from 'fs'
import { initPluginUniOptions } from '../src/utils/plugin'
import {
  createPluginVueInstance,
  initPluginVueOptions,
} from '../src/vue/options'
import {
  initEasycoms,
  isUniPageFile,
  normalizePagesJson,
  pagesCacheSet,
  parsePagesJsonOnce,
  windowsCacheSet,
} from '@dcloudio/uni-cli-shared'

// 此处仅验证 ID 策略，真实编译器接入另由开发/发行编译验证。
jest.mock('@dcloudio/compiler-vapor-web', () => ({
  UNI_APP_SCOPE_ID: require('../../uni-cli-shared/lib/dom2/web/@vue/shared')
    .UNI_APP_SCOPE_ID,
}))

const inputDir = path.resolve(
  __dirname,
  '../../uni-uts-v1/__tests__/examples/uni-app-x'
)

describe('initPluginUniOptions', () => {
  test('collects the uni-app x Vapor script transform', () => {
    const uniAppXVaporScriptTransform = jest.fn()

    const options = initPluginUniOptions([
      {
        name: 'uni:vapor-script',
        uni: {
          uniAppXVaporScriptTransform,
        },
      },
    ])

    expect(options.uniAppXVaporScriptTransform).toBe(
      uniAppXVaporScriptTransform
    )
  })
})

describe('initPluginVueOptions', () => {
  const originalEnv = {
    UNI_APP_X: process.env.UNI_APP_X,
    UNI_APP_STYLE_ISOLATION_VERSION:
      process.env.UNI_APP_STYLE_ISOLATION_VERSION,
    UNI_APP_X_DOM2: process.env.UNI_APP_X_DOM2,
    UNI_APP_X_DOM2_DYNAMIC: process.env.UNI_APP_X_DOM2_DYNAMIC,
    UNI_APP_X_VAPOR: process.env.UNI_APP_X_VAPOR,
    UNI_INPUT_DIR: process.env.UNI_INPUT_DIR,
    NODE_ENV: process.env.NODE_ENV,
    UNI_PLATFORM: process.env.UNI_PLATFORM,
    UNI_UTS_PLATFORM: process.env.UNI_UTS_PLATFORM,
    VITE_ROOT_DIR: process.env.VITE_ROOT_DIR,
  }

  afterEach(() => {
    Object.entries(originalEnv).forEach(([key, value]) => {
      if (value === undefined) {
        Reflect.deleteProperty(process.env, key)
      } else {
        process.env[key] = value
      }
    })
  })

  test('Web Vapor 识别内置和项目 Easycom，保留普通组件解析', () => {
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_PLATFORM = 'h5'
    process.env.UNI_UTS_PLATFORM = 'web'
    process.env.UNI_INPUT_DIR = inputDir
    initEasycoms(
      path.resolve(
        __dirname,
        '../../uni-cli-shared/__tests__/examples/easycom'
      ),
      {
        platform: 'h5',
        dirs: [],
      }
    )
    const options = initPluginVueOptions(
      {
        base: '/',
        command: 'serve',
        platform: 'h5',
        inputDir,
        outputDir: '/dist',
        assetsDir: 'assets',
      } as any,
      initPluginUniOptions([])
    )
    const isEasyComponent = (options.template!.compilerOptions as any)
      .isEasyComponent
    expect(isEasyComponent('loading')).toBe(true)
    expect(isEasyComponent('v-uni-button')).toBe(true)
    expect(isEasyComponent('test')).toBe(true)
    expect(isEasyComponent('ordinary-component')).toBe(false)
  })

  test.each([
    ['android-vdom', 'app-android', false, false, ['typescript', 'decorators']],
    ['android-vapor', 'app-android', true, true, undefined],
    ['ios-vdom', 'app-ios', false, false, ['typescript', 'decorators']],
    ['ios-vapor', 'app-ios', true, true, undefined],
    ['harmony-vdom', 'app-harmony', false, false, ['typescript', 'decorators']],
    ['harmony-vapor', 'app-harmony', true, true, undefined],
    ['web', 'web', false, false, ['decorators']],
    ['web-vapor', 'web', true, true, undefined],
    ['mp', 'mp-weixin', false, false, ['decorators']],
  ] as const)(
    'injects the script transform for %s',
    (_name, platform, isDom2, expected, expectedParserPlugins) => {
      process.env.UNI_APP_X = 'true'
      process.env.UNI_UTS_PLATFORM = platform
      if (isDom2) {
        process.env.UNI_APP_X_DOM2 = 'true'
      } else {
        delete process.env.UNI_APP_X_DOM2
      }
      process.env.UNI_INPUT_DIR = inputDir
      const uniAppXVaporScriptTransform = jest.fn()
      const plugin = {
        name: 'uni:vapor-script',
        uni: { uniAppXVaporScriptTransform },
      }
      const uniPluginOptions = initPluginUniOptions([plugin])
      const options = {
        base: '/',
        command: 'serve',
        platform: 'h5',
        inputDir,
        outputDir: '/dist',
        assetsDir: 'assets',
      } as any

      const vueOptions = initPluginVueOptions(options, uniPluginOptions)

      expect(!!(vueOptions as any).uniAppXVaporScriptTransform).toBe(expected)
      expect(vueOptions.script?.babelParserPlugins).toEqual(
        expectedParserPlugins
      )
      if (expected) {
        expect((vueOptions as any).uniAppXVaporScriptTransform).toBe(
          uniAppXVaporScriptTransform
        )
      }
    }
  )

  test('preserves configured parser plugins in DOM2', () => {
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_UTS_PLATFORM = 'app-android'
    process.env.UNI_INPUT_DIR = inputDir
    const options = {
      base: '/',
      command: 'serve',
      platform: 'h5',
      inputDir,
      outputDir: '/dist',
      assetsDir: 'assets',
      vueOptions: {
        script: { babelParserPlugins: ['decorators-legacy'] },
      },
    } as any

    const vueOptions = initPluginVueOptions(options, initPluginUniOptions([]))

    expect(vueOptions.script?.babelParserPlugins).toEqual(['decorators-legacy'])
  })

  test('records script language metadata and limits implicit markers to development', () => {
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_UTS_PLATFORM = 'app-harmony'
    process.env.UNI_INPUT_DIR = inputDir
    const createDescriptor = () =>
      ({
        filename: path.join(inputDir, 'App.uvue'),
        styles: [],
        script: null,
        scriptSetup: { attrs: {} },
      } as any)
    const createVueOptions = () =>
      initPluginVueOptions(
        {
          base: '/',
          command: 'serve',
          platform: 'app-harmony',
          inputDir,
          outputDir: '/dist',
          assetsDir: 'assets',
        } as any,
        initPluginUniOptions([])
      ) as any

    process.env.NODE_ENV = 'development'
    const developmentDescriptor = createDescriptor()
    const developmentTransform = createVueOptions().uniAppXVaporSfcTransform
    developmentTransform(developmentDescriptor)
    // compiler-sfc 的解析缓存可能让同一 descriptor 再次进入扩展点。
    developmentTransform(developmentDescriptor)
    expect(developmentDescriptor.__uniAppXVaporSfcMeta).toEqual({
      scriptLang: 'ts',
      hasImplicitLang: true,
      defaultLang: 'ts',
    })

    process.env.NODE_ENV = 'production'
    const productionDescriptor = createDescriptor()
    createVueOptions().uniAppXVaporSfcTransform(productionDescriptor)
    expect(productionDescriptor.scriptSetup.lang).toBe('ts')
    expect(productionDescriptor.__uniAppXVaporSfcMeta).toEqual({
      scriptLang: 'ts',
    })
  })

  test.each(['serve', 'build'])(
    'Web Vapor 传入定制解析器及默认语言（%s）',
    (command) => {
      process.env.UNI_APP_X = 'true'
      process.env.UNI_APP_X_DOM2 = 'true'
      process.env.UNI_APP_X_VAPOR = 'true'
      process.env.UNI_PLATFORM = 'h5'
      process.env.UNI_UTS_PLATFORM = 'web'
      process.env.UNI_INPUT_DIR = inputDir
      const options = {
        base: '/',
        command,
        platform: 'h5',
        inputDir,
        outputDir: '/dist',
        assetsDir: 'assets',
      } as any

      const vueOptions = initPluginVueOptions(options, initPluginUniOptions([]))

      expect(
        (
          vueOptions.features as typeof vueOptions.features & {
            vapor?: boolean
          }
        )?.vapor
      ).toBe(true)
      expect(vueOptions.compiler!.compileScript).toBe(
        require('vue/compiler-sfc').compileScript
      )
      expect(vueOptions.compiler!.compileStyleAsync).toBe(
        require('vue/compiler-sfc').compileStyleAsync
      )
      expect((vueOptions as any).defaultScriptLang).toBe('ts')
      expect(vueOptions).not.toHaveProperty('uniAppXVaporSfcTransform')
      expect(vueOptions.template).not.toHaveProperty('vaporCompiler')
    }
  )

  test.each([
    'web',
    'mp-weixin',
    'app-android',
    'app-ios',
    'app-harmony',
  ] as const)(
    'preserves the platform script parser behavior on %s',
    (platform) => {
      process.env.UNI_APP_X = 'true'
      Reflect.deleteProperty(process.env, 'UNI_APP_X_DOM2')
      process.env.UNI_UTS_PLATFORM = platform
      process.env.UNI_INPUT_DIR = inputDir
      const options = {
        base: '/',
        command: 'serve',
        platform: 'h5',
        inputDir,
        outputDir: '/dist',
        assetsDir: 'assets',
      } as any
      const vueOptions = initPluginVueOptions(options, initPluginUniOptions([]))
      const compiler = require('../../uni-cli-shared/lib/@vue/compiler-sfc')
      const compile = (lang: string) => {
        const { descriptor } = compiler.parse(
          `<script setup lang="${lang}">const value: number = 1</script>`,
          { filename: '/project/pages/index/index.uvue' }
        )
        return () =>
          compiler.compileScript(descriptor, {
            ...vueOptions.script,
            id: 'test',
          })
      }

      if (platform === 'web' || platform === 'mp-weixin') {
        expect(compile('js')).toThrow()
      } else {
        // App VDOM 保持历史 UTS 解析规则，不按标准 JS/TS 区分解析器。
        expect(compile('js')).not.toThrow()
      }
      expect(compile('ts')).not.toThrow()
      expect(compile('uts')).not.toThrow()
    }
  )

  test.each([
    ['web', 'web'],
    ['android-vdom', 'app-android'],
  ] as const)('supports decorator tuple on %s', (_name, platform) => {
    process.env.UNI_APP_X = 'true'
    Reflect.deleteProperty(process.env, 'UNI_APP_X_DOM2')
    process.env.UNI_UTS_PLATFORM = platform
    process.env.UNI_INPUT_DIR = inputDir
    const decorators = ['decorators', { decoratorsBeforeExport: true }] as any
    const options = {
      base: '/',
      command: 'serve',
      platform: 'h5',
      inputDir,
      outputDir: '/dist',
      assetsDir: 'assets',
      vueOptions: {
        script: { babelParserPlugins: [decorators] },
      },
    } as any
    const vueOptions = initPluginVueOptions(options, initPluginUniOptions([]))

    expect(vueOptions.script?.babelParserPlugins).toEqual([
      decorators,
      ...(platform === 'app-android' ? ['typescript'] : []),
      'decorators',
    ])
    if (platform === 'web') {
      const compiler = require('../../uni-cli-shared/lib/@vue/compiler-sfc')
      const { descriptor } = compiler.parse(
        '<script setup lang="uts">function dec(value) {}\n@dec class Foo {}</script>',
        { filename: '/project/pages/index/index.uvue' }
      )
      expect(() =>
        compiler.compileScript(descriptor, {
          ...vueOptions.script,
          id: 'test',
        })
      ).not.toThrow()
    } else {
      const {
        resolveParserPlugins,
      } = require('../../uni-app-uts/src/plugins/android/uvue/sfc/compiler/script/context')
      expect(
        resolveParserPlugins('ts', vueOptions.script?.babelParserPlugins)
      ).not.toContain('decorators-legacy')
    }
  })

  test.each([
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ])(
    '仅固定 Web Vapor 根 App ID（发行：%s，存在 App.uvue：%s）',
    (isProduction, hasAppUVue) => {
      process.env.UNI_APP_X = 'true'
      process.env.UNI_APP_X_DOM2 = 'true'
      process.env.UNI_APP_X_VAPOR = 'true'
      process.env.UNI_PLATFORM = 'h5'
      process.env.UNI_INPUT_DIR = inputDir
      process.env.NODE_ENV = isProduction ? 'production' : 'development'
      process.env.VITE_ROOT_DIR = path.dirname(inputDir)
      const existsSync = fs.existsSync
      const exists = jest
        .spyOn(fs, 'existsSync')
        .mockImplementation((filename) =>
          filename === path.resolve(inputDir, 'App.uvue')
            ? hasAppUVue
            : existsSync(filename)
        )
      const appName = hasAppUVue ? 'App.uvue' : 'App.vue'
      const relativeDir = path.basename(inputDir)
      const custom = jest.fn(() => 'custom')
      try {
        for (const componentIdGenerator of [
          undefined,
          'filepath',
          'filepath-source',
          custom,
        ]) {
          const vueOptions = initPluginVueOptions(
            {
              inputDir,
              vueOptions: { features: { componentIdGenerator } },
            } as any,
            initPluginUniOptions([])
          )
          const generate = vueOptions.features!.componentIdGenerator as Function
          const getHash = jest.fn((value: string) => 'hash:' + value)
          exists.mockClear()
          custom.mockClear()
          for (const source of ['first', 'updated']) {
            expect(
              generate(
                `${relativeDir}/${appName}`,
                source,
                isProduction,
                getHash
              )
            ).toBe('212d40c7')
          }
          expect(getHash).not.toHaveBeenCalled()
          expect(custom).not.toHaveBeenCalled()
          for (const filename of [
            `${relativeDir}/components/App.uvue`,
            `${relativeDir}/components/App.vue`,
            `${relativeDir}/app.uvue`,
            `${relativeDir}/app.vue`,
            `${relativeDir}/${hasAppUVue ? 'App.vue' : 'App.uvue'}`,
          ]) {
            expect(generate(filename, 'content', isProduction, getHash)).toBe(
              typeof componentIdGenerator === 'function'
                ? 'custom'
                : 'hash:' +
                    filename +
                    (componentIdGenerator === 'filepath-source' ||
                    (!componentIdGenerator && isProduction)
                      ? 'content'
                      : '')
            )
            if (componentIdGenerator === custom) {
              expect(custom).toHaveBeenLastCalledWith(
                filename,
                'content',
                isProduction,
                getHash
              )
            }
          }
          expect(exists).not.toHaveBeenCalled()
        }
      } finally {
        exists.mockRestore()
      }
    }
  )

  test('仅页面及自定义窗口默认接收 App 样式，普通组件不受影响', () => {
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_APP_X_VAPOR = 'true'
    process.env.UNI_PLATFORM = 'h5'
    process.env.UNI_INPUT_DIR = inputDir
    const pages = parsePagesJsonOnce(inputDir, 'h5')
    const cachedPages = [...pagesCacheSet]
    const cachedWindows = [...windowsCacheSet]
    normalizePagesJson(
      JSON.stringify({ ...pages, topWindow: { path: './windows/top.uvue' } }),
      'h5'
    )
    pagesCacheSet.add('pages/index/index')
    const helpers = jest
      .spyOn(require('../../uni-cli-shared/src/utils'), 'requireUniHelpers')
      .mockImplementation(() => {
        throw new Error('Web 编译不应依赖 HBuilderX 插件')
      })
    try {
      const vueOptions = initPluginVueOptions(
        { inputDir } as any,
        initPluginUniOptions([])
      )
      const { isUniPage } = vueOptions.template!.compilerOptions as any
      expect(isUniPage(path.join(inputDir, 'pages/index/index.uvue'))).toBe(
        true
      )
      expect(isUniPage(path.join(inputDir, 'windows/top.uvue'))).toBe(true)
      expect(isUniPage(path.join(inputDir, 'components/App.uvue'))).toBe(false)
      // 样式接收范围包括窗口，但页面生命周期只能给真正的页面注入。
      const { extraOptions } = vueOptions.script as any
      expect(
        extraOptions({
          filename: path.join(inputDir, 'pages/index/index.uvue'),
        }).componentType
      ).toBe('page')
      expect(
        extraOptions({ filename: path.join(inputDir, 'windows/top.uvue') })
          .componentType
      ).toBe('component')
      expect(
        extraOptions({ filename: path.join(inputDir, 'App.uvue') })
      ).toEqual({ componentType: 'app' })
      expect(vueOptions.template!.compilerOptions).not.toHaveProperty(
        'extraOptions'
      )
      expect(helpers).not.toHaveBeenCalled()
    } finally {
      helpers.mockRestore()
      pagesCacheSet.clear()
      cachedPages.forEach((file) => pagesCacheSet.add(file))
      windowsCacheSet.clear()
      cachedWindows.forEach((file) => windowsCacheSet.add(file))
    }
  })

  test('非 Vapor 不改写 componentIdGenerator 或页面判定', () => {
    process.env.UNI_APP_X = 'true'
    delete process.env.UNI_APP_X_DOM2
    delete process.env.UNI_APP_X_VAPOR
    process.env.UNI_PLATFORM = 'h5'
    process.env.UNI_INPUT_DIR = inputDir
    const componentIdGenerator = () => 'custom'
    const vueOptions = initPluginVueOptions(
      {
        inputDir,
        vueOptions: { features: { componentIdGenerator } },
      } as any,
      initPluginUniOptions([])
    )
    expect(vueOptions.features!.componentIdGenerator).toBe(componentIdGenerator)
    expect(vueOptions.template!.compilerOptions).not.toHaveProperty('isUniPage')
  })

  test.each([true, false])(
    'App 按文件归属标记内联、外链和 scoped 样式（动态渲染 %s）',
    (dynamic) => {
      process.env.UNI_APP_X = 'true'
      process.env.UNI_APP_X_DOM2 = 'true'
      if (dynamic) process.env.UNI_APP_X_DOM2_DYNAMIC = 'true'
      else delete process.env.UNI_APP_X_DOM2_DYNAMIC
      process.env.UNI_UTS_PLATFORM = 'app-harmony'
      process.env.UNI_INPUT_DIR = inputDir
      const options = initPluginVueOptions(
        { inputDir, platform: 'app' } as any,
        initPluginUniOptions([])
      ) as any
      for (const file of ['App.uvue', 'Page.uvue', 'components/App.uvue']) {
        const styles = [
          { attrs: {} },
          { src: './shared.css', attrs: { src: './shared.css' } },
          { scoped: true, attrs: { componentType: 'app' } },
        ]
        options.uniAppXVaporSfcTransform({
          filename: path.join(inputDir, file),
          styles,
        })
        expect(styles.map((style) => style.attrs.componentType)).toEqual(
          file === 'App.uvue'
            ? ['app', 'app', 'app']
            : [undefined, undefined, undefined]
        )
      }
    }
  )

  test.each(['h5', 'mp-weixin'] as const)(
    '%s 按 App 文件归属标记样式，包含外链和 scoped 样式',
    async (platform) => {
      process.env.UNI_APP_X = 'true'
      delete process.env.UNI_APP_X_DOM2
      process.env.UNI_PLATFORM = platform
      process.env.UNI_UTS_PLATFORM = platform === 'h5' ? 'web' : platform
      process.env.UNI_INPUT_DIR = inputDir
      const options = initPluginVueOptions(
        { inputDir, platform } as any,
        initPluginUniOptions([])
      )
      for (const file of ['App.uvue', 'components/App.uvue']) {
        const result = options.compiler!.parse(
          '<style>:root { --color: red }</style>' +
            '<style src="./shared.css"></style>' +
            '<style scoped componentType="app">:root { --color: red }</style>',
          { filename: path.join(inputDir, file) }
        )
        expect(
          result.descriptor.styles.map((style) => style.attrs.componentType)
        ).toEqual(
          file === 'App.uvue'
            ? ['app', 'app', 'app']
            : [undefined, undefined, undefined]
        )
      }
      const plugin = createPluginVueInstance(options) as any
      plugin.configResolved({
        root: inputDir,
        command: 'build',
        isProduction: true,
        build: { sourcemap: false },
        css: {},
        define: {},
        logger: { warn: jest.fn() },
      })
      const output = await plugin.transform.call(
        {
          resolve: async () => ({ id: path.join(inputDir, 'shared.css') }),
          addWatchFile: jest.fn(),
          error: (error: Error) => {
            throw error
          },
        },
        '<script>export default {}</script><style src="./shared.css"></style>',
        path.join(inputDir, 'App.uvue')
      )
      expect(output.code).toContain('componentType=app')
      for (const ssr of [false, true]) {
        const emptyApp = await plugin.transform.call(
          {
            error: (error: Error) => {
              throw error
            },
          },
          '<script>export default {}</script>',
          path.join(inputDir, 'App.uvue'),
          { ssr }
        )
        if (platform === 'mp-weixin') {
          expect(emptyApp.code).toContain('type=style&index=0')
          expect(emptyApp.code).toContain('componentType=app')
        } else {
          expect(emptyApp.code).not.toContain('type=style')
        }
      }
    }
  )

  test.each([
    ['h5', true, true],
    ['h5', false, false],
    ['mp-weixin', false, true],
  ] as const)(
    '%s（Vapor %s）仅在支持默认变量时补空 App 样式',
    (platform, vapor, expected) => {
      process.env.UNI_APP_X = 'true'
      if (vapor) process.env.UNI_APP_X_DOM2 = 'true'
      else delete process.env.UNI_APP_X_DOM2
      process.env.UNI_PLATFORM = platform
      process.env.UNI_UTS_PLATFORM = platform === 'h5' ? 'web' : platform
      process.env.UNI_INPUT_DIR = inputDir
      const options = initPluginVueOptions(
        { inputDir, platform } as any,
        initPluginUniOptions([])
      )
      const { descriptor } = options.compiler!.parse(
        `<script setup>const test = '${platform}-${vapor}'</script>`,
        { filename: path.join(inputDir, 'App.uvue') }
      )
      expect(descriptor.styles.length).toBe(expected ? 1 : 0)
      if (expected) expect(descriptor.styles[0].attrs.componentType).toBe('app')
    }
  )

  test('Web Vapor 仅向根 App 的解析器传递 app 类型', () => {
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_APP_X_VAPOR = 'true'
    process.env.UNI_PLATFORM = 'h5'
    process.env.UNI_UTS_PLATFORM = 'web'
    process.env.UNI_INPUT_DIR = inputDir
    const parse = jest.spyOn(require('vue/compiler-sfc'), 'parse')
    try {
      const options = initPluginVueOptions(
        { inputDir, platform: 'h5' } as any,
        initPluginUniOptions([])
      )
      for (const file of ['App.uvue', 'components/App.uvue']) {
        const filename = path.join(inputDir, file)
        options.compiler!.parse('<script setup></script>', { filename })
        expect(parse.mock.calls.at(-1)?.[1]).toEqual(
          file === 'App.uvue'
            ? { filename, componentType: 'app' }
            : { filename }
        )
      }
    } finally {
      parse.mockRestore()
    }
  })

  test.each([
    ['mp-weixin', true, '2', false],
    ['mp-alipay', true, '2', false],
    ['mp-weixin', true, undefined, true],
    ['mp-alipay', true, undefined, true],
    ['mp-weixin', false, '2', true],
    ['h5', true, '2', true],
  ] as const)(
    '%s（uni-app x %s，策略 %s）的 scoped 产物',
    async (platform, isX, version, scoped) => {
      if (isX) process.env.UNI_APP_X = 'true'
      else delete process.env.UNI_APP_X
      delete process.env.UNI_APP_X_DOM2
      if (version) process.env.UNI_APP_STYLE_ISOLATION_VERSION = version
      else delete process.env.UNI_APP_STYLE_ISOLATION_VERSION
      process.env.UNI_PLATFORM = platform
      process.env.UNI_UTS_PLATFORM = platform === 'h5' ? 'web' : platform
      process.env.UNI_INPUT_DIR = inputDir
      const options = initPluginVueOptions(
        { inputDir, platform } as any,
        initPluginUniOptions([])
      )
      const compiler = options.compiler || require('@vue/compiler-sfc')
      const plugin = createPluginVueInstance({ ...options, compiler }) as any
      plugin.configResolved({
        root: inputDir,
        command: 'build',
        isProduction: true,
        build: { sourcemap: false },
        css: {},
        define: {},
        logger: { warn: jest.fn() },
      })
      for (const file of [
        'App.uvue',
        'pages/index.uvue',
        'components/box.uvue',
      ]) {
        const filename = path.join(inputDir, file)
        // 唯一源码避免各平台测试复用 compiler-sfc 的解析缓存。
        const source =
          `<!--${platform}-${isX}-${version}-->` +
          '<script>export default {}</script>' +
          '<style scoped>:root { --color: red } .box { color: red } :slotted(.item) { color: blue }</style>' +
          '<style scoped src="./shared.css"></style>'
        const { descriptor, errors } = compiler.parse(source, { filename })
        expect(errors).toEqual([])
        expect(descriptor.slotted).toBe(scoped)
        expect(
          descriptor.styles.every((style: any) => !!style.scoped === scoped)
        ).toBe(true)
        const css = await compiler.compileStyleAsync({
          ...options.style,
          filename,
          id: 'data-v-test',
          source: descriptor.styles[0].content,
          scoped: descriptor.styles[0].scoped,
        })
        expect(css.errors).toEqual([])
        expect(css.code.includes('data-v-test')).toBe(scoped)
        const output = await plugin.transform.call(
          {
            resolve: async () => ({ id: path.join(inputDir, 'shared.css') }),
            addWatchFile: jest.fn(),
            error: (error: Error) => {
              throw error
            },
          },
          source,
          filename
        )
        expect(output.code.includes('&scoped=')).toBe(scoped)
        expect(output.code.includes('__scopeId')).toBe(scoped)
      }
    }
  )

  test('App Vapor 保留 SharedData 和模板扩展配置', () => {
    process.env.UNI_APP_X = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_APP_X_VAPOR = 'true'
    process.env.UNI_PLATFORM = 'app'
    process.env.UNI_UTS_PLATFORM = 'app-android'
    process.env.UNI_INPUT_DIR = inputDir
    const helper = {}
    const helpers = jest
      .spyOn(require('../../uni-cli-shared/src/utils'), 'requireUniHelpers')
      .mockReturnValue(helper)
    try {
      const options = initPluginVueOptions(
        { inputDir, platform: 'app' } as any,
        initPluginUniOptions([])
      )
      expect(
        (options.script as any).extraOptions({
          filename: path.join(inputDir, 'App.uvue'),
        })
      ).toEqual({
        componentType: 'app',
        isWatch: process.env.NODE_ENV === 'development',
        dynamicSharedData: process.env.UNI_APP_X_DOM2_DYNAMIC === 'true',
        helper,
      })
      expect(helpers).toHaveBeenCalledTimes(1)
      expect(
        typeof (options.template!.compilerOptions as any).extraOptions
      ).toBe('function')
    } finally {
      helpers.mockRestore()
    }
  })

  test.each(['topWindow', 'leftWindow', 'rightWindow'])(
    '%s 配置更新或删除后，模板隔离判定使用新的 pages.json',
    (name) => {
      process.env.UNI_APP_X = 'true'
      process.env.UNI_APP_X_DOM2 = 'true'
      process.env.UNI_APP_X_VAPOR = 'true'
      process.env.UNI_PLATFORM = 'h5'
      process.env.UNI_INPUT_DIR = inputDir
      const pages = parsePagesJsonOnce(inputDir, 'h5')
      const cachedPages = [...pagesCacheSet]
      const cachedWindows = [...windowsCacheSet]
      normalizePagesJson(
        JSON.stringify({ ...pages, [name]: { path: 'windows/old.uvue' } }),
        'h5'
      )
      try {
        const vueOptions = initPluginVueOptions(
          { inputDir } as any,
          initPluginUniOptions([])
        )
        const { isUniPage } = vueOptions.template!.compilerOptions as any
        expect(isUniPage(path.join(inputDir, 'windows/old.uvue'))).toBe(true)
        // 与 pages.json 插件热更新时一致，重新标准化最新配置，而非修改旧缓存对象。
        normalizePagesJson(
          JSON.stringify({
            ...pages,
            [name]: { path: 'windows/new.uvue' },
          }),
          'h5'
        )
        expect(isUniPage(path.join(inputDir, 'windows/new.uvue'))).toBe(true)
        expect(isUniPage(path.join(inputDir, 'windows/old.uvue'))).toBe(false)
        expect(
          isUniPageFile(path.join(inputDir, 'windows/new.uvue'), inputDir)
        ).toBe(false)
        normalizePagesJson(
          JSON.stringify({ ...pages, [name]: undefined }),
          'h5'
        )
        expect(isUniPage(path.join(inputDir, 'windows/new.uvue'))).toBe(false)
      } finally {
        pagesCacheSet.clear()
        cachedPages.forEach((file) => pagesCacheSet.add(file))
        windowsCacheSet.clear()
        cachedWindows.forEach((file) => windowsCacheSet.add(file))
      }
    }
  )
})
