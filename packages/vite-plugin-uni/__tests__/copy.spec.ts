import fs from 'fs-extra'
import os from 'os'
import path from 'path'
import { pathToGlob } from '@dcloudio/uni-cli-shared'
import { FileWatcher } from '../../uni-cli-shared/src/watcher'
import { isSameOrSubPath, uniCopyPlugin } from '../src/plugins/copy'

describe('copy path', () => {
  test('compare normalized Windows drive paths with directory boundaries', () => {
    const inputDir = 'C:/Users/Foo/Project(1)'
    const inputDirGlob = pathToGlob(inputDir, '', { windows: true })

    expect(isSameOrSubPath('C:/Users/Foo/Project(1)', inputDir)).toBe(true)
    expect(
      isSameOrSubPath('C:/Users/Foo/Project(1)/static/logo.png', inputDir)
    ).toBe(true)
    expect(
      isSameOrSubPath('C:/Users/Foo/Project[(]1[)]/static/**/*', inputDirGlob)
    ).toBe(true)
    expect(isSameOrSubPath(inputDir, 'C:/Users/Foo')).toBe(true)
    expect(isSameOrSubPath('C:/Users/Foo/Project-other', inputDir)).toBe(false)
    expect(isSameOrSubPath('c:/users/foo/project(1)', inputDir)).toBe(false)
  })

  test('keep POSIX path comparison case-sensitive', () => {
    expect(isSameOrSubPath('/Users/Foo/project', '/Users/Foo')).toBe(true)
    expect(isSameOrSubPath('/users/foo/project', '/Users/Foo')).toBe(false)
  })
})

describe('copy', () => {
  const originalEnv = {
    NODE_ENV: process.env.NODE_ENV,
    UNI_INPUT_DIR: process.env.UNI_INPUT_DIR,
    UNI_PLATFORM: process.env.UNI_PLATFORM,
    UNI_UTS_PLATFORM: process.env.UNI_UTS_PLATFORM,
    UNI_APP_X: process.env.UNI_APP_X,
    UNI_APP_X_DOM2: process.env.UNI_APP_X_DOM2,
    UNI_APP_X_DOM2_CPP_DIR: process.env.UNI_APP_X_DOM2_CPP_DIR,
  }
  let tempDir: string
  let watchSpy: jest.SpyInstance

  beforeEach(() => {
    watchSpy = jest.spyOn(FileWatcher.prototype, 'watch')
  })

  afterEach(async () => {
    try {
      await Promise.all(
        watchSpy.mock.results.map(({ value: watcher }) => watcher.close())
      )
      if (tempDir) {
        fs.removeSync(tempDir)
      }
    } finally {
      jest.restoreAllMocks()
      Object.entries(originalEnv).forEach(([key, value]) => {
        if (value === undefined) {
          delete process.env[key]
        } else {
          process.env[key] = value
        }
      })
    }
  })

  test('filter platform directories only inside the project, including paths with glob symbols', async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-copy-'))
    const inputDir = path.join(
      tempDir,
      'static/app-ios',
      '【已支】(插件)-sample'
    )
    const outputDir = path.join(tempDir, 'output')
    const staticFile = path.join(inputDir, 'static', 'logo.png')
    fs.outputFileSync(staticFile, 'logo')
    const root = 'pages/中文 [shop](1)'
    const subFiles = [
      'static/logo.png',
      'static/app-android/icon.png',
      'uni_modules/demo/static/icon.png',
    ]
    const ignored = 'static/app-ios/icon.png'
    fs.outputFileSync(path.join(inputDir, root, ignored), 'ios')
    for (const file of subFiles) {
      fs.outputFileSync(path.join(inputDir, root, file), file)
    }
    fs.outputJsonSync(path.join(inputDir, 'pages.json'), {
      pages: [],
      subPackages: [{ root, pages: [{ path: 'index' }] }],
    })

    process.env.NODE_ENV = 'production'
    process.env.UNI_INPUT_DIR = inputDir
    process.env.UNI_PLATFORM = 'app'
    process.env.UNI_UTS_PLATFORM = 'app-android'
    process.env.UNI_APP_X = 'true'
    delete process.env.UNI_APP_X_DOM2
    delete process.env.UNI_APP_X_DOM2_CPP_DIR

    const plugin = uniCopyPlugin({
      outputDir,
      copyOptions: { assets: [], targets: [] },
    })
    ;(plugin.configResolved as Function)({ build: { ssr: false } })
    await (plugin.writeBundle as Function)()

    expect(watchSpy).toHaveBeenCalledTimes(1)
    expect(
      fs.readFileSync(path.join(outputDir, 'static', 'logo.png'), 'utf8')
    ).toBe('logo')
    for (const file of subFiles) {
      expect(fs.readFileSync(path.join(outputDir, root, file), 'utf8')).toBe(
        file
      )
    }
    expect(fs.existsSync(path.join(outputDir, root, ignored))).toBe(false)
  }, 10000)
})
