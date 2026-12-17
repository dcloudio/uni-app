import fs from 'fs-extra'
import glob from 'fast-glob'
import os from 'node:os'
import path from 'node:path'
import { type CopyOptions, initUasmModules } from '@dcloudio/uni-cli-shared'
import type { ResolvedConfig } from 'vite'
import * as androidUasm from '../src/plugins/android/uasm'
import { configResolved, createUniOptions } from '../src/plugins/utils'

type AppPlatform = 'app-android' | 'app-ios' | 'app-harmony'

function resolveCopyOptions(platform: AppPlatform) {
  const copyOptions = createUniOptions(platform)!
    .copyOptions as () => CopyOptions
  return copyOptions()
}

function resolveCopyAssets(platform: AppPlatform) {
  return resolveCopyOptions(platform).assets
}

describe('createUniOptions', () => {
  const originalEnv = {
    NODE_ENV: process.env.NODE_ENV,
    UNI_NODE_ENV: process.env.UNI_NODE_ENV,
    UNI_COMPILE_TARGET: process.env.UNI_COMPILE_TARGET,
    UNI_APP_X_DOM2: process.env.UNI_APP_X_DOM2,
    UNI_APP_X_TARGET_ARCHS: process.env.UNI_APP_X_TARGET_ARCHS,
    UNI_INPUT_DIR: process.env.UNI_INPUT_DIR,
    UNI_OUTPUT_DIR: process.env.UNI_OUTPUT_DIR,
    HX_IS_LITE_MODE: process.env.HX_IS_LITE_MODE,
  }
  let inputDir: string

  beforeEach(() => {
    inputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-app-uts-utils-'))
    process.env.NODE_ENV = 'development'
    process.env.UNI_NODE_ENV = 'development'
    delete process.env.UNI_COMPILE_TARGET
    process.env.UNI_INPUT_DIR = inputDir
    process.env.UNI_OUTPUT_DIR = path.join(inputDir, 'output')
    delete process.env.UNI_APP_X_TARGET_ARCHS
    delete process.env.HX_IS_LITE_MODE
  })

  afterEach(() => {
    jest.restoreAllMocks()
    fs.removeSync(inputDir)
    Object.entries(originalEnv).forEach(([key, value]) => {
      if (value === undefined) {
        delete process.env[key]
      } else {
        process.env[key] = value
      }
    })
  })

  test.each(['app-android', 'app-harmony'] as const)(
    'copy the first matching %s uasm arch for each module',
    (platform) => {
      fs.outputFileSync(
        path.join(
          inputDir,
          'uni_modules/module-a/uasm',
          platform,
          'libs/arm64-v8a/libUasmModuleA.so'
        ),
        ''
      )
      fs.outputFileSync(
        path.join(
          inputDir,
          'uni_modules/module-a/uasm',
          platform,
          'libs/armeabi-v7a/libUasmModuleA.so'
        ),
        ''
      )
      fs.outputFileSync(
        path.join(
          inputDir,
          'uni_modules/module-b/uasm',
          platform,
          'libs/x86_64/libUasmModuleB.so'
        ),
        ''
      )
      process.env.UNI_APP_X_TARGET_ARCHS = JSON.stringify([
        'x86_64',
        'arm64-v8a',
        'armeabi-v7a',
      ])
      initUasmModules(inputDir)

      expect(resolveCopyAssets(platform)).toEqual(
        expect.arrayContaining([
          `uni_modules/module-a/uasm/${platform}/libs/arm64-v8a/**/*`,
          `uni_modules/module-b/uasm/${platform}/libs/x86_64/**/*`,
        ])
      )
      expect(resolveCopyAssets(platform)).not.toContain(
        `uni_modules/module-a/uasm/${platform}/libs/armeabi-v7a/**/*`
      )
    }
  )

  test.each(['app-android', 'app-harmony'] as const)(
    'does not copy %s uasm resources without target archs',
    (platform) => {
      expect(resolveCopyAssets(platform)).not.toEqual(
        expect.arrayContaining([
          expect.stringContaining(`uni_modules/*/uasm/${platform}`),
        ])
      )
    }
  )

  test.each([false, true])(
    'checks Android UASM libraries before copy (isProd=%s)',
    (isProd) => {
      const root = path.join(inputDir, '中文 项目[测试](lite)')
      process.env.UNI_INPUT_DIR = root
      process.env.NODE_ENV = 'production'
      process.env.UNI_NODE_ENV = isProd ? 'production' : 'development'
      process.env.UNI_APP_X_TARGET_ARCHS = JSON.stringify(['arm64-v8a'])
      const libs = path.join(root, 'uni_modules/module-a/uasm/app-android/libs')
      const arm64 = [
        'arm64-v8a/libUasmModuleA.so',
        'arm64-v8a/dependency.so',
        'arm64-v8a/.hidden.so',
        'arm64-v8a/.libs/dependency.so',
      ]
      const files = [...arm64, 'x86_64/libUasmModuleA.so']
      for (const file of [...files, 'arm64-v8a/readme.txt']) {
        fs.outputFileSync(path.join(libs, file), '')
      }
      initUasmModules(root)
      const check = jest.spyOn(androidUasm, 'checkAndroidUasmCopy')
      resolveCopyOptions('app-harmony')
      expect(check).not.toHaveBeenCalled()
      resolveCopyOptions('app-android')
      const expected = isProd ? files : arm64
      expect(check).toHaveBeenCalledTimes(expected.length)
      for (const file of expected) {
        expect(check).toHaveBeenCalledWith(
          'module-a',
          path.join(libs, file),
          isProd
        )
      }
      check.mockImplementationOnce(() => {
        throw new Error('copy denied')
      })
      expect(() => resolveCopyOptions('app-android')).toThrow('copy denied')
    }
  )

  test('Android UASM 版本过旧时显示项目相对路径', () => {
    const root = path.join(inputDir, '中文 项目[测试](lite)')
    process.env.UNI_INPUT_DIR = root
    const file = 'uni_modules/module-a/uasm/app-android/libs/arm64-v8a/libA.so'
    const soFilePath = path.join(root, file)
    // 最小的 64 位 ELF，动态段只有 DT_NULL，不依赖 libuniappx.so。
    const elf = Buffer.alloc(64 + 56 + 16)
    elf.write('\x7fELF\x02\x01')
    elf.writeUInt32LE(64, 32) // e_phoff
    elf.writeUInt16LE(56, 54) // e_phentsize
    elf.writeUInt16LE(1, 56) // e_phnum
    elf.writeUInt32LE(2, 64) // PT_DYNAMIC
    elf.writeUInt32LE(120, 72) // p_offset
    elf.writeUInt32LE(16, 96) // p_filesz
    fs.outputFileSync(soFilePath, elf)

    const log = jest.spyOn(console, 'error').mockImplementation(() => {})
    androidUasm.checkAndroidUasmCopy('module-a', soFilePath, false)
    expect(log).toHaveBeenCalledWith(expect.stringContaining(`（${file}）`))
    expect(() =>
      androidUasm.checkAndroidUasmCopy('module-a', soFilePath, true)
    ).toThrow(`（${file}）`)
  })

  test.each(['uni_modules', 'ext-api'] as const)(
    'skips Android UASM checks for %s',
    (target) => {
      process.env.UNI_NODE_ENV = 'production'
      process.env.UNI_COMPILE_TARGET = target
      const scan = jest.spyOn(glob, 'sync').mockReturnValue([])
      resolveCopyOptions('app-android')
      expect(scan).not.toHaveBeenCalled()
    }
  )

  test('does not copy app-ios uasm frameworks', () => {
    process.env.UNI_APP_X_TARGET_ARCHS = JSON.stringify(['arm64'])

    expect(resolveCopyAssets('app-ios')).not.toEqual(
      expect.arrayContaining([
        expect.stringContaining('uni_modules/*/uasm/app-ios'),
      ])
    )
  })

  test('uses UNI_NODE_ENV before Vite restores NODE_ENV', () => {
    process.env.NODE_ENV = 'production'
    process.env.UNI_NODE_ENV = 'development'
    process.env.UNI_APP_X_TARGET_ARCHS = JSON.stringify(['arm64'])

    expect(resolveCopyAssets('app-ios')).not.toEqual(
      expect.arrayContaining([
        expect.stringContaining('uni_modules/*/uasm/app-ios'),
      ])
    )
  })

  test.each([
    ['app-android', 'libs'],
    ['app-harmony', 'libs'],
    ['app-ios', 'frameworks'],
  ] as const)(
    'copy all %s uasm resources for production',
    (platform, resourceDir) => {
      process.env.NODE_ENV = 'production'
      process.env.UNI_NODE_ENV = 'production'
      process.env.UNI_APP_X_TARGET_ARCHS = JSON.stringify(['arm64-v8a'])

      expect(resolveCopyAssets(platform)).toContain(
        `uni_modules/*/uasm/${platform}/${resourceDir}/**/*`
      )
    }
  )

  test.each(['C:\\项目 [测试](lite)', '\\\\server\\share\\项目 [测试](lite)'])(
    'keeps compile-only asset globs relative with Windows root %s',
    (root) => {
      process.env.HX_IS_LITE_MODE = 'true'
      process.env.UNI_INPUT_DIR = root
      process.env.UNI_OUTPUT_DIR = path.win32.join(root, 'output')
      const scan = jest.spyOn(glob, 'sync').mockReturnValue([])

      for (const platform of [
        'app-android',
        'app-harmony',
        'app-ios',
      ] as const) {
        const resourceDir = platform === 'app-ios' ? 'frameworks' : 'libs'
        expect(resolveCopyAssets(platform)).toEqual([
          'hybrid/html/**/*',
          'uni_modules/*/hybrid/html/**/*',
          `uni_modules/*/uasm/${platform}/${resourceDir}/**/*`,
        ])
      }
      expect(scan).toHaveBeenCalledTimes(1)
      expect(scan).toHaveBeenCalledWith(
        ['uni_modules/*/uasm/app-android/libs/**/*.so'],
        { cwd: root, dot: true }
      )
    }
  )

  test.each([
    [false, true],
    [true, false],
  ] as const)(
    'keeps vite:esbuild with Android VDOM=%s',
    (isAndroidVdom, expected) => {
      const esbuildPlugin = { name: 'vite:esbuild' }
      const config = {
        plugins: [esbuildPlugin, { name: 'vite:asset' }],
        build: {},
      } as unknown as ResolvedConfig

      configResolved(config, isAndroidVdom)

      expect(config.plugins.includes(esbuildPlugin)).toBe(expected)
    }
  )
})
