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

    function buildManifest() {
      const {
        uniAppManifestPlugin,
      } = require('../../src/plugins/js/manifestJson')
      const plugin = uniAppManifestPlugin(platform)
      plugin.buildEnd.call({
        getModuleIds: () => ['main.uts'],
        getModuleInfo: () => ({
          meta: {
            uniExtApis: ['uni.openBluetoothAdapter', 'uni.getSystemInfo'],
          },
        }),
      })
      return fs.readJsonSync(
        path.join(process.env.UNI_OUTPUT_DIR, 'manifest.json')
      )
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
