import fs from 'fs-extra'
import os from 'os'
import path from 'path'
import { compileEncrypt } from '../src/encrypt'
import * as shared from '../src/shared'
import * as utils from '../src/utils'

describe('compileEncrypt', () => {
  const originalEnv = { ...process.env }
  let tempDir: string
  let inputDir: string
  let outputDir: string
  let cacheDir: string
  let pluginDir: string

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uts-encrypt-'))
    inputDir = path.join(tempDir, 'input')
    outputDir = path.join(tempDir, 'output')
    cacheDir = path.join(tempDir, 'cache')
    pluginDir = path.join(inputDir, 'uni_modules', 'test-encrypt')
    fs.ensureDirSync(path.join(pluginDir, 'encrypt'))
    fs.ensureDirSync(path.join(pluginDir, 'utssdk'))

    process.env.NODE_ENV = 'development'
    process.env.UNI_INPUT_DIR = inputDir
    process.env.UNI_OUTPUT_DIR = outputDir
    process.env.HX_DEPENDENCIES_DIR = cacheDir
    process.env.UNI_UTS_PLATFORM = 'app-android'
    process.env.UNI_UTS_USING_ROLLUP = 'true'
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    fs.removeSync(tempDir)
    jest.restoreAllMocks()
  })

  test('Android vapor 使用 JS code 缓存', async () => {
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_APP_X_UVUE_SCRIPT_ENGINE = 'native'
    const indexJs = path.join(
      cacheDir,
      'app-android',
      'uts',
      'uni_modules',
      'test-encrypt',
      'index.js'
    )
    fs.outputFileSync(indexJs, 'const encryptedPlugin = true\n')
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    const result = await compileEncrypt(pluginDir, true)

    expect(errorSpy).not.toHaveBeenCalled()
    expect(result.code).toContain('const encryptedPlugin = true')
    expect(result.code).toContain(
      "uni.requireUTSPlugin('uni_modules/test-encrypt')"
    )
  })

  test('Android vapor 缺少 JS code 缓存时提示重新打包基座', async () => {
    process.env.UNI_APP_X_DOM2 = 'true'
    process.env.UNI_APP_X_UVUE_SCRIPT_ENGINE = 'native'
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    const result = await compileEncrypt(pluginDir, true)
    expect(result.errMsg).not.toBe('')

    expect(errorSpy).toHaveBeenCalledWith(
      'uts插件[test-encrypt]不存在，请重新打包自定义基座'
    )
  })

  test('WGT 缺少加密插件代理产物时返回失败', async () => {
    process.env.NODE_ENV = 'production'
    process.env.UNI_APP_PRODUCTION_TYPE = 'WGT'
    process.env.UNI_UTS_PLATFORM = 'app-ios'
    process.env.UNI_MODULES_ENCRYPT_CACHE_DIR = cacheDir
    jest.spyOn(console, 'error').mockImplementation(() => {})

    await expect(compileEncrypt(pluginDir, true)).resolves.toMatchObject({
      errMsg: 'uts插件[test-encrypt]编译失败',
    })
  })

  test('Android 原生模式缺少 jar 缓存时记录失败', async () => {
    delete process.env.UNI_APP_X_DOM2
    jest.spyOn(console, 'error').mockImplementation(() => {})

    const result = await compileEncrypt(pluginDir, true)
    expect(result.errMsg).not.toBe('')
  })

  describe('uni_helpers 编译', () => {
    const decrypt = jest.fn()
    const nativeCompile = jest.fn()

    beforeEach(() => {
      fs.removeSync(path.join(pluginDir, 'utssdk'))
      fs.outputJsonSync(path.join(pluginDir, 'package.json'), {})
      process.env.UNI_MODULES_ENCRYPT_CACHE_DIR = path.join(
        tempDir,
        'encrypted'
      )
      fs.outputJsonSync(
        path.join(
          process.env.UNI_MODULES_ENCRYPT_CACHE_DIR,
          'uni_modules/test-encrypt/package.json'
        ),
        {}
      )
      decrypt.mockReset().mockResolvedValue('')
      nativeCompile.mockReset().mockResolvedValue({ code: 0, msg: '' })
      jest.spyOn(shared, 'resolveHBuilderXPluginPath').mockReturnValue(tempDir)
      jest.spyOn(utils, 'requireUniHelpers').mockReturnValue({ DUM: decrypt })
      jest.spyOn(utils, 'getKotlinCompilerServer').mockReturnValue({
        getKotlincHome: () => tempDir,
        getDefaultJar: () => [],
        compile: nativeCompile,
        compileCpp: jest.fn(),
      })
      jest.spyOn(console, 'error').mockImplementation(() => {})
    })

    test.each([false, true])(
      '解密及扩展异常保留原有处理（蒸汽=%s）',
      async (vapor) => {
        process.env.UNI_APP_X_DOM2 = vapor ? 'true' : undefined
        const exit = jest.spyOn(process, 'exit').mockImplementation(() => {
          throw new Error('process.exit')
        })
        decrypt.mockResolvedValueOnce('decrypt failed')
        await expect(compileEncrypt(pluginDir, true)).rejects.toThrow(
          'process.exit'
        )
        expect(console.error).toHaveBeenCalledWith('decrypt failed')
        expect(exit).toHaveBeenCalledWith(0)

        decrypt.mockRejectedValueOnce(new Error('decrypt exception'))
        await expect(compileEncrypt(pluginDir, true)).rejects.toThrow(
          'decrypt exception'
        )
        jest.mocked(utils.getKotlinCompilerServer).mockReturnValue(undefined)
        await expect(compileEncrypt(pluginDir, true)).rejects.toThrow(
          '正在安装 uts Android 运行扩展'
        )
        expect(nativeCompile).not.toHaveBeenCalled()
      }
    )

    test.each([false, true])(
      '蒸汽原生编译失败返回 errMsg（抛异常=%s）',
      async (throws) => {
        process.env.UNI_APP_X_DOM2 = 'true'
        if (throws) nativeCompile.mockRejectedValue(new Error('native failed'))
        else nativeCompile.mockResolvedValue({ code: 1, msg: 'native failed' })
        await expect(compileEncrypt(pluginDir, true)).resolves.toMatchObject({
          errMsg: 'native failed',
          code: 'export default {}',
          encrypt: true,
        })
        expect(console.error).toHaveBeenCalledWith('native failed')
        if (throws) {
          delete process.env.UNI_APP_X_DOM2
          await expect(compileEncrypt(pluginDir, true)).rejects.toThrow(
            'native failed'
          )
        }
      }
    )

    test('文件读取异常不进入原生编译容错', async () => {
      process.env.UNI_APP_X_DOM2 = 'true'
      fs.removeSync(
        path.join(
          process.env.UNI_MODULES_ENCRYPT_CACHE_DIR!,
          'uni_modules/test-encrypt/package.json'
        )
      )
      await expect(compileEncrypt(pluginDir, true)).rejects.toThrow()
      expect(nativeCompile).not.toHaveBeenCalled()
    })
  })

  test('Android 原生模式使用 jar 缓存', async () => {
    delete process.env.UNI_APP_X_DOM2
    const indexJar = path.join(
      cacheDir,
      'app-android',
      'uts',
      'uni_modules',
      'test-encrypt',
      'index.jar'
    )
    fs.outputFileSync(indexJar, '')
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    const result = await compileEncrypt(pluginDir, true)

    expect(errorSpy).not.toHaveBeenCalled()
    expect(result.code).toBe('export default {}')
  })
})
