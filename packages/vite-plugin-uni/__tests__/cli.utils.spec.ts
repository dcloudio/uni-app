import fs from 'fs'
import os from 'os'
import path from 'path'
import { formatStyleIsolationVersionMessage } from '../src/cli/utils'

describe('formatStyleIsolationVersionMessage', () => {
  test.each(['1', '2.1', '3'])(
    'recommends upgrading style isolation version %s',
    (version) => {
      const message = formatStyleIsolationVersionMessage(version)

      expect(message).toContain('2.0')
      expect(message).toMatch(/recommended|推荐/i)
    }
  )

  test.each([
    ['2', '2.0'],
    ['2.0', '2.0'],
  ])(
    'does not recommend upgrading style isolation version %s',
    (version, displayVersion) => {
      const message = formatStyleIsolationVersionMessage(version)

      expect(message).toContain(displayVersion)
      expect(message).not.toMatch(/recommended|推荐/i)
    }
  )
})

describe('自定义 Web 编译平台', () => {
  test.each([
    ['web', 'web', 'preview'],
    ['web', 'preview', undefined],
    ['h5', 'web', 'preview'],
    ['h5', 'preview', undefined],
  ])('基准平台 %s，-p %s，UNI_SCRIPT %s', (base, platform, script) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-项目 [Web]-'))
    const originalEnv = process.env
    const log = jest.spyOn(console, 'log').mockImplementation(() => {})
    try {
      fs.writeFileSync(
        path.join(root, 'package.json'),
        JSON.stringify({
          'uni-app': {
            scripts: {
              preview: {
                env: { UNI_PLATFORM: base },
                define: { PREVIEW: true },
              },
            },
          },
        })
      )
      fs.writeFileSync(path.join(root, 'manifest.json'), '{}')
      process.env = {
        ...originalEnv,
        UNI_PROJECT_TYPE: 'cli',
        UNI_INPUT_DIR: root,
        VITE_ROOT_DIR: root,
        UNI_OUTPUT_DIR: path.join(root, 'dist'),
        UNI_APP_X: 'true',
        UNI_SCRIPT: script,
      }
      Reflect.deleteProperty(process.env, 'UNI_UTS_PLATFORM')

      jest.isolateModules(() => {
        const { initEnv } =
          require('../src/cli/utils') as typeof import('../src/cli/utils')
        const options = { platform }
        initEnv('build', options)
        expect(options.platform).toBe('h5')
        expect(process.env.UNI_PLATFORM).toBe('h5')
        expect(process.env.UNI_UTS_PLATFORM).toBe('web')
        expect(process.env.UNI_CUSTOM_CONTEXT).toBe('{"PREVIEW":true}')
      })
    } finally {
      process.env = originalEnv
      log.mockRestore()
      fs.rmSync(root, { recursive: true, force: true })
    }
  })
})
