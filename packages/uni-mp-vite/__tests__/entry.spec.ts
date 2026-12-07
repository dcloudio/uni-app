import fs from 'fs'
import os from 'os'
import path from 'path'
import {
  addMiniProgramComponentPackageRoot,
  clearMiniProgramTemplateFilter,
  findChangedJsonFiles,
  normalizePath,
  resetMiniProgramJsonFiles,
} from '@dcloudio/uni-cli-shared'
import {
  getSubPackageRootByFilename,
  parseVirtualComponentPath,
  parseVirtualComponentPathInfo,
  parseVirtualPagePath,
  parseVirtualPagePathInfo,
  uniEntryPlugin,
  virtualComponentPath,
  virtualPagePath,
} from '../src/plugins/entry'
import * as renderjs from '../src/plugins/renderjs'
import {
  emitFile,
  getFilterFiles,
  getTemplateFiles,
} from '../src/plugin/template'
import {
  UNI_MP_RUNTIME_ID,
  withIndependentRoot,
} from '../src/plugins/independentUtils'

async function withEntryProject(
  test: (inputDir: string) => void | Promise<void>
) {
  const inputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-entry-'))
  const originalInputDir = process.env.UNI_INPUT_DIR
  const originalPlatform = process.env.UNI_PLATFORM
  const originalAppX = process.env.UNI_APP_X
  try {
    process.env.UNI_INPUT_DIR = inputDir
    process.env.UNI_PLATFORM = 'mp-weixin'
    process.env.UNI_APP_X = 'true'
    fs.writeFileSync(path.join(inputDir, 'manifest.json'), '{}')
    await test(inputDir)
  } finally {
    if (originalInputDir === undefined) {
      delete (process.env as Record<string, string | undefined>).UNI_INPUT_DIR
    } else {
      process.env.UNI_INPUT_DIR = originalInputDir
    }
    if (originalPlatform === undefined) {
      delete (process.env as Record<string, string | undefined>).UNI_PLATFORM
    } else {
      process.env.UNI_PLATFORM = originalPlatform
    }
    if (originalAppX === undefined) {
      delete (process.env as Record<string, string | undefined>).UNI_APP_X
    } else {
      process.env.UNI_APP_X = originalAppX
    }
    fs.rmSync(inputDir, { recursive: true, force: true })
  }
}

