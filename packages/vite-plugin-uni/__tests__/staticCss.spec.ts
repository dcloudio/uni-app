import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { initialize, load } from '../src/cli/viteCssPatch'
import { uniStaticPlugin } from '../src/configResolved/plugins/static'
import type { UniPluginFilterOptions } from '../src/configResolved/plugins'
import { customResolver } from '../src/config/resolve'

// 模拟工程不依赖真实的 pages.json，也不复用其他用例的分包缓存。
jest.mock('@dcloudio/uni-cli-shared', () => ({
  ...jest.requireActual('@dcloudio/uni-cli-shared'),
  parseSubpackagesRootOnce: () => ['pages/sub'],
}))

describe('Web static CSS', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-css-中文 [] () '))
  afterAll(() => fs.rmSync(root, { recursive: true, force: true }))

  test.each(['build', 'async', 'preloaded'])(
    'runs the Vite CLI integration in a fresh process (%s)',
    (mode) => {
      execFileSync(
        process.execPath,
        [
          path.join(__dirname, 'fixtures/static-css.mjs'),
          path.join(root, mode),
          mode,
        ],
        { stdio: 'pipe' }
      )
    },
    20000
  )

  test('leaves an unrecognized Vite chunk intact', async () => {
    const result = {
      format: 'module' as const,
      source: 'function cssPlugin(config) {}',
    }
    initialize('file:///vite.js')
    expect(await load('file:///vite.js', {} as any, () => result)).toBe(result)
  })

  const file = path.join(root, 'static/a.png')
  beforeAll(() => {
    fs.mkdirSync(path.dirname(file))
    fs.writeFileSync(file, 'tiny')
  })
  afterEach(() => jest.restoreAllMocks())

  function setup(
    dir = root,
    platform = 'h5',
    command = 'build',
    watch = false
  ) {
    const alias = { customResolver }
    const config = {
      command,
      resolve: { alias: [alias] },
      build: { watch },
    } as unknown as Parameters<typeof uniStaticPlugin>[1]
    uniStaticPlugin(
      { inputDir: dir, platform } as UniPluginFilterOptions,
      config
    )
    return { alias, resolve: config.__uniResolveCssPublicUrl }
  }

  test('only registers the CSS hook in Web builds', () => {
    expect(setup(root, 'mp-weixin').resolve).toBeUndefined()
    expect(setup(root, 'h5', 'serve').resolve).toBeUndefined()
    expect(setup(root, 'web').resolve).toBeDefined()
  })

  test.each(['C:\\中文 [项目](1)', '\\\\server\\share\\中文 [项目](1)'])(
    'preserves resolved file paths and URL suffixes under %s',
    (dir) => {
      const resolve = setup(dir).resolve!
      const stat = fs.statSync(file)
      jest.spyOn(fs, 'statSync').mockReturnValue(stat)
      expect(
        resolve(
          dir + '\\static\\a b.png?v=1 2#x',
          '../static/a%20b.png?v=1%202#x'
        )
      ).toBe('/static/a b.png?v=1%202#x')
      expect(resolve(dir + '/uni_modules/demo/static/font.woff2', 'font')).toBe(
        '/uni_modules/demo/static/font.woff2'
      )
      expect(resolve(dir + '/pages/sub/static/a.svg#icon', 'logo')).toBe(
        '/pages/sub/static/a.svg#icon'
      )
      expect(resolve(dir + '/pages/other/static/a.png', 'img')).toBeUndefined()
      expect(resolve(dir + '/static/app-ios/a.png', 'img')).toBeUndefined()
    }
  )

  test('leaves the built-in alias resolver and its result untouched', () => {
    const { alias, resolve } = setup()
    expect(alias.customResolver).toBe(customResolver)
    expect(resolve!(file, '@/static/a.png?v=2')).toBe('/static/a.png')
    expect(resolve!(file + '?v=3', 'logo?v=1%202')).toBe('/static/a.png?v=3')
  })

  test('checks a copied file once per build and rechecks in watch mode', () => {
    const resolve = setup().resolve!
    const watch = setup(root, 'h5', 'build', true).resolve!
    const stat = jest.spyOn(fs, 'statSync')
    for (let i = 0; i < 500; i++) resolve(file + '?v=' + i, 'logo')
    expect(stat).toHaveBeenCalledTimes(1)
    const other = path.join(root, 'static/watch.png')
    expect(watch(other, 'logo')).toBeUndefined()
    fs.writeFileSync(other, 'tiny')
    expect(watch(other, 'logo')).toBe('/static/watch.png')
  })
})
