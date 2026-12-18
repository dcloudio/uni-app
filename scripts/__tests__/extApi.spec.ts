import fs from 'fs-extra'
import os from 'node:os'
import path from 'node:path'
import { syncPagesFile, uts2ts } from '../ext-api'
import { syncExtApiDir } from '../syncExtComponentFile'

jest.mock('../syncExtComponentFile', () => ({ syncExtApiDir: jest.fn() }))
jest.mock('execa', () => jest.fn())

describe('扩展 API 源码同步', () => {
  const originalEnv = process.env
  let source: string
  let backup: string

  beforeEach(() => {
    source = fs.mkdtempSync(path.join(os.tmpdir(), '中文 项目[测试](web)-'))
    backup = path.join(source, 'backup')
    process.env = {
      ...originalEnv,
      UNI_APP_EXT_API_DIR: source,
      UNI_APP_EXT_API_DCLOUD_DIR: backup,
      UNI_APP_X_VAPOR: 'false',
    }
  })

  afterEach(() => {
    process.env = originalEnv
    fs.removeSync(source)
    jest.clearAllMocks()
  })

  function getResolver() {
    const plugin = uts2ts({ target: 'uni-h5', platform: 'web' }) as any
    return plugin
      .config()
      .resolve.alias.find(
        ({ find }) => find instanceof RegExp && find.test('@/uni_modules/test')
      ).customResolver
  }

  test('缺少外部源码时复用仓库副本并保留系统页面映射', async () => {
    delete process.env.UNI_APP_EXT_API_DCLOUD_DIR
    const resolve = getResolver()
    expect(await resolve('uni-openLocation')).toMatch(
      /\/uni-openLocation\/utssdk\/web\/index\.uts\.ts$/
    )
    expect(syncExtApiDir).not.toHaveBeenCalled()
    const pages = syncPagesFile([source], 'web')
    expect(
      pages['/uni_modules/uni-openLocation/pages/openLocation/openLocation']
    ).toBe('uni:openLocation')
  })

  test('备用源码优先于副本，源码中已删除的页面不从副本补回', async () => {
    fs.outputFileSync(path.join(source, 'uni-chooseLocation/.DS_Store'), '')
    const moduleDir = path.join(backup, 'uni-chooseLocation')
    fs.outputJsonSync(path.join(moduleDir, 'package.json'), {})
    const resolve = getResolver()
    await resolve('uni-chooseLocation')
    expect(syncExtApiDir).toHaveBeenCalledWith(moduleDir, expect.any(String))
    const pages = syncPagesFile([source, backup], 'web')
    expect(
      pages[
        '/uni_modules/uni-chooseLocation/pages/chooseLocation/chooseLocation'
      ]
    ).toBeUndefined()
  })

  test('主目录与备用目录都有模块时只同步一次主目录', async () => {
    const name = 'uni-primary'
    for (const dir of [source, backup]) {
      fs.outputJsonSync(path.join(dir, name, 'package.json'), {})
    }
    fs.outputFileSync(path.join(backup, name, 'pages/removed/removed.uvue'), '')
    const pages = syncPagesFile([source, backup], 'web')
    expect(
      pages['/uni_modules/uni-primary/pages/removed/removed']
    ).toBeUndefined()
    const resolve = getResolver()
    await resolve(name)
    await resolve(name + '/utssdk/web/index.uts.ts')
    expect(syncExtApiDir).toHaveBeenCalledTimes(1)
    expect(syncExtApiDir).toHaveBeenCalledWith(
      path.join(source, name),
      expect.any(String)
    )
  })

  test('配置备用目录后缺失源码时保留副本并报错，不从副本补回页面', async () => {
    const resolve = getResolver()
    await expect(resolve('uni-modal')).rejects.toThrow(
      path.join(backup, 'uni-modal', 'package.json')
    )
    expect(syncExtApiDir).not.toHaveBeenCalled()
    const pages = syncPagesFile([source, backup], 'web')
    expect(
      pages['/uni_modules/uni-modal/pages/uniModal/uniModal']
    ).toBeUndefined()
  })

  test('没有主目录时沿用原有行为，不单独同步备用目录', async () => {
    delete process.env.UNI_APP_EXT_API_DIR
    const dir = path.join(backup, 'uni-only-backup')
    fs.outputJsonSync(path.join(dir, 'package.json'), {})
    await getResolver()('uni-only-backup')
    expect(syncExtApiDir).not.toHaveBeenCalled()
  })

  test('仅残留系统文件时复用本地副本和页面', async () => {
    delete process.env.UNI_APP_EXT_API_DCLOUD_DIR
    fs.outputFileSync(path.join(source, 'uni-previewImage/.DS_Store'), '')
    await getResolver()('uni-previewImage')
    expect(syncExtApiDir).not.toHaveBeenCalled()
    expect(
      syncPagesFile([source], 'web')[
        '/uni_modules/uni-previewImage/pages/previewImage/previewImage'
      ]
    ).toBe('uni:previewImage')
  })

  test('源码通过软链接指向副本时跳过同步并保留页面', async () => {
    const dir = path.join(source, 'uni-picker')
    const resolve = getResolver()
    fs.symlinkSync(
      path.resolve(__dirname, '../../uni-ext-api/uni_modules/uni-picker'),
      dir,
      'junction'
    )
    await resolve('uni-picker')
    expect(
      syncPagesFile([source, backup], 'web')[
        '/uni_modules/uni-picker/pages/picker/picker'
      ]
    ).toBe('uni:picker')
    expect(syncExtApiDir).not.toHaveBeenCalled()
  })

  test('源码和副本都不存在时报告缺失的模块', async () => {
    delete process.env.UNI_APP_EXT_API_DCLOUD_DIR
    await expect(getResolver()('uni-missing-api')).rejects.toThrow(
      'uni-missing-api'
    )
    expect(syncExtApiDir).not.toHaveBeenCalled()
  })
})
