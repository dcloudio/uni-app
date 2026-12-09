import fs from 'fs-extra'
import os from 'os'
import path from 'path'
import { execFileSync } from 'child_process'
import { renderSync } from 'sass'
import type { ResolvedConfig } from 'vite'
import { SourceMapConsumer } from 'source-map-js'
import { createCss, createCssHooks } from '../src/config/css'
import {
  preCss,
  shouldUseHighResolutionSourceMap,
} from '@dcloudio/uni-cli-shared'

jest.mock('@dcloudio/uni-cli-shared', () => ({
  normalizePath: (id: string) => id.replace(/\\/g, '/'),
  preCss: jest.fn((content: string) =>
    content.replace(/\/\* #endif \*\//g, '')
  ),
  shouldUseHighResolutionSourceMap: jest.fn(() => true),
}))

describe('uni.scss', () => {
  let inputDir: string
  beforeEach(() => {
    inputDir = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'uni-scss-中文 [] () '))
    )
  })
  afterEach(() => {
    jest.restoreAllMocks()
    fs.removeSync(inputDir)
    jest.clearAllMocks()
  })

  function setup(userAdditionalData: any = '') {
    const config = { css: createCss() } as ResolvedConfig
    config.css.preprocessorOptions!.scss.additionalData = userAdditionalData
    const hooks = createCssHooks(inputDir)
    hooks.configResolved(config)
    return {
      config,
      hooks,
      inject: config.css.preprocessorOptions!.scss.additionalData,
    }
  }

  test('reuses cached content without repeated file reads or stat calls', () => {
    const file = path.join(inputDir, 'uni.scss')
    fs.writeFileSync(file, '$color: red; /* #endif */')
    const read = jest.spyOn(fs, 'readFileSync')
    const exists = jest.spyOn(fs, 'existsSync')
    const stat = jest.spyOn(fs, 'statSync')
    const { inject, hooks } = setup()
    expect(inject('.first {}', 'first.scss')).toBe('$color: red; \n.first {}')
    hooks.watchChange.call({} as any, path.join(inputDir, 'other.scss'))
    expect(inject('.second {}', 'second.scss')).toBe(
      '$color: red; \n.second {}'
    )
    expect(
      read.mock.calls.filter(([filename]) => filename === file)
    ).toHaveLength(1)
    expect(
      exists.mock.calls.filter(([filename]) => filename === file)
    ).toHaveLength(1)
    expect(
      stat.mock.calls.filter(([filename]) => filename === file)
    ).toHaveLength(0)
    expect(preCss).toHaveBeenCalledTimes(1)
  })

  test('invalidates on creation, same-size edits, deletion and recreation', () => {
    const file = path.join(inputDir, 'uni.scss')
    const { inject, hooks } = setup()
    expect(inject('body {}', 'test.scss')).toBe('body {}')
    for (const color of ['red', 'tan', null, 'blue']) {
      if (color) fs.writeFileSync(file, `$color: ${color};`)
      else fs.removeSync(file)
      hooks.watchChange.call({} as any, file)
      expect(inject('body {}', 'test.scss')).toBe(
        color ? `$color: ${color};\nbody {}` : 'body {}'
      )
    }
  })

  test('preserves strings, conditional preprocessing and source positions', () => {
    fs.writeFileSync(
      path.join(inputDir, 'uni.scss'),
      '$color: red; /* #endif */'
    )
    const { config, inject } = setup('$other: blue;\n')
    config.css.devSourcemap = true
    const result = inject('body {}', 'test.scss')
    expect(result.content).toBe('$color: red; \n$other: blue;\nbody {}')
    expect(
      new SourceMapConsumer(result.map).originalPositionFor({
        line: 3,
        column: 0,
      })
    ).toMatchObject({ source: 'test.scss', line: 1, column: 0 })
    expect(shouldUseHighResolutionSourceMap).toHaveBeenCalled()
  })

  test('keeps cache and source map settings isolated between configurations', () => {
    const file = path.join(inputDir, 'uni.scss')
    fs.writeFileSync(file, '$color: red;')
    const first = setup()
    const second = setup()
    expect(first.inject('body {}', 'test.scss')).toContain('$color: red;')
    expect(second.inject('body {}', 'test.scss')).toContain('$color: red;')
    fs.writeFileSync(file, '$color: blue;')
    first.hooks.watchChange.call({} as any, file)
    first.config.css.devSourcemap = true
    expect(first.inject('body {}', 'test.scss')).toMatchObject({
      content: '$color: blue;\nbody {}',
      map: expect.anything(),
    })
    expect(second.inject('body {}', 'test.scss')).toBe('$color: red;\nbody {}')
    first.config.css.devSourcemap = false
    expect(first.inject('body {}', 'test.scss')).toBe('$color: blue;\nbody {}')
  })

  test('resets cache when the same hooks are reused for a new configuration', () => {
    const file = path.join(inputDir, 'uni.scss')
    fs.writeFileSync(file, '$color: red;')
    const { hooks, inject } = setup()
    expect(inject('', 'test.scss')).toBe('$color: red;\n')
    fs.writeFileSync(file, '$color: blue;')
    const config = { css: createCss() } as ResolvedConfig
    hooks.configResolved(config)
    expect(
      config.css.preprocessorOptions!.scss.additionalData('', 'test.scss')
    ).toBe('$color: blue;\n')
  })

  test('supports async user callbacks and forwards their result', async () => {
    fs.writeFileSync(path.join(inputDir, 'uni.scss'), '$color: red;')
    const result = { content: 'custom', map: { mappings: '' } }
    const callback = jest.fn(async () => result)
    expect(await setup(callback).inject('body {}', 'test.scss')).toBe(result)
    expect(callback).toHaveBeenCalledWith('$color: red;\nbody {}', 'test.scss')
  })

  test('recovers from a missing variable after invalidation', () => {
    const file = path.join(inputDir, 'uni.scss')
    fs.writeFileSync(file, '$old: red;')
    const { inject, hooks } = setup()
    const compile = () =>
      renderSync({ data: inject('.test { color: $new-color; }', 'test.scss') })
    expect(compile).toThrow('Undefined variable')
    fs.appendFileSync(file, '\n$new-color: blue;')
    hooks.watchChange.call({} as any, file)
    expect(compile().css.toString()).toContain('color: blue')
  })

  test.each([
    ['posix', '/项目 [] ()'],
    ['win32', 'C:\\项目 [] ()'],
    ['win32', '\\\\server\\share\\项目 [] ()'],
  ] as const)(
    'registers and invalidates dependencies for %s %s',
    (platform, root) => {
      const paths = path[platform]
      const file = paths.resolve(root, 'uni.scss')
      const resolve = jest.spyOn(path, 'resolve').mockReturnValueOnce(file)
      const hooks = createCssHooks(root)
      resolve.mockRestore()
      const exists = jest.spyOn(fs, 'existsSync').mockReturnValue(false)
      const config = { css: createCss() } as ResolvedConfig
      hooks.configResolved(config)
      const inject = config.css.preprocessorOptions!.scss.additionalData
      const addWatchFile = jest.fn()
      for (const id of [
        'test.scss',
        'test.uvue?vue&type=style&lang.scss',
        'test.css',
        'test.scss?raw',
        'test.scss?url',
        'test.scss?commonjs-proxy',
      ]) {
        hooks.transform.handler.call(
          { addWatchFile } as any,
          '',
          paths.join(root, id)
        )
      }
      expect(addWatchFile.mock.calls).toEqual([[file], [file]])
      inject('', 'test.scss')
      hooks.watchChange.call({} as any, file.replace(/\\/g, '/'))
      inject('', 'test.scss')
      expect(exists).toHaveBeenCalledTimes(2)
    }
  )

  test.each(['dev', 'build', 'build-create', 'build-recover'])(
    'recompiles dependent styles through real Vite: %s',
    (scenario) => {
      execFileSync(
        process.execPath,
        [
          path.resolve(__dirname, 'fixtures/uni-scss-watch.mjs'),
          inputDir,
          scenario,
        ],
        { encoding: 'utf8', timeout: 20000, stdio: 'pipe' }
      )
    },
    25000
  )
})
