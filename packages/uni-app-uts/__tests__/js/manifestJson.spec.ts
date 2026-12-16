import fs from 'fs-extra'
import os from 'os'
import path from 'path'

const mockParseUniExtApiNamespaces = jest.fn()
const mockGetPluginInjectApis = jest.fn(() => [
  'uni.closeBluetoothAdapter',
  'uni.getClipboardData',
])

jest.mock('@dcloudio/uni-cli-shared', () => ({
  ...jest.requireActual('@dcloudio/uni-cli-shared'),
  parseUniExtApiNamespacesOnce: mockParseUniExtApiNamespaces,
  resolveUTSCompiler: () => ({
    ...jest.requireActual('../../../uni-uts-v1/src/utils'),
    getPluginInjectApis: mockGetPluginInjectApis,
    getPluginInjectComponents: () => [],
  }),
}))

jest.mock('../../src/plugins/compilerRuleVersion', () => ({
  getUniCompilerRuleVersion: () => 7,
}))

describe.each(['app-android', 'app-ios', 'app-harmony'] as const)(
  '%s manifest ext-api modules',
  (platform) => {
    let projectDir: string

    beforeEach(() => {
      jest.resetModules()
      projectDir = fs.mkdtempSync(
        path.join(os.tmpdir(), 'uni-ext-api 中文 [测试] (发行)-')
      )
      jest.replaceProperty(process, 'env', {
        ...process.env,
        NODE_ENV: 'production',
        UNI_INPUT_DIR: projectDir,
        UNI_OUTPUT_DIR: path.join(projectDir, 'dist'),
        UNI_PLATFORM: 'app',
        UNI_APP_X: 'true',
        UNI_APP_X_DOM2: 'true',
        UNI_APP_X_VAPOR: 'true',
        UNI_UTS_PLATFORM: platform,
        UNI_UTS_TARGET_LANGUAGE: 'javascript',
      })
      jest.spyOn(console, 'log').mockImplementation()
      mockParseUniExtApiNamespaces.mockReset()
    })

    afterEach(() => {
      jest.restoreAllMocks()
      fs.removeSync(projectDir)
    })

    function buildManifest(
      manifest?: Record<string, unknown>,
      uniExtApis = ['uni.openBluetoothAdapter', 'uni.getSystemInfo']
    ) {
      const {
        uniAppManifestPlugin,
      } = require('../../src/plugins/js/manifestJson')
      const plugin = uniAppManifestPlugin(platform)
      if (manifest) {
        plugin.transform.call(
          { addWatchFile: jest.fn() },
          JSON.stringify(manifest),
          plugin.resolveId('manifest-json-uts')
        )
      }
      plugin.buildEnd.call({
        getModuleIds: () => ['main.uts'],
        getModuleInfo: () => ({
          meta: { uniExtApis },
        }),
      })
      return fs.readJsonSync(
        path.join(process.env.UNI_OUTPUT_DIR, 'manifest.json')
      )
    }

    function buildComponents(template: string, modules = {}) {
      const { createComponentCollector } = require('../../src/plugins/utils')
      const { baseParse, NodeTypes } = require('@vue/compiler-core')
      const collect = createComponentCollector(platform)
      for (const node of baseParse(template).children) {
        if (node.type === NodeTypes.ELEMENT) collect(node)
      }
      mockGetPluginInjectApis.mockReturnValueOnce([])
      const manifest = buildManifest(
        { [platform]: { distribute: { modules } } },
        []
      )
      return manifest[platform].distribute.modules
    }

    const defaults = { 'uni-rich-text': {}, 'uni-camera': {} }
    const withScanning = { ...defaults, 'uni-barcode-scanning': {} }
    const withBoth = { ...withScanning, 'uni-rich-text': { native: {} } }
    const mixed =
      '<rich-text mode="native"/><rich-text mode="web"/><camera :mode="data.mode"/><camera/>'

    test('仅 Android 和 iOS 蒸汽模式追加组件依赖，多个实例取并集', () => {
      expect(buildComponents(mixed)).toEqual(
        platform === 'app-harmony' ? defaults : withBoth
      )
    })

    function addLocalModule(entry: string, name = 'uni-bluetooth') {
      const dir = path.join(projectDir, 'uni_modules', name)
      fs.outputJsonSync(path.join(dir, 'package.json'), {
        uni_modules: { 'uni-ext-api': { uni: ['openBluetoothAdapter'] } },
      })
      fs.outputFileSync(path.join(dir, 'utssdk', entry, 'index.uts'), '')
      mockParseUniExtApiNamespaces.mockImplementation(
        jest.requireActual('@dcloudio/uni-cli-shared')
          .parseUniExtApiNamespacesOnce
      )
    }

    if (platform === 'app-harmony') {
      test('keeps modules required by other APIs even for a compiled same-ID plugin', () => {
        addLocalModule(platform)
        const shared = jest.requireActual('@dcloudio/uni-cli-shared')
        shared.getCurrentCompiledUTSPlugins().add('uni-bluetooth')
        expect(buildManifest()[platform].distribute.modules).toHaveProperty(
          'uni-bluetooth'
        )
      })
    } else {
      test('VDOM 保留原有摇树结果', () => {
        delete process.env.UNI_APP_X_DOM2
        delete process.env.UNI_APP_X_VAPOR
        expect(buildComponents(mixed)).toEqual(defaults)
      })

      test.each([
        ['', '', defaults],
        ['mode="web"', 'mode="normal"', defaults],
        [`:mode="'web'"`, `:mode="'normal'"`, defaults],
        [':mode="`web`"', ':mode="`normal`"', defaults],
        [`:mode="'web' as const"`, `:mode="'normal' as const"`, defaults],
        [':nodes="nodes"', '@scancode="handler"', defaults],
        ['v-model="nodes"', 'v-model:other="other"', defaults],
        ['mode="web"', 'mode="scanCode"', withScanning],
        [
          'mode="native"',
          'mode="normal"',
          { ...defaults, 'uni-rich-text': { native: {} } },
        ],
        [`:mode="'native'"`, `:mode="'scanCode'"`, withBoth],
        [':mode="mode"', ':mode="data.mode"', withBoth],
        ['v-model:mode="mode"', 'v-model:mode="mode"', withBoth],
        ['v-bind="props"', 'v-bind="props"', withBoth],
        [':[key]="value"', ':[key]="value"', withBoth],
      ])('组件依赖 %s / %s', (rich, camera, expected) => {
        const template = `<rich-text ${rich}/><camera ${camera}/>`
        expect(buildComponents(template)).toEqual(expected)
      })

      test('保留手写模块配置', () => {
        const modules = {
          'uni-rich-text': { native: { custom: true } },
          'uni-barcode-scanning': { custom: true },
        }
        expect(buildComponents(mixed, modules)).toMatchObject(modules)
      })

      test.each([
        ['uni-camera', '<camera mode="scanCode"/>', {}],
        [
          'uni-barcode-scanning',
          '<camera mode="scanCode"/>',
          { 'uni-camera': {} },
        ],
        ['uni-rich-text', '<rich-text mode="native"/>', {}],
      ] as const)('本地 %s 不重复引入内置依赖', (name, template, expected) => {
        addLocalModule(platform, name)
        expect(buildComponents(template)).toEqual(expected)
      })

      test('excludes a same-ID module even when another API is used', () => {
        addLocalModule(platform)
        expect(buildManifest()[platform].distribute.modules).toEqual({
          'uni-getSystemInfo': {},
          'uni-clipboard': {},
        })
      })

      test('writes an empty modules object when the only module is local', () => {
        addLocalModule(platform)
        mockGetPluginInjectApis.mockReturnValueOnce([])
        const manifest = buildManifest(undefined, ['uni.closeBluetoothAdapter'])
        expect(manifest[platform]?.distribute?.modules).toEqual({})
      })

      test('keeps modules available locally only on another platform', () => {
        addLocalModule(platform === 'app-ios' ? 'app-android' : 'app-ios')
        expect(buildManifest()[platform].distribute.modules).toHaveProperty(
          'uni-bluetooth'
        )
      })

      test('keeps the native module when only app-js is available locally', () => {
        process.env.UNI_APP_X_UVUE_SCRIPT_ENGINE = 'js'
        addLocalModule('app-js')
        expect(buildManifest()[platform].distribute.modules).toHaveProperty(
          'uni-bluetooth'
        )
      })

      test('preserves explicitly configured modules', () => {
        addLocalModule(platform)
        const modules = { 'uni-bluetooth': { enabled: true } }
        const manifest = buildManifest({
          [platform]: { distribute: { modules } },
        })
        expect(manifest[platform].distribute.modules).toMatchObject(modules)
      })

      test('keeps the native module when app-js takes precedence over a native entry', () => {
        process.env.UNI_APP_X_UVUE_SCRIPT_ENGINE = 'js'
        addLocalModule(platform)
        addLocalModule('app-js')
        expect(buildManifest()[platform].distribute.modules).toHaveProperty(
          'uni-bluetooth'
        )
      })
    }

    test('excludes locally provided APIs from app and plugin dependencies', () => {
      mockParseUniExtApiNamespaces.mockReturnValue({
        openBluetoothAdapter: [
          '@/uni_modules/uni-bluetooth',
          'openBluetoothAdapter',
        ],
        closeBluetoothAdapter: [
          '@/uni_modules/uni-bluetooth',
          'closeBluetoothAdapter',
        ],
      })

      const manifest = buildManifest()

      expect(manifest[platform].distribute.modules).not.toHaveProperty(
        'uni-bluetooth'
      )
      expect(manifest[platform].distribute.modules).toHaveProperty(
        'uni-getSystemInfo'
      )
      expect(manifest[platform].distribute.modules).toHaveProperty(
        'uni-clipboard'
      )
      expect(mockParseUniExtApiNamespaces).toHaveBeenCalledWith(
        platform,
        'javascript'
      )
    })

    test('retains built-in modules when no local API overrides exist', () => {
      mockParseUniExtApiNamespaces.mockReturnValue({})

      const manifest = buildManifest()

      expect(manifest[platform].distribute.modules).toHaveProperty(
        'uni-bluetooth'
      )
    })

    test('retains a module still required by an API without a local override', () => {
      mockParseUniExtApiNamespaces.mockReturnValue({
        openBluetoothAdapter: [
          '@/uni_modules/uni-custom-bluetooth',
          'openBluetoothAdapter',
        ],
      })

      const manifest = buildManifest()

      expect(manifest[platform].distribute.modules).toHaveProperty(
        'uni-bluetooth'
      )
    })
  }
)