describe('entry virtual paths', () => {
  test('keeps legacy page virtual path format', () => {
    const id = virtualPagePath('pages/index/index.vue')

    expect(parseVirtualPagePath(id)).toBe('pages/index/index.vue')
    expect(parseVirtualPagePathInfo(id)).toEqual({
      filepath: 'pages/index/index.vue',
    })
  })

  test('encodes page root metadata', () => {
    const id = virtualPagePath('package-a/pages/index/index.vue', 'package-a')

    expect(parseVirtualPagePath(id)).toBe('package-a/pages/index/index.vue')
    expect(parseVirtualPagePathInfo(id)).toEqual({
      filepath: 'package-a/pages/index/index.vue',
      root: 'package-a',
    })
  })

  test('keeps legacy component virtual path format', () => {
    const id = virtualComponentPath('components/foo.vue')

    expect(parseVirtualComponentPath(id)).toBe('components/foo.vue')
    expect(parseVirtualComponentPathInfo(id)).toEqual({
      filepath: 'components/foo.vue',
    })
  })

  test('encodes component root metadata', () => {
    const id = virtualComponentPath('package-a/components/foo.vue', 'package-a')

    expect(parseVirtualComponentPath(id)).toBe('package-a/components/foo.vue')
    expect(parseVirtualComponentPathInfo(id)).toEqual({
      filepath: 'package-a/components/foo.vue',
      root: 'package-a',
    })
  })

  test('excludes independent roots from normal subpackage roots', async () => {
    await withEntryProject((inputDir) => {
      fs.writeFileSync(
        path.join(inputDir, 'pages.json'),
        JSON.stringify({
          pages: [{ path: 'pages/index/index' }],
          subPackages: [
            {
              root: 'package-a',
              independent: true,
              pages: [{ path: 'pages/index/index' }],
            },
            {
              root: 'package-b',
              pages: [{ path: 'pages/index/index' }],
            },
          ],
        })
      )
      fs.writeFileSync(
        path.join(inputDir, 'manifest.json'),
        JSON.stringify({
          'mp-weixin': { optimization: { subPackages: true } },
        })
      )
      const plugin = uniEntryPlugin({
        global: 'wx',
        template: { extname: '.wxml' },
        style: { extname: '.wxss' },
      } as any)

      ;(plugin.buildStart as Function).call({ addWatchFile: jest.fn() })

      expect(
        getSubPackageRootByFilename(
          path.join(inputDir, 'package-a/pages/index/index.vue'),
          inputDir
        )
      ).toBeUndefined()
      expect(
        getSubPackageRootByFilename(
          path.join(inputDir, 'package-b/pages/index/index.vue'),
          inputDir
        )
      ).toBe('package-b')
    })
  })

  test('does not detect optimized subpackage roots for normal uni-app', async () => {
    await withEntryProject((inputDir) => {
      process.env.UNI_APP_X = 'false'
      fs.writeFileSync(
        path.join(inputDir, 'pages.json'),
        JSON.stringify({
          pages: [{ path: 'pages/index/index' }],
          subPackages: [
            {
              root: 'package-a',
              pages: [{ path: 'pages/index/index' }],
            },
          ],
        })
      )
      fs.writeFileSync(
        path.join(inputDir, 'manifest.json'),
        JSON.stringify({
          'mp-weixin': { optimization: { subPackages: true } },
        })
      )
      const plugin = uniEntryPlugin({
        global: 'wx',
        template: { extname: '.wxml' },
        style: { extname: '.wxss' },
      } as any)

      ;(plugin.buildStart as Function).call({ addWatchFile: jest.fn() })

      expect(
        getSubPackageRootByFilename(
          path.join(inputDir, 'package-a/pages/index/index.vue'),
          inputDir
        )
      ).toBeUndefined()
    })
  })

  test('loads independent page with root runtime createPage', async () => {
    await withEntryProject((inputDir) => {
      const page = 'package-a/pages/index/index.vue'
      const filepath = path.join(inputDir, page)
      fs.mkdirSync(path.dirname(filepath), { recursive: true })
      fs.writeFileSync(filepath, '<template><view /></template>')
      const plugin = uniEntryPlugin({
        global: 'wx',
        template: { extname: '.wxml' },
        style: { extname: '.wxss' },
      } as any)

      const result = (plugin.load as Function).call(
        { addWatchFile: jest.fn() },
        virtualPagePath(page, 'package-a')
      )
      const runtimeId = withIndependentRoot(UNI_MP_RUNTIME_ID, 'package-a')
      const pageId = withIndependentRoot(
        normalizePath(path.join(inputDir, page)),
        'package-a'
      )
      const expectedCode = [
        `import { createPage as __uniCreatePage } from ${JSON.stringify(
          runtimeId
        )}`,
        `import MiniProgramPage from '${pageId}'`,
        '__uniCreatePage(MiniProgramPage)',
      ].join('\n')

      expect(result.code).toBe(expectedCode)
    })
  })

  test('loads independent component with root runtime createComponent', async () => {
    await withEntryProject((inputDir) => {
      const component = 'package-a/components/foo.vue'
      const filepath = path.join(inputDir, component)
      fs.mkdirSync(path.dirname(filepath), { recursive: true })
      fs.writeFileSync(filepath, '<template><view /></template>')
      const plugin = uniEntryPlugin({
        global: 'wx',
        template: { extname: '.wxml' },
        style: { extname: '.wxss' },
      } as any)

      const result = (plugin.load as Function).call(
        { addWatchFile: jest.fn() },
        virtualComponentPath(component, 'package-a')
      )
      const runtimeId = withIndependentRoot(UNI_MP_RUNTIME_ID, 'package-a')
      const componentId = withIndependentRoot(
        normalizePath(path.join(inputDir, component)),
        'package-a'
      )
      const expectedCode = [
        `import { createComponent as __uniCreateComponent } from ${JSON.stringify(
          runtimeId
        )}`,
        `import Component from '${componentId}'`,
        '__uniCreateComponent(Component)',
      ].join('\n')

      expect(result.code).toBe(expectedCode)
    })
  })

  test('keeps independent uni_modules component under root', async () => {
    await withEntryProject((inputDir) => {
      const component = 'package-a/uni_modules/foo/components/foo/foo.vue'
      const filepath = path.join(inputDir, component)
      fs.mkdirSync(path.dirname(filepath), { recursive: true })
      fs.writeFileSync(filepath, '<template><view /></template>')
      resetMiniProgramJsonFiles()
      const plugin = uniEntryPlugin({
        global: 'wx',
        template: { extname: '.wxml' },
        style: { extname: '.wxss' },
      } as any)

      const result = (plugin.load as Function).call(
        { addWatchFile: jest.fn() },
        virtualComponentPath(component, 'package-a', 'package-a')
      )
      const componentId = withIndependentRoot(
        normalizePath(filepath),
        'package-a'
      )
      const changedJsonFiles = findChangedJsonFiles()

      expect(result.code).toContain(`import Component from '${componentId}'`)
      expect(
        changedJsonFiles.has('package-a/uni_modules/foo/components/foo/foo')
      ).toBe(true)
      expect(changedJsonFiles.has('uni_modules/foo/components/foo/foo')).toBe(
        false
      )
    })
  })

  test('loads package scoped uni_modules component without changing source id', async () => {
    await withEntryProject((inputDir) => {
      const component = 'uni_modules/foo/components/foo/foo.vue'
      const filepath = path.join(inputDir, component)
      fs.mkdirSync(path.dirname(filepath), { recursive: true })
      fs.writeFileSync(filepath, '<template><view /></template>')
      const plugin = uniEntryPlugin({
        global: 'wx',
        template: { extname: '.wxml' },
        style: { extname: '.wxss' },
      } as any)

      const result = (plugin.load as Function).call(
        { addWatchFile: jest.fn() },
        virtualComponentPath(component, undefined, 'pages-a')
      )

      expect(result.code).toContain(
        `import Component from '${normalizePath(filepath)}'`
      )
    })
  })

  test.each([
    [
      '组件 [demo] (test)/demo.generated.uvue',
      '组件 [demo] (test)/demo.generated',
    ],
    ['pages/example/page.generated.uvue', 'pages/example/page.generated'],
  ])('preserves dots in template filename %s', async (source, output) => {
    await withEntryProject((inputDir) => {
      const filename = normalizePath(path.join(inputDir, source))
      emitFile({ type: 'asset', fileName: filename, source: '<view />' })

      expect(getTemplateFiles({} as any)).toEqual({ [output]: '<view />' })
    })
  })

  test('promotes a dotted uni_modules template without recompiling the component', async () => {
    await withEntryProject((inputDir) => {
      const component = normalizePath(
        path.join(inputDir, 'uni_modules/foo/components/foo.generated.uvue')
      )
      const cache = new Map<string, string>()
      resetMiniProgramJsonFiles()
      emitFile({ type: 'asset', fileName: component, source: '<view />' })
      addMiniProgramComponentPackageRoot(component, 'pages-a')

      expect(getTemplateFiles({} as any, cache)).toEqual({
        'pages-a/uni_modules/foo/components/foo.generated': '<view />',
      })
      addMiniProgramComponentPackageRoot(component)
      expect(getTemplateFiles({} as any, cache)).toEqual({
        'uni_modules/foo/components/foo.generated': '<view />',
      })
      expect(getTemplateFiles({} as any, cache)).toEqual({})
    })
  })

  test('emits package scoped template for each package root that uses the component', async () => {
    await withEntryProject((inputDir) => {
      const component = normalizePath(
        path.join(inputDir, 'uni_modules/foo/components/foo/foo.vue')
      )
      resetMiniProgramJsonFiles()
      addMiniProgramComponentPackageRoot(component, 'pages-a')

      emitFile({
        type: 'asset',
        fileName: component,
        source: '<view />',
      } as any)

      expect(getTemplateFiles({} as any)).toMatchObject({
        'pages-a/uni_modules/foo/components/foo/foo': '<view />',
      })

      addMiniProgramComponentPackageRoot(component, 'pages-b')
      emitFile({
        type: 'asset',
        fileName: component,
        source: '<view />',
      } as any)

      expect(getTemplateFiles({} as any)).toEqual({
        'uni_modules/foo/components/foo/foo': '<view />',
      })
    })
  })

  test('remaps uni_modules template with final package root', async () => {
    await withEntryProject((inputDir) => {
      const component = normalizePath(
        path.join(inputDir, 'uni_modules/foo/components/foo/foo.vue')
      )
      resetMiniProgramJsonFiles()

      emitFile({
        type: 'asset',
        fileName: component,
        source: '<view />',
      } as any)
      addMiniProgramComponentPackageRoot(component, 'pages-a')

      expect(getTemplateFiles({} as any)).toEqual({
        'pages-a/uni_modules/foo/components/foo/foo': '<view />',
      })
    })
  })

  test('keeps dotted uni_modules template in main when main and subpackage use it', async () => {
    await withEntryProject((inputDir) => {
      const component = normalizePath(
        path.join(inputDir, 'uni_modules/foo/components/foo.generated.uvue')
      )
      resetMiniProgramJsonFiles()
      addMiniProgramComponentPackageRoot(component, 'pages-a')
      addMiniProgramComponentPackageRoot(
        'uni_modules/foo/components/foo.generated',
        undefined,
        false
      )
      emitFile({ type: 'asset', fileName: component, source: '<view />' })

      expect(getTemplateFiles({} as any)).toEqual({
        'uni_modules/foo/components/foo.generated': '<view />',
      })
    })
  })

  test('keeps uni_modules template in main when main package also uses it', async () => {
    await withEntryProject((inputDir) => {
      const component = normalizePath(
        path.join(inputDir, 'uni_modules/foo/components/foo/foo.vue')
      )
      resetMiniProgramJsonFiles()
      addMiniProgramComponentPackageRoot(component)
      addMiniProgramComponentPackageRoot(component, 'pages-a')

      emitFile({
        type: 'asset',
        fileName: component,
        source: '<view />',
      } as any)

      expect(getTemplateFiles({} as any)).toEqual({
        'uni_modules/foo/components/foo/foo': '<view />',
      })
    })
  })

  test.each(['wxs', 'sjs'])(
    'emits external %s under the final component root',
    async (lang) => {
      await withEntryProject(() => {
        const dir = 'uni_modules/probe/components/探针 [1] (box)'
        const owner = dir + '/box'
        const file = dir + '/scripts/probe'
        process.env.UNI_PLATFORM = lang === 'sjs' ? 'mp-alipay' : 'mp-weixin'
        const filter = {
          id: file + '.' + lang,
          type: lang,
          name: 'probe',
          code: '/* import from require */',
        }
        const spy = jest
          .spyOn(renderjs, 'getFiltersCache')
          .mockReturnValue([filter])
        const info = () => ({ importers: [owner + '.uvue'] } as any)
        try {
          resetMiniProgramJsonFiles()
          addMiniProgramComponentPackageRoot(owner, 'pkg', false)
          expect(Object.keys(getFilterFiles({} as any, info))).toEqual([
            'pkg/' + file,
          ])
          addMiniProgramComponentPackageRoot(owner, undefined, false)
          expect(Object.keys(getFilterFiles({} as any, info))).toEqual([file])
        } finally {
          spy.mockRestore()
          clearMiniProgramTemplateFilter(owner)
        }
      })
    }
  )

  test('keeps independent uni_modules template under root', async () => {
    await withEntryProject((inputDir) => {
      const component = normalizePath(
        path.join(inputDir, 'package-a/uni_modules/foo/components/foo/foo.vue')
      )
      resetMiniProgramJsonFiles()
      addMiniProgramComponentPackageRoot(component, 'package-a')

      emitFile({
        type: 'asset',
        fileName: component,
        source: '<view />',
      } as any)

      expect(getTemplateFiles({} as any)).toEqual({
        'package-a/uni_modules/foo/components/foo/foo': '<view />',
      })
    })
  })
})
