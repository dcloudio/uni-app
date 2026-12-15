import path from 'path'
import type { ResolvedConfig } from 'vite'
import { DEFAULT_ASSETS_RE } from '@dcloudio/uni-cli-shared'
import type { UniPluginFilterOptions } from '../src/configResolved/plugins'
import {
  createStaticAssetResolver,
  uniStaticPlugin,
} from '../src/configResolved/plugins/static'
import { createPublicFileFilter } from '../src/utils'

describe('static', () => {
  test('filter', () => {
    const filter = createPublicFileFilter('/')
    expect(filter('logo.png')).toBe(false)
    expect(filter('/static/logo.png')).toBe(true)
    expect(filter('/static/test/logo.png')).toBe(true)
    expect(filter('/uni_modules/fxy-components/logo.png')).toBe(false)
    expect(filter('/uni_modules/fxy-components/static/logo.png')).toBe(true)
    expect(filter('/uni_modules/fxy-components/static/test/logo.png')).toBe(
      true
    )
  })

  test.each(['C:\\中文 [项目](1)', '\\\\server\\share\\中文 [项目](1)'])(
    'uses project-relative paths under %s',
    (root) => {
      const resolve = createStaticAssetResolver(
        root,
        ['pages/sub'],
        ['/static/app-ios/']
      )
      expect(resolve(root + '\\static\\a b.jpg')).toBe('static/a b.jpg')
      expect(resolve(root + '/pages/sub/static/a.woff2')).toBe(
        'pages/sub/static/a.woff2'
      )
      expect(resolve(root + '/pages/other/static/a.png')).toBeUndefined()
      expect(resolve(root + '/static/app-ios/icon.png')).toBeUndefined()
      expect(resolve(root + '-other/static/a.png')).toBeUndefined()
    }
  )

  const inputDir = path.resolve(__dirname, '../../playground/assets/src')

  test('uses only the subpackages provided by the current build', () => {
    const root = 'pages/中文 [shop](1)'
    const file = path.join(inputDir, root, 'static/logo.png')
    const resolve = createStaticAssetResolver(inputDir, [root], [])
    expect(resolve(file)).toBe(root + '/static/logo.png')
    expect(createStaticAssetResolver(inputDir, [], [])(file)).toBeUndefined()
    expect(
      resolve(path.join(inputDir, 'pages/sub/static/logo.png'))
    ).toBeUndefined()
  })

  function setup(base: string, command = 'build', platform = 'h5') {
    const plugin = uniStaticPlugin(
      { inputDir, platform } as UniPluginFilterOptions,
      {
        base,
        command,
        build: {},
        assetsInclude: (file: string) =>
          DEFAULT_ASSETS_RE.test(file) || file.endsWith('.custom'),
      } as ResolvedConfig
    )
    return {
      load: plugin.load as Function,
      resolve: plugin.resolveId as Function,
    }
  }

  test('limits resolved file handling to web builds', () => {
    const file = path.join(inputDir, 'static/static_logo.png')
    expect(setup('/', 'serve').load(file)).toBeUndefined()
    expect(setup('/', 'build', 'mp-weixin').load(file)).toBeUndefined()
    expect(setup('./', 'build', 'web').load(file)).toBe(
      'export default "./static/static_logo.png"'
    )
  })

  test('only handles ordinary Vite assets copied by uni:copy', () => {
    const { load, resolve } = setup('/demo/')
    for (const name of ['a.mp3', 'a.mp4', 'a.woff2', 'a.pdf', 'a.custom']) {
      expect(load(path.join(inputDir, 'static', name))).toBe(
        `export default "/demo/static/${name}"`
      )
    }
    expect(load(resolve('/static/a%20b.png'))).toBe(
      'export default "/demo/static/a%20b.png"'
    )
    expect(load(path.join(inputDir, 'static/a b.svg') + '#icon')).toBe(
      'export default "/demo/static/a%20b.svg#icon"'
    )
    for (const file of [
      'static/module.js',
      'static/data.json',
      'static/app-ios/a.png',
      'pages/other/static/a.png',
    ]) {
      expect(load(path.join(inputDir, file))).toBeUndefined()
    }
  })

  test('matches App and MP queries on resolved static assets', () => {
    const { load } = setup('/demo/')
    const file = path.join(inputDir, 'static/a b.png')
    for (const suffix of [
      '?v=123',
      '?dark',
      '?component',
      '?v=1%202&dark#icon',
    ]) {
      expect(load(file + suffix)).toBe(
        `export default "/demo/static/a%20b.png${suffix}"`
      )
    }
    expect(load(file + '?url&v=123')).toBe(
      'export default "/demo/static/a%20b.png?v=123"'
    )
    expect(load(file + '?v=123&')).toBe(load(file + '?v=123'))
    expect(load(file + '?')).toBe(load(file))
    expect(load(path.join(inputDir, 'static/data.bin') + '?url')).toBe(
      'export default "/demo/static/data.bin"'
    )
    expect(load(file + '?raw')).toBeUndefined()
    expect(load(file + '?url&raw')).toBeUndefined()
    expect(load(path.join(inputDir, 'other/data.bin') + '?url')).toBeUndefined()
    expect(setup('/', 'serve').load(file + '?v=123')).toBeUndefined()
    expect(
      setup('/', 'build', 'mp-weixin').load(file + '?v=123')
    ).toBeUndefined()
  })

  test('keeps existing query handling for root URLs', () => {
    const { load, resolve } = setup('/demo/')
    for (const suffix of ['?url', '?raw', '?component', '?dark', '?v=2#icon']) {
      const id = '/static/a.svg' + suffix
      expect(resolve(id)).toBe(id)
      expect(load(id)).toBe(`export default "/demo${id}"`)
    }
    expect(resolve('/static/data.bin?url')).toBeUndefined()
  })
})
