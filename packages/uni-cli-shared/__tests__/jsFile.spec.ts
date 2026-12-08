import fs from 'fs'
import os from 'os'
import path from 'path'
import {
  addMiniProgramAppJson,
  addMiniProgramComponentJson,
  addMiniProgramComponentPackageRoot,
  addMiniProgramPageJson,
  addMiniProgramUsingComponents,
  finalizeMiniProgramComponentPackageRoots,
  findChangedJsonFiles,
  findMiniProgramUsingComponents,
  findUsingComponents,
  findUsingComponentsJson,
  resetMiniProgramJsonFiles,
} from '../src/json/mp/jsonFile'
import xrStart from './examples/usingComponents/wxcomponents/xr-start/xr-start.json'
import xrStartIndex from './examples/usingComponents/wxcomponents/xr-start-index/index.json'

describe('miniProgram:jsonFile', () => {
  const originalAppX = process.env.UNI_APP_X
  const filename = 'pages/index/index'

  beforeAll(() => {
    process.env.UNI_APP_X = 'true'
  })

  afterAll(() => {
    if (originalAppX === undefined) {
      delete (process.env as Record<string, string | undefined>).UNI_APP_X
    } else {
      process.env.UNI_APP_X = originalAppX
    }
  })

  test(`usingComponents`, () => {
    const usingComponents = {
      subscribe: 'plugin://subscribeMsg/subscribe',
      demo: '/components/demo/demo',
    }
    addMiniProgramPageJson(filename, {
      usingComponents,
    })
    expect(JSON.parse(findChangedJsonFiles().get(filename)!)).toEqual({
      usingComponents: {
        subscribe: 'plugin://subscribeMsg/subscribe',
        demo: '../../components/demo/demo',
      },
    })
  })

  test('moves uni_modules component into one normal subpackage and shares it from main when reused', () => {
    addMiniProgramAppJson(createSubPackagesAppJson(['pages-a', 'pages-b']))
    addMiniProgramComponentPackageRoot(
      'uni_modules/foo/components/foo/foo',
      'pages-a'
    )
    addMiniProgramPageJson('pages-a/pages/index/index', {
      usingComponents: {
        foo: '/pages-a/uni_modules/foo/components/foo/foo',
      },
    })

    expect(
      JSON.parse(findChangedJsonFiles().get('pages-a/pages/index/index')!)
    ).toEqual({
      usingComponents: {
        foo: '../../uni_modules/foo/components/foo/foo',
      },
    })

    resetMiniProgramJsonFiles()
    addMiniProgramAppJson(createSubPackagesAppJson(['pages-a', 'pages-b']))
    addMiniProgramComponentPackageRoot(
      'uni_modules/foo/components/foo/foo',
      'pages-a'
    )
    addMiniProgramComponentPackageRoot(
      'uni_modules/foo/components/foo/foo',
      'pages-b'
    )
    addMiniProgramPageJson('pages-a/pages/index/index', {
      usingComponents: {
        foo: '/pages-a/uni_modules/foo/components/foo/foo',
      },
    })
    addMiniProgramComponentJson('pages-a/uni_modules/foo/components/foo/foo', {
      component: true,
    })
    addMiniProgramComponentJson('pages-b/uni_modules/foo/components/foo/foo', {
      component: true,
    })

    const changedJsonFiles = findChangedJsonFiles()
    expect(
      JSON.parse(changedJsonFiles.get('pages-a/pages/index/index')!)
    ).toEqual({
      usingComponents: {
        foo: '../../../uni_modules/foo/components/foo/foo',
      },
    })
    expect(
      changedJsonFiles.has('pages-a/uni_modules/foo/components/foo/foo')
    ).toBe(false)
    expect(
      changedJsonFiles.has('pages-b/uni_modules/foo/components/foo/foo')
    ).toBe(false)
    expect(changedJsonFiles.has('uni_modules/foo/components/foo/foo')).toBe(
      true
    )
    expect(
      JSON.parse(changedJsonFiles.get('uni_modules/foo/components/foo/foo')!)
    ).toEqual({
      component: true,
      usingComponents: {},
    })

    resetMiniProgramJsonFiles()
    addMiniProgramAppJson(createSubPackagesAppJson(['pages-a']), {
      subPackages: false,
    })
    addMiniProgramComponentPackageRoot(
      'uni_modules/foo/components/foo/foo',
      'pages-a'
    )
    addMiniProgramComponentJson('pages-a/uni_modules/foo/components/foo/foo', {
      component: true,
    })

    const disabledJsonFiles = findChangedJsonFiles()
    expect(
      disabledJsonFiles.has('pages-a/uni_modules/foo/components/foo/foo')
    ).toBe(true)
    expect(disabledJsonFiles.has('uni_modules/foo/components/foo/foo')).toBe(
      false
    )

    resetMiniProgramJsonFiles()
    addMiniProgramAppJson(createSubPackagesAppJson(['pages-a', 'pages-b']))
    addMiniProgramComponentPackageRoot('uni_modules/foo/components/foo/foo')
    addMiniProgramComponentPackageRoot(
      'uni_modules/foo/components/foo/foo',
      'pages-a'
    )
    addMiniProgramPageJson('pages-a/pages/index/index', {
      usingComponents: {
        foo: '/pages-a/uni_modules/foo/components/foo/foo',
      },
    })
    addMiniProgramComponentJson('pages-a/uni_modules/foo/components/foo/foo', {
      component: true,
    })
    addMiniProgramComponentJson('uni_modules/foo/components/foo/foo', {
      component: true,
    })

    const sharedWithMainJsonFiles = findChangedJsonFiles()
    expect(
      JSON.parse(sharedWithMainJsonFiles.get('pages-a/pages/index/index')!)
    ).toEqual({
      usingComponents: {
        foo: '../../../uni_modules/foo/components/foo/foo',
      },
    })
    expect(
      sharedWithMainJsonFiles.has('pages-a/uni_modules/foo/components/foo/foo')
    ).toBe(false)
    expect(
      JSON.parse(
        sharedWithMainJsonFiles.get('uni_modules/foo/components/foo/foo')!
      )
    ).toEqual({
      component: true,
      usingComponents: {},
    })
  })

  describe('component declaration cache across package ownership changes', () => {
    const component = 'uni_modules/foo/components/中文 [foo]/foo.generated'
    const icon = 'uni_modules/foo/components/icon/icon'
    const scoped = (root: string) => (root ? `${root}/${component}` : component)

    beforeEach(() => resetMiniProgramJsonFiles())
    afterEach(() => resetMiniProgramJsonFiles())

    test.each([
      ['pages-a', ''],
      ['', 'pages-a'],
      ['pages-a', 'pages-b'],
    ])(
      'keeps declarations when JSON uses %s and template uses %s',
      (jsonRoot, templateRoot) => {
        addMiniProgramAppJson(createSubPackagesAppJson(['pages-a', 'pages-b']))
        addMiniProgramComponentPackageRoot(component, 'pages-a', false)
        addMiniProgramComponentJson(scoped(jsonRoot), { component: true })
        addMiniProgramComponentPackageRoot(component, 'pages-b', false)
        addMiniProgramUsingComponents(scoped(templateRoot), {
          icon: `/${icon}`,
        })

        const files = findChangedJsonFiles()
        expect(JSON.parse(files.get(component)!)).toEqual({
          component: true,
          usingComponents: { icon: '../icon/icon' },
        })
        expect(files.has(scoped('pages-a'))).toBe(false)
        expect(files.has(scoped('pages-b'))).toBe(false)
      }
    )

    test.each([true, false])(
      'promotes transitive dependencies regardless of discovery order (second package first: %s)',
      (secondPackageFirst) => {
        addMiniProgramAppJson(createSubPackagesAppJson(['pages-a', 'pages-b']))
        const leaf = 'uni_modules/foo/components/leaf/leaf'
        for (const name of [component, icon, leaf]) {
          addMiniProgramComponentPackageRoot(name, 'pages-a', false)
          addMiniProgramComponentJson(`pages-a/${name}`, { component: true })
        }
        if (secondPackageFirst) {
          addMiniProgramComponentPackageRoot(component, 'pages-b', false)
        }
        addMiniProgramUsingComponents(scoped('pages-a'), {
          icon: `/pages-a/${icon}`,
        })
        addMiniProgramUsingComponents(icon, { leaf: `/pages-a/${leaf}` })
        addMiniProgramUsingComponents(leaf, { icon: `/pages-a/${icon}` })
        if (!secondPackageFirst) {
          finalizeMiniProgramComponentPackageRoots()
          const privateFiles = findChangedJsonFiles()
          for (const name of [component, icon, leaf]) {
            expect(privateFiles.has(`pages-a/${name}`)).toBe(true)
          }
          addMiniProgramComponentPackageRoot(component, 'pages-b', false)
        }

        finalizeMiniProgramComponentPackageRoots()
        const files = findChangedJsonFiles()
        for (const name of [component, icon, leaf]) {
          expect(files.has(name)).toBe(true)
          expect(files.has(`pages-a/${name}`)).toBe(false)
        }
        expect(JSON.parse(files.get(component)!).usingComponents.icon).toBe(
          '../icon/icon'
        )
        expect(JSON.parse(files.get(icon)!).usingComponents.leaf).toBe(
          '../leaf/leaf'
        )
      }
    )

    test('updates and removes declarations after a private component becomes shared', () => {
      addMiniProgramAppJson(createSubPackagesAppJson(['pages-a', 'pages-b']))
      addMiniProgramComponentPackageRoot(component, 'pages-a', false)
      addMiniProgramComponentPackageRoot(icon, 'pages-a', false)
      addMiniProgramComponentJson(scoped('pages-a'), { component: true })
      addMiniProgramUsingComponents(component, { icon: `/pages-a/${icon}` })
      expect(
        JSON.parse(findChangedJsonFiles().get(scoped('pages-a'))!)
      ).toEqual({
        component: true,
        usingComponents: { icon: '../icon/icon' },
      })

      addMiniProgramComponentPackageRoot(component, 'pages-b', false)
      addMiniProgramComponentPackageRoot(icon, 'pages-b', false)
      expect(JSON.parse(findChangedJsonFiles().get(component)!)).toEqual({
        component: true,
        usingComponents: { icon: '../icon/icon' },
      })
      addMiniProgramUsingComponents(scoped('pages-b'), {})
      expect(JSON.parse(findChangedJsonFiles().get(component)!)).toEqual({
        component: true,
        usingComponents: {},
      })
      expect(findChangedJsonFiles().size).toBe(0)
    })

    test('keeps independent package declarations separate from ordinary packages', () => {
      addMiniProgramAppJson({
        subPackages: [
          { root: 'pages-a', pages: [] },
          { root: 'independent', independent: true, pages: [] },
        ],
      })
      addMiniProgramComponentPackageRoot(component, 'pages-a', false)
      addMiniProgramComponentJson(scoped('pages-a'), { component: true })
      addMiniProgramComponentJson(scoped('independent'), { component: true })
      addMiniProgramUsingComponents(scoped('pages-a'), { icon: `/${icon}` })
      addMiniProgramUsingComponents(scoped('independent'), {
        other: '/independent/components/other',
      })
      const files = findChangedJsonFiles()
      expect(JSON.parse(files.get(scoped('pages-a'))!).usingComponents).toEqual(
        {
          icon: '../../../../../uni_modules/foo/components/icon/icon',
        }
      )
      expect(
        JSON.parse(files.get(scoped('independent'))!).usingComponents
      ).toEqual({
        other: '../../../../components/other',
      })
    })

    test.each(['ordinary uni-app', 'disabled optimization'])(
      'preserves separate cache entries for %s',
      (mode) => {
        const appX = process.env.UNI_APP_X
        try {
          if (mode === 'ordinary uni-app') process.env.UNI_APP_X = 'false'
          addMiniProgramAppJson(createSubPackagesAppJson(['pages-a']), {
            subPackages: mode !== 'disabled optimization',
          })
          addMiniProgramUsingComponents(component, { main: '/components/main' })
          addMiniProgramUsingComponents(scoped('pages-a'), {
            sub: '/components/sub',
          })
          expect(findUsingComponents(component)).toEqual({
            main: '/components/main',
          })
          expect(findUsingComponents(scoped('pages-a'))).toEqual({
            sub: '/components/sub',
          })
        } finally {
          process.env.UNI_APP_X = appX
        }
      }
    )
  })

  test('keeps dotted component JSON in its sole subpackage', () => {
    resetMiniProgramJsonFiles()
    addMiniProgramAppJson(createSubPackagesAppJson(['pages-a']))
    const component = 'uni_modules/foo/components/foo.generated'
    addMiniProgramComponentPackageRoot(`${component}.uvue`, 'pages-a')
    addMiniProgramPageJson('pages-a/pages/index/index', {
      usingComponents: { foo: `/${component}` },
    })
    addMiniProgramComponentJson(`pages-a/${component}`, { component: true })

    const files = findChangedJsonFiles()
    expect(files.has(`pages-a/${component}`)).toBe(true)
    expect(JSON.parse(files.get('pages-a/pages/index/index')!)).toEqual({
      usingComponents: {
        foo: '../../uni_modules/foo/components/foo.generated',
      },
    })
  })

  test('shares dotted component JSON and references between main and subpackage', () => {
    resetMiniProgramJsonFiles()
    addMiniProgramAppJson(createSubPackagesAppJson(['pages-a']))
    const component = 'uni_modules/foo/components/foo.generated'
    addMiniProgramComponentPackageRoot(`${component}.uvue`, 'pages-a')
    addMiniProgramComponentPackageRoot(component, undefined, false)
    addMiniProgramPageJson('pages-a/pages/index/index', {
      usingComponents: { foo: `/pages-a/${component}` },
    })
    addMiniProgramComponentJson(`pages-a/${component}`, { component: true })

    const files = findChangedJsonFiles()
    expect(files.has(`pages-a/${component}`)).toBe(false)
    expect(JSON.parse(files.get(component)!)).toEqual({
      component: true,
      usingComponents: {},
    })
    expect(JSON.parse(files.get('pages-a/pages/index/index')!)).toEqual({
      usingComponents: {
        foo: '../../../uni_modules/foo/components/foo.generated',
      },
    })
  })

  test('normalizes nested uni_modules component dependencies by final package roots', () => {
    addMiniProgramAppJson(createSubPackagesAppJson(['pages-a', 'pages-b']))
    addMiniProgramComponentPackageRoot(
      'uni_modules/foo/components/rate/rate',
      'pages-a'
    )
    addMiniProgramComponentPackageRoot(
      'uni_modules/foo/components/icon/icon',
      'pages-a'
    )
    addMiniProgramComponentJson(
      'pages-a/uni_modules/foo/components/rate/rate',
      {
        component: true,
        usingComponents: {
          icon: '/pages-a/uni_modules/foo/components/icon/icon',
        },
      }
    )
    addMiniProgramComponentJson(
      'pages-a/uni_modules/foo/components/icon/icon',
      {
        component: true,
      }
    )

    const singlePackageJsonFiles = findChangedJsonFiles()
    expect(
      JSON.parse(
        singlePackageJsonFiles.get(
          'pages-a/uni_modules/foo/components/rate/rate'
        )!
      )
    ).toEqual({
      component: true,
      usingComponents: {
        icon: '../icon/icon',
      },
    })
    expect(
      JSON.parse(
        singlePackageJsonFiles.get(
          'pages-a/uni_modules/foo/components/icon/icon'
        )!
      )
    ).toEqual({
      component: true,
      usingComponents: {},
    })

    resetMiniProgramJsonFiles()
    addMiniProgramAppJson(createSubPackagesAppJson(['pages-a', 'pages-b']))
    addMiniProgramComponentPackageRoot(
      'uni_modules/foo/components/rate/rate',
      'pages-a'
    )
    addMiniProgramComponentPackageRoot(
      'uni_modules/foo/components/icon/icon',
      'pages-a'
    )
    addMiniProgramComponentPackageRoot('uni_modules/foo/components/icon/icon')
    addMiniProgramComponentJson(
      'pages-a/uni_modules/foo/components/rate/rate',
      {
        component: true,
        usingComponents: {
          icon: '/pages-a/uni_modules/foo/components/icon/icon',
        },
      }
    )
    addMiniProgramComponentJson(
      'pages-a/uni_modules/foo/components/icon/icon',
      {
        component: true,
      }
    )
    addMiniProgramComponentJson('uni_modules/foo/components/icon/icon', {
      component: true,
    })

    const sharedIconJsonFiles = findChangedJsonFiles()
    expect(
      JSON.parse(
        sharedIconJsonFiles.get('pages-a/uni_modules/foo/components/rate/rate')!
      )
    ).toEqual({
      component: true,
      usingComponents: {
        icon: '../../../../../uni_modules/foo/components/icon/icon',
      },
    })
    expect(
      sharedIconJsonFiles.has('pages-a/uni_modules/foo/components/icon/icon')
    ).toBe(false)
    expect(
      JSON.parse(
        sharedIconJsonFiles.get('uni_modules/foo/components/icon/icon')!
      )
    ).toEqual({
      component: true,
      usingComponents: {},
    })
  })

  describe('independent subpackage', () => {
    const originalPlatform = process.env.UNI_PLATFORM
    const originalInputDir = process.env.UNI_INPUT_DIR

    afterEach(() => {
      resetMiniProgramJsonFiles()
      jest.restoreAllMocks()
      if (originalPlatform === undefined) {
        delete (process.env as Record<string, string | undefined>).UNI_PLATFORM
      } else {
        process.env.UNI_PLATFORM = originalPlatform
      }
      if (originalInputDir === undefined) {
        delete (process.env as Record<string, string | undefined>).UNI_INPUT_DIR
      } else {
        process.env.UNI_INPUT_DIR = originalInputDir
      }
    })

    test('inlines global usingComponents into independent pages', () => {
      withIndependentPagesJson('package-a', (inputDir) => {
        process.env.UNI_PLATFORM = 'mp-weixin'
        process.env.UNI_INPUT_DIR = inputDir
        const page = 'package-a/pages/index/index'

        addMiniProgramAppJson({
          ...createIndependentAppJson('package-a'),
          usingComponents: {
            'global-a': '/package-a/components/global-a',
          },
        })
        addMiniProgramUsingComponents('app', {
          'global-b': '/package-a/components/global-b',
        })
        addMiniProgramPageJson(page, {})

        expect(JSON.parse(findChangedJsonFiles(true).get(page)!)).toEqual({
          usingComponents: {
            'global-a': '../../components/global-a',
            'global-b': '../../components/global-b',
          },
        })
      })
    })

    test('throws when independent pages use root-outside global components', () => {
      withIndependentPagesJson('package-a', (inputDir) => {
        process.env.UNI_PLATFORM = 'mp-weixin'
        process.env.UNI_INPUT_DIR = inputDir
        const page = 'package-a/pages/index/index'

        addMiniProgramAppJson({
          ...createIndependentAppJson('package-a'),
          usingComponents: {
            'global-a': '/components/global-a',
          },
        })
        addMiniProgramPageJson(page, {})

        expect(() => findChangedJsonFiles(true)).toThrow(
          '独立分包 "package-a" 不能在 "package-a/pages/index/index" 中使用 root 外组件 "global-a"'
        )
      })
    })

    test('allows independent pages to override root-outside global components', () => {
      withIndependentPagesJson('package-a', (inputDir) => {
        process.env.UNI_PLATFORM = 'mp-weixin'
        process.env.UNI_INPUT_DIR = inputDir
        const page = 'package-a/pages/index/index'

        addMiniProgramAppJson({
          ...createIndependentAppJson('package-a'),
          usingComponents: {
            'global-a': '/components/global-a',
          },
        })
        addMiniProgramPageJson(page, {
          usingComponents: {
            'global-a': '/package-a/components/global-a',
          },
        })

        expect(JSON.parse(findChangedJsonFiles(true).get(page)!)).toEqual({
          usingComponents: {
            'global-a': '../../components/global-a',
          },
        })
      })
    })

    test('throws when independent pages use root-outside local components', () => {
      withIndependentPagesJson('package-a', (inputDir) => {
        process.env.UNI_PLATFORM = 'mp-weixin'
        process.env.UNI_INPUT_DIR = inputDir
        const page = 'package-a/pages/index/index'

        addMiniProgramAppJson(createIndependentAppJson('package-a'))
        addMiniProgramPageJson(page, {
          usingComponents: {
            'local-a': '/components/local-a',
          },
        })

        expect(() => findChangedJsonFiles(true)).toThrow(
          '独立分包 "package-a" 不能在 "package-a/pages/index/index" 中使用 root 外组件 "local-a"'
        )
      })
    })

    test('allows independent pages to use root-inside relative components', () => {
      withIndependentPagesJson('package-a', (inputDir) => {
        process.env.UNI_PLATFORM = 'mp-weixin'
        process.env.UNI_INPUT_DIR = inputDir
        const page = 'package-a/pages/index/index'

        addMiniProgramAppJson(createIndependentAppJson('package-a'))
        addMiniProgramPageJson(page, {
          usingComponents: {
            'local-a': '../../components/local-a',
          },
        })

        expect(JSON.parse(findChangedJsonFiles(true).get(page)!)).toEqual({
          usingComponents: {
            'local-a': '../../components/local-a',
          },
        })
      })
    })

    test('resolves independent page relative wxcomponents from owner filename', () => {
      withIndependentPagesJson('package-a', (inputDir) => {
        process.env.UNI_PLATFORM = 'mp-weixin'
        process.env.UNI_INPUT_DIR = inputDir
        const page = 'package-a/pages/index/index'
        const nativeJson = path.join(
          inputDir,
          'package-a/wxcomponents/native-badge/index.json'
        )
        fs.mkdirSync(path.dirname(nativeJson), { recursive: true })
        fs.writeFileSync(nativeJson, '{"component":true}')
        addMiniProgramPageJson(page, {
          usingComponents: {
            'native-badge': '../../wxcomponents/native-badge/index',
          },
        })
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {})

        expect(
          findMiniProgramUsingComponents({
            filename: path.join(inputDir, page + '.vue'),
            inputDir,
            componentsDir: 'wxcomponents',
          })
        ).toMatchObject({
          'native-badge': 'component',
        })
        expect(warnSpy).not.toHaveBeenCalled()
      })
    })

    test('resolves independent page absolute wxcomponents with root prefix', () => {
      withIndependentPagesJson('package-a', (inputDir) => {
        process.env.UNI_PLATFORM = 'mp-weixin'
        process.env.UNI_INPUT_DIR = inputDir
        const page = 'package-a/pages/index/index'
        const nativeJson = path.join(
          inputDir,
          'package-a/wxcomponents/native-badge/index.json'
        )
        fs.mkdirSync(path.dirname(nativeJson), { recursive: true })
        fs.writeFileSync(nativeJson, '{"component":true}')
        addMiniProgramPageJson(page, {
          usingComponents: {
            'native-badge': '/package-a/wxcomponents/native-badge/index',
          },
        })
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {})

        expect(
          findMiniProgramUsingComponents({
            filename: path.join(inputDir, page + '.vue'),
            inputDir,
            componentsDir: 'wxcomponents',
          })
        ).toMatchObject({
          'native-badge': 'component',
        })
        expect(warnSpy).not.toHaveBeenCalled()
      })
    })

    test('throws when independent pages use root-outside relative components', () => {
      withIndependentPagesJson('package-a', (inputDir) => {
        process.env.UNI_PLATFORM = 'mp-weixin'
        process.env.UNI_INPUT_DIR = inputDir
        const page = 'package-a/pages/index/index'

        addMiniProgramAppJson(createIndependentAppJson('package-a'))
        addMiniProgramPageJson(page, {
          usingComponents: {
            'local-a': '../../../components/local-a',
          },
        })

        expect(() => findChangedJsonFiles(true)).toThrow(
          '独立分包 "package-a" 不能在 "package-a/pages/index/index" 中使用 root 外组件 "local-a"'
        )
      })
    })

    test('keeps uni_modules components inside independent root', () => {
      withIndependentPagesJson('package-a', (inputDir) => {
        process.env.UNI_PLATFORM = 'mp-weixin'
        process.env.UNI_INPUT_DIR = inputDir
        const page = 'package-a/pages/index/index'
        const component = 'package-a/uni_modules/foo/components/foo/foo'

        addMiniProgramAppJson(createIndependentAppJson('package-a'))
        addMiniProgramComponentPackageRoot(component, 'package-a')
        addMiniProgramPageJson(page, {
          usingComponents: {
            foo: '/package-a/uni_modules/foo/components/foo/foo',
          },
        })
        addMiniProgramComponentJson(component, {
          component: true,
        })

        const changedJsonFiles = findChangedJsonFiles(true)
        expect(JSON.parse(changedJsonFiles.get(page)!)).toEqual({
          usingComponents: {
            foo: '../../uni_modules/foo/components/foo/foo',
          },
        })
        expect(changedJsonFiles.has(component)).toBe(true)
        expect(changedJsonFiles.has('uni_modules/foo/components/foo/foo')).toBe(
          false
        )
        expect(JSON.parse(changedJsonFiles.get(component)!)).toEqual({
          component: true,
          usingComponents: {},
        })
      })
    })
  })

  describe('miniProgram:jsonFile:findUsingComponentsJson', () => {
    let oldInput = process.env.UNI_INPUT_DIR
    let input = path.resolve(__dirname, './examples/usingComponents')
    beforeAll(() => {
      process.env.UNI_INPUT_DIR = input
    })
    afterAll(() => {
      process.env.UNI_INPUT_DIR = oldInput
    })
    test(`miniProgram:jsonFile:findMiniProgramUsingComponents`, () => {
      let json = findUsingComponentsJson(
        '../wxcomponents/xr-start/xr-start',
        'wxcomponents'
      )
      expect(json).toEqual(xrStart)
      json = findUsingComponentsJson(
        '/wxcomponents/xr-start-index',
        'wxcomponents'
      )
      expect(json).toEqual(xrStartIndex)
      json = findUsingComponentsJson(
        '../wxcomponents/xr-start-index',
        'wxcomponents'
      )
      expect(json).toEqual(xrStartIndex)
      json = findUsingComponentsJson(
        '../wxcomponents/xr-start-error',
        'wxcomponents'
      )
      expect(json).toEqual({})
      json = findUsingComponentsJson(
        '../error-components/xr-start-index',
        'wxcomponents'
      )
      expect(json).toEqual({})
    })
  })
})

function withIndependentPagesJson(
  root: string,
  test: (inputDir: string) => void
) {
  const inputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-json-file-'))
  fs.writeFileSync(
    path.join(inputDir, 'pages.json'),
    JSON.stringify({
      pages: [{ path: 'pages/index/index' }],
      subPackages: [
        {
          root,
          independent: true,
          pages: [{ path: 'pages/index/index' }],
        },
      ],
    })
  )
  try {
    test(inputDir)
  } finally {
    fs.rmSync(inputDir, { recursive: true, force: true })
  }
}

function createIndependentAppJson(root: string) {
  return {
    pages: [],
    subPackages: [
      {
        root,
        independent: true,
        pages: ['pages/index/index'],
      },
    ],
  }
}

function createSubPackagesAppJson(roots: string[]) {
  return {
    pages: [],
    subPackages: roots.map((root) => ({
      root,
      pages: ['pages/index/index'],
    })),
  }
}
