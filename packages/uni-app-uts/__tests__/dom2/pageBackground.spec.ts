import fs from 'fs'
import os from 'os'
import path from 'path'
import {
  applyPageSelectorBackgroundColors,
  collectPageSelectorBackgroundColor,
  collectPageSelectorBackgroundDeclarations,
  resetPageSelectorBackgroundColors,
  restoreCachedPageSelectorBackgroundColor,
  setPageSelectorBackgroundValueResolver,
} from '../../src/plugins/dom2/pageBackground'

describe('dom2 page selector background colors', () => {
  const originalInputDir = process.env.UNI_INPUT_DIR
  const originalExtApiPagePaths = process.env.UNI_COMPILE_EXT_API_PAGE_PATHS
  let inputDir: string

  beforeEach(() => {
    inputDir = fs.mkdtempSync(
      path.join(os.tmpdir(), 'uni-dom2-page-background-')
    )
    process.env.UNI_INPUT_DIR = inputDir
    // 让测试不依赖 pages.json 插件维护的 pagesCacheSet。
    process.env.UNI_COMPILE_EXT_API_PAGE_PATHS = JSON.stringify([
      'pages/index/index',
      'pages/about/about',
    ])
    setPageSelectorBackgroundValueResolver((value, vars) =>
      value.replace(
        /var\s*\(\s*(--[\w-]+)\s*\)/gi,
        (_, name: string) => vars[name] || ''
      )
    )
    resetPageSelectorBackgroundColors()
  })

  afterEach(() => {
    fs.rmSync(inputDir, { recursive: true, force: true })
    if (originalInputDir === undefined) {
      Reflect.deleteProperty(process.env, 'UNI_INPUT_DIR')
    } else {
      process.env.UNI_INPUT_DIR = originalInputDir
    }
    if (originalExtApiPagePaths === undefined) {
      Reflect.deleteProperty(process.env, 'UNI_COMPILE_EXT_API_PAGE_PATHS')
    } else {
      process.env.UNI_COMPILE_EXT_API_PAGE_PATHS = originalExtApiPagePaths
    }
  })

  test('aggregates global and page values into the sparse config shape', () => {
    const pageFilename = path.join(inputDir, 'pages/index/index.vue')

    collectPageSelectorBackgroundColor('App.uvue', {
      light: '#ffffff',
      dark: '#000000',
    })
    collectPageSelectorBackgroundColor(pageFilename, { light: '#f8f8f8' })

    const pagesJson = {
      pages: [{ path: 'pages/index/index' }, { path: 'pages/about/about' }],
    } as UniApp.PagesJson
    applyPageSelectorBackgroundColors(pagesJson)

    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      global: { light: '#ffffff', dark: '#000000' },
      pages: {
        'pages/index/index': { light: '#f8f8f8' },
      },
    })
  })

  test('restores metadata when a CSS chunk is served from cache', () => {
    const pageFilename = path.join(inputDir, 'pages/about/about.vue')
    const pagesJson = {
      pages: [{ path: 'pages/about/about' }],
    } as UniApp.PagesJson

    collectPageSelectorBackgroundColor(pageFilename, {
      dark: '#101010',
    })
    resetPageSelectorBackgroundColors()
    restoreCachedPageSelectorBackgroundColor(pageFilename)
    applyPageSelectorBackgroundColors(pagesJson)

    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      pages: {
        'pages/about/about': { dark: '#101010' },
      },
    })
  })

  test('restores raw declarations before resolving cached page variables', () => {
    const pageFilename = path.join(inputDir, 'pages/about/about.vue')
    collectPageSelectorBackgroundDeclarations('App.uvue', {
      base: { vars: { '--page-bg': '#ff0000' } },
      light: { vars: {} },
      dark: { vars: {} },
    })
    collectPageSelectorBackgroundDeclarations(pageFilename, {
      base: { vars: {}, backgroundValue: 'var(--page-bg)' },
      light: { vars: {} },
      dark: { vars: {} },
    })

    resetPageSelectorBackgroundColors()
    restoreCachedPageSelectorBackgroundColor('App.uvue')
    restoreCachedPageSelectorBackgroundColor(pageFilename)

    const pagesJson = {
      pages: [{ path: 'pages/about/about' }],
    } as UniApp.PagesJson
    applyPageSelectorBackgroundColors(pagesJson)

    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      pages: {
        'pages/about/about': { light: '#ff0000', dark: '#ff0000' },
      },
    })
  })

  test('removes stale metadata when a changed chunk has no page background', () => {
    const pageFilename = path.join(inputDir, 'pages/index/index.vue')
    const pagesJson = {
      pages: [{ path: 'pages/index/index' }],
    } as UniApp.PagesJson

    collectPageSelectorBackgroundColor(pageFilename, { light: '#ffffff' })
    applyPageSelectorBackgroundColors(pagesJson)
    expect(pagesJson).toHaveProperty('pageSelectorBackgroundColor')

    resetPageSelectorBackgroundColors()
    collectPageSelectorBackgroundColor(pageFilename, undefined)
    applyPageSelectorBackgroundColors(pagesJson)

    expect(pagesJson).not.toHaveProperty('pageSelectorBackgroundColor')
  })

  test('keeps page and App chunks isolated', () => {
    const pageFilename = path.join(inputDir, 'pages/index/index.vue')

    collectPageSelectorBackgroundColor('App.vue', { light: '#ffffff' })
    collectPageSelectorBackgroundColor(pageFilename, { dark: '#000000' })

    const pagesJson = {
      pages: [{ path: 'pages/index/index' }],
    } as UniApp.PagesJson
    applyPageSelectorBackgroundColors(pagesJson)

    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      global: { light: '#ffffff' },
      pages: {
        'pages/index/index': { dark: '#000000' },
      },
    })
  })

  test('resolves a page background with variables from App.uvue', () => {
    const pageFilename = path.join(inputDir, 'pages/index/index.vue')

    collectPageSelectorBackgroundDeclarations('App.uvue', {
      base: { vars: { '--page-bg': '#ff0000' } },
      light: { vars: {} },
      dark: { vars: {} },
    })
    collectPageSelectorBackgroundDeclarations(pageFilename, {
      base: { vars: {}, backgroundValue: 'var(--page-bg)' },
      light: { vars: {} },
      dark: { vars: {} },
    })

    const pagesJson = {
      pages: [{ path: 'pages/index/index' }],
    } as UniApp.PagesJson
    applyPageSelectorBackgroundColors(pagesJson)

    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      pages: {
        'pages/index/index': { light: '#ff0000', dark: '#ff0000' },
      },
    })
  })

  test('resolves built-in variables for global and page backgrounds by theme', () => {
    collectPageSelectorBackgroundDeclarations('App.uvue', {
      base: { vars: {}, backgroundValue: '#f2f2f7' },
      light: { vars: {} },
      dark: { vars: {}, backgroundValue: 'var(--uni-page-bg)' },
    })
    const page = 'pages/index/index'
    collectPageSelectorBackgroundDeclarations(
      path.join(inputDir, page + '.uvue'),
      {
        base: { vars: {}, backgroundValue: 'var(--uni-page-bg)' },
        light: { vars: {} },
        dark: { vars: {}, backgroundValue: 'var(--uni-system-red-light)' },
      }
    )
    const pagesJson = { pages: [{ path: page }] } as UniApp.PagesJson
    applyPageSelectorBackgroundColors(pagesJson)

    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      global: { light: '#f2f2f7', dark: '#191919' },
      pages: { [page]: { light: '#ffffff', dark: '#fa5151' } },
    })
  })

  test('restores root variables without an App page rule and clears removed overrides', () => {
    const page = 'pages/index/index'
    const filename = path.join(inputDir, page + '.uvue')
    const pagesJson = { pages: [{ path: page }] } as UniApp.PagesJson
    collectPageSelectorBackgroundDeclarations(filename, {
      base: { vars: {}, backgroundValue: 'var(--uni-page-bg)' },
      light: { vars: {} },
      dark: { vars: {} },
    })
    collectPageSelectorBackgroundDeclarations('App.uvue', undefined, {
      light: { '--uni-page-bg': '#eeeeee' },
      dark: { '--uni-page-bg': '#111111' },
    })

    resetPageSelectorBackgroundColors()
    restoreCachedPageSelectorBackgroundColor(filename)
    restoreCachedPageSelectorBackgroundColor('App.uvue')
    applyPageSelectorBackgroundColors(pagesJson)
    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      pages: { [page]: { light: '#eeeeee', dark: '#111111' } },
    })

    collectPageSelectorBackgroundDeclarations('App.uvue', undefined)
    applyPageSelectorBackgroundColors(pagesJson)
    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      pages: { [page]: { light: '#ffffff', dark: '#191919' } },
    })
  })

  test('prioritizes page variables over global page and themed root variables', () => {
    const page = 'pages/index/index'
    collectPageSelectorBackgroundDeclarations(
      'App.uvue',
      {
        base: {
          vars: { '--uni-page-bg': '#eeeeee' },
          backgroundValue: 'var(--uni-page-bg)',
        },
        light: { vars: {}, backgroundValue: 'var(--root-bg)' },
        dark: { vars: {} },
      },
      {
        light: { '--root-bg': '#fafafa' },
        dark: { '--uni-page-bg': '#111111' },
      }
    )
    collectPageSelectorBackgroundDeclarations(
      path.join(inputDir, page + '.uvue'),
      {
        base: { vars: {} },
        light: { vars: {} },
        dark: { vars: { '--uni-page-bg': '#222222' } },
      }
    )
    const pagesJson = { pages: [{ path: page }] } as UniApp.PagesJson
    applyPageSelectorBackgroundColors(pagesJson)
    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      global: { light: '#fafafa', dark: '#eeeeee' },
      pages: { [page]: { inherited: { dark: '#222222' } } },
    })
  })

  test('recognizes whitespace and case variations of var()', () => {
    const pageFilename = path.join(inputDir, 'pages/index/index.vue')

    collectPageSelectorBackgroundDeclarations('App.uvue', {
      base: { vars: { '--page-bg': '#ff0000' } },
      light: { vars: {} },
      dark: { vars: {} },
    })
    collectPageSelectorBackgroundDeclarations(pageFilename, {
      base: { vars: {}, backgroundValue: 'VAR (--page-bg)' },
      light: { vars: {} },
      dark: { vars: {} },
    })

    const pagesJson = {
      pages: [{ path: 'pages/index/index' }],
    } as UniApp.PagesJson
    applyPageSelectorBackgroundColors(pagesJson)

    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      pages: {
        'pages/index/index': { light: '#ff0000', dark: '#ff0000' },
      },
    })
  })

  test('resolves a page variable override against the global background', () => {
    const pageFilename = path.join(inputDir, 'pages/index/index.vue')

    collectPageSelectorBackgroundDeclarations('App.uvue', {
      base: {
        vars: { '--page-bg': '#ff0000' },
        backgroundValue: 'var(--page-bg)',
      },
      light: { vars: {} },
      dark: { vars: {} },
    })
    collectPageSelectorBackgroundDeclarations(pageFilename, {
      base: { vars: { '--page-bg': '#0000ff' } },
      light: { vars: {} },
      dark: { vars: {} },
    })

    const pagesJson = {
      pages: [{ path: 'pages/index/index' }],
    } as UniApp.PagesJson
    applyPageSelectorBackgroundColors(pagesJson)

    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      global: { light: '#ff0000', dark: '#ff0000' },
      pages: {
        'pages/index/index': {
          inherited: { light: '#0000ff', dark: '#0000ff' },
        },
      },
    })
  })

  test('merges base and theme-specific variables before resolving colors', () => {
    const pageFilename = path.join(inputDir, 'pages/index/index.vue')

    collectPageSelectorBackgroundDeclarations('App.uvue', {
      base: {
        vars: { '--page-bg': '#ff0000' },
        backgroundValue: 'var(--page-bg)',
      },
      light: { vars: {} },
      dark: { vars: { '--page-bg': '#000000' } },
    })
    collectPageSelectorBackgroundDeclarations(pageFilename, {
      base: { vars: {} },
      light: { vars: { '--page-bg': '#00ff00' } },
      dark: { vars: {} },
    })

    const pagesJson = {
      pages: [{ path: 'pages/index/index' }],
    } as UniApp.PagesJson
    applyPageSelectorBackgroundColors(pagesJson)

    expect((pagesJson as any).pageSelectorBackgroundColor).toEqual({
      global: { light: '#ff0000', dark: '#000000' },
      pages: {
        'pages/index/index': { inherited: { light: '#00ff00' } },
      },
    })
  })
})
