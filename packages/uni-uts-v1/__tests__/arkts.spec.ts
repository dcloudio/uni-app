import fs from 'fs-extra'
import path from 'path'
import { tmpdir } from 'os'
import { compileArkTS } from '../src/arkts'
import * as utsUtils from '../src/utils'

jest.mock('../src/utils', () => {
  const actual = jest.requireActual('../src/utils')
  return {
    ...actual,
    getUTSCompiler: jest.fn(),
  }
})

const getUTSCompiler = utsUtils.getUTSCompiler as jest.MockedFunction<
  typeof utsUtils.getUTSCompiler
>

const originalEnv = { ...process.env }

describe('arkts compiler', () => {
  let tempDir = ''

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(tmpdir(), 'uni-uts-arkts-'))
    process.env = {
      ...originalEnv,
      UNI_INPUT_DIR: tempDir,
      UNI_OUTPUT_DIR: path.resolve(tempDir, 'output'),
      UNI_APP_HARMONY_PROJECT_PATH: '',
      UNI_APP_X_TSC: 'false',
      UNI_APP_X_DOM2: 'true',
      UNI_UTS_MODULE_PREFIX: '',
      UNI_HBUILDERX_LANGID: 'en',
    }
  })

  afterEach(() => {
    fs.removeSync(tempDir)
    process.env = { ...originalEnv }
    jest.restoreAllMocks()
  })

  async function compileConfigs(moduleJson?: string, buildProfile?: string) {
    const pluginDir = path.resolve(tempDir, '测试 [项目] (1)/uni_modules/demo')
    const source = path.resolve(pluginDir, 'utssdk/app-harmony')
    fs.outputFileSync(
      path.resolve(source, 'index.uts'),
      'export const demo = 1'
    )
    if (moduleJson) {
      fs.writeFileSync(path.resolve(source, 'module.json5'), moduleJson)
    }
    if (buildProfile) {
      fs.writeFileSync(
        path.resolve(source, 'build-profile.json5'),
        buildProfile
      )
    }
    jest.spyOn(console, 'log').mockImplementation(() => {})
    getUTSCompiler.mockReturnValue({
      bundle: jest.fn().mockResolvedValue({ deps: [] }),
      UTSTarget: { ARKTS: 'arkts' } as any,
      parse: jest.fn() as any,
    })
    const result = await compileArkTS(pluginDir, { isX: false })
    const output = path.resolve(tempDir, 'output/uni_modules/demo')
    return {
      source,
      deps: result?.deps,
      moduleJson: fs.readJsonSync(
        path.resolve(output, 'src/main/module.json5')
      ),
      profile: fs.readJsonSync(path.resolve(output, 'build-profile.json5')),
    }
  }

  test('keeps the default module and build profile without plugin configs', async () => {
    const { moduleJson, profile } = await compileConfigs()
    expect(moduleJson.module).toEqual({
      name: 'uni_modules__demo',
      type: 'har',
      deviceTypes: ['default', 'tablet', '2in1'],
    })
    expect(
      profile.targets.map((target: { name: string }) => target.name)
    ).toEqual(['default'])
    expect(
      profile.targets[0].config.buildOption.arkOptions.runtimeOnly.packages
    ).toEqual(['@dcloudio/uni-app-runtime'])
  })

  test('merges sibling JSONC configs and tracks both files', async () => {
    const { source, deps, moduleJson, profile } = await compileConfigs(
      `{
        // 保留模块默认设备
        "module": {
          "name": "custom",
          "deviceTypes": ["tablet", "phone", "phone"],
          "metadata": [{"name": "a"}, {"name": "a"}]
        }
      }`,
      `{
        // 按名称合并默认目标和新增目标
        "targets": [
          {"name": "test", "config": {"enabled": true}},
          {"name": "default", "config": {"buildOption": {"arkOptions": {
            "runtimeOnly": {"packages": ["foo", "@dcloudio/uni-app-runtime", "foo"]}
          }}}},
          {"name": "test", "config": {"enabled": false, "values": [0, false, null, 0, null, false]}},
          {"extra": 1},
          {"extra": 2}
        ],
        "buildOptionSet": [
          {"name": "release", "arkOptions": {"a": true}},
          {"name": "release", "arkOptions": {"b": true}}
        ]
      }`
    )
    expect(moduleJson.module).toEqual({
      name: 'custom',
      type: 'har',
      deviceTypes: ['default', 'tablet', '2in1', 'phone'],
      metadata: [{ name: 'a' }, { name: 'a' }],
    })
    expect(profile.apiType).toBe('stageMode')
    expect(profile.targets[0].name).toBe('default')
    expect(
      profile.targets[0].config.buildOption.arkOptions.runtimeOnly.packages
    ).toEqual(['@dcloudio/uni-app-runtime', 'foo'])
    expect(profile.targets.slice(1)).toEqual([
      { name: 'test', config: { enabled: false, values: [0, false, null] } },
      { extra: 1 },
      { extra: 2 },
    ])
    expect(profile.buildOptionSet).toEqual([
      { name: 'release', arkOptions: { a: true, b: true } },
    ])
    expect(deps).toEqual(
      expect.arrayContaining([
        path.resolve(source, 'module.json5'),
        path.resolve(source, 'build-profile.json5'),
      ])
    )
  })

  test('passes the current plugin identity for self-referencing uni_modules imports', async () => {
    const pluginDir = path.resolve(tempDir, 'uni_modules/zstd')
    fs.outputFileSync(
      path.resolve(pluginDir, 'utssdk/app-harmony/index.uts'),
      'export const zstd = 1'
    )

    const log = jest.spyOn(console, 'log').mockImplementation(() => {})
    const bundle = jest.fn().mockImplementation(async () => {
      expect(log.mock.calls).toEqual([
        ['UTS plugin [zstd] compilation started'],
      ])
      return { deps: [] }
    })
    getUTSCompiler.mockReturnValue({
      bundle,
      UTSTarget: { ARKTS: 'arkts' } as any,
      parse: jest.fn() as any,
    })

    await compileArkTS(pluginDir, {
      isX: true,
      uni_modules: ['zstd', 'plugin-b'],
    })

    expect(bundle).toHaveBeenCalledWith(
      'arkts',
      expect.objectContaining({
        input: expect.objectContaining({
          pluginId: 'zstd',
          uniModules: ['zstd', 'plugin-b'],
          uniModulesPrefix: '',
        }),
      })
    )
    expect(log.mock.calls).toEqual([
      ['UTS plugin [zstd] compilation started'],
      ['UTS plugin [zstd] compilation completed'],
    ])
  })
})
