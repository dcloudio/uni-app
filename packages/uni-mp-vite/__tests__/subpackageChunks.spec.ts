import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import {
  type ModuleInfo,
  type OutputChunk,
  type RollupOptions,
  rollup,
} from 'rollup'
import {
  addMiniProgramComponentJson,
  addMiniProgramComponentPackageRoot,
  addMiniProgramPageJson,
  normalizePath,
  parseManifestJsonOnce,
  resetMiniProgramJsonFiles,
} from '@dcloudio/uni-cli-shared'
import { findCloudEncryptUniModules } from '../../uni-cli-shared/src/uni_modules.cloud'
import { createBuildOptions } from '../src/plugin/build'
import { resolveSubpackageRoots } from '../src/plugins/subpackageChunks'
import {
  uniEntryPlugin,
  virtualComponentPath,
  virtualPagePath,
} from '../src/plugins/entry'

describe('ordinary subpackage dependency chunks', () => {
  let inputDir: string
  let env: NodeJS.ProcessEnv
  let modules: Record<string, string>
  let pageA: string
  let pageB: string
  let component: string

  function initialize(enabled = true) {
    fs.writeFileSync(
      path.join(inputDir, 'manifest.json'),
      JSON.stringify({
        'mp-weixin': { optimization: { subPackages: enabled } },
      })
    )
    parseManifestJsonOnce(inputDir)['mp-weixin'] = {
      optimization: { subPackages: enabled },
    }
    const plugin = uniEntryPlugin({
      global: 'wx',
      template: { extname: '.wxml' },
      style: { extname: '.wxss' },
    } as any)
    ;(plugin.buildStart as Function).call({})
  }

  beforeEach(() => {
    env = { ...process.env }
    inputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uni-subpackage-chunks-'))
    process.env.UNI_INPUT_DIR = inputDir
    process.env.UNI_PLATFORM = 'mp-weixin'
    process.env.UNI_APP_X = 'true'
    delete (process.env as Record<string, string | undefined>)
      .UNI_COMPILE_TARGET
    fs.writeFileSync(path.join(inputDir, 'main.ts'), '')
    fs.writeFileSync(
      path.join(inputDir, 'pages.json'),
      JSON.stringify({
        pages: [{ path: 'pages/index/index' }],
        subPackages: [
          { root: 'pkgA', pages: [{ path: 'index' }] },
          { root: 'pkgB', pages: [{ path: 'index' }] },
        ],
      })
    )
    initialize()
    pageA = virtualPagePath('pkgA/index.vue')
    pageB = virtualPagePath('pkgB/index.vue')
    component = virtualComponentPath('uni_modules/ui/components/foo/foo.vue')
    modules = {
      'main.ts': `export const loadA = () => import(${JSON.stringify(
        pageA
      )}); export const loadB = () => import(${JSON.stringify(pageB)});`,
      [pageA]: `export { value } from './utils/value.ts'`,
      [pageB]: 'export const other = 2',
      'utils/value.ts': 'export const value = 42',
    }
  })

  afterEach(() => {
    resetMiniProgramJsonFiles()
    process.env = env
    fs.rmSync(inputDir, { recursive: true, force: true })
    findCloudEncryptUniModules('mp-weixin', inputDir)
  })

  async function build(options = createBuildOptions(inputDir, 'mp-weixin')) {
    const sources = new Map(
      Object.entries(modules).map(([id, code]) => [
        id.startsWith('uniPage:') || id.startsWith('uniComponent:')
          ? id
          : path.join(inputDir, id),
        code,
      ])
    )
    const bundle = await rollup({
      input: path.join(inputDir, 'main.ts'),
      plugins: [
        {
          name: 'fixture',
          resolveId(id, importer) {
            if (sources.has(id)) return id
            const resolved = path.resolve(
              importer && !importer.startsWith('uni')
                ? path.dirname(importer)
                : inputDir,
              id
            )
            if (sources.has(resolved)) return resolved
            throw new Error(`Unresolved fixture import: ${id}`)
          },
          load(id) {
            const code = sources.get(id)
            return code &&
              (id.startsWith('uniPage:') || id.startsWith('uniComponent:'))
              ? code + '; globalThis.registerMiniProgram();'
              : code
          },
        },
      ],
    })
    try {
      const { output } = await bundle.generate(
        (options.rollupOptions as RollupOptions).output as any
      )
      const chunks = output.filter(
        (item): item is OutputChunk => item.type === 'chunk'
      )
      const names = chunks.map((chunk) => chunk.fileName)
      // Check actual generated paths, not just the chunk naming callback.
      for (const chunk of chunks) {
        for (const imported of [...chunk.imports, ...chunk.dynamicImports]) {
          expect(names).toContain(imported)
          if (!chunk.fileName.startsWith('pkg')) {
            expect(
              chunk.imports.filter((name) => name.startsWith('pkg'))
            ).toEqual([])
          }
        }
      }
      return { chunks, names }
    } finally {
      await bundle.close()
    }
  }

  function resolveOwners(graph: Record<string, Partial<ModuleInfo>>) {
    const getModuleInfo = jest.fn((id: string) =>
      id in graph
        ? ({
            id,
            isIncluded: true,
            isEntry: false,
            importers: [],
            dynamicImporters: [],
            ...graph[id],
          } as ModuleInfo)
        : null
    )
    const roots = resolveSubpackageRoots(
      Object.keys(graph),
      getModuleInfo,
      inputDir,
      () => undefined
    )
    return { roots, getModuleInfo }
  }

  test.each([100, 200, 400, 10000])(
    'resolves a chain of %i helpers with linear module graph queries',
    (size) => {
      const graph: Record<string, Partial<ModuleInfo>> = { [pageA]: {} }
      for (let i = 0; i < size; i++) {
        graph[`helper${i}`] = {
          importers: [i === 0 ? pageA : `helper${i - 1}`],
        }
      }
      const { roots, getModuleInfo } = resolveOwners(graph)
      for (let i = 0; i < size; i++) {
        expect(roots.get(`helper${i}`)).toBe('pkgA')
      }
      expect(getModuleInfo.mock.calls.length).toBeLessThanOrEqual(size + 1)
    }
  )

  test.each(['subpackage', 'main', 'missing'])(
    'propagates a late %s consumer through a cycle and its dependencies',
    (consumer) => {
      const other = consumer === 'subpackage' ? pageB : consumer
      const graph: Record<string, Partial<ModuleInfo>> = {
        a: { importers: [pageA, 'b'] },
        b: { importers: ['a'], dynamicImporters: ['bridge'] },
        leaf: { importers: ['a'] },
        bridge: { importers: [other] },
        [pageA]: {},
      }
      if (consumer !== 'missing') {
        graph[other] = { isEntry: consumer === 'main' }
      }
      // 模块枚举顺序不能影响循环中的最终结果。
      for (const entries of [
        Object.entries(graph),
        Object.entries(graph).reverse(),
      ]) {
        const { roots } = resolveOwners(Object.fromEntries(entries))
        for (const id of ['a', 'b', 'leaf']) {
          expect(roots.get(id)).toBeUndefined()
        }
      }
    }
  )

  test('keeps an unreachable cycle in main without blocking a known consumer', () => {
    const { roots } = resolveOwners({
      a: { importers: ['b'] },
      b: { importers: ['a'] },
      helper: { importers: ['a', pageA] },
      [pageA]: {},
    })
    expect(roots.get('a')).toBeUndefined()
    expect(roots.get('b')).toBeUndefined()
    expect(roots.get('helper')).toBe('pkgA')
  })

  test('moves transitive JS dependencies without following synthetic app imports', async () => {
    modules['utils/value.ts'] = `export { value } from './nested.ts'`
    modules['utils/nested.ts'] = 'export const value = 42'
    const { names } = await build()
    expect(names).toContain('pkgA/utils/nested.js')
    expect(names).not.toContain('utils/nested.js')
  })

  test('uses final component placement for helpers outside the subpackage', async () => {
    addMiniProgramComponentPackageRoot(
      'uni_modules/ui/components/foo/foo',
      'pkgA'
    )
    modules[pageA] = `export const load = () => import(${JSON.stringify(
      component
    )})`
    modules[component] = `export { value } from './utils/value.ts'`
    const { names } = await build()
    expect(names).toContain('pkgA/utils/value.js')
    expect(names).toContain('pkgA/uni_modules/ui/components/foo/foo.js')
  })

  test.each([
    { enabled: false, shared: true },
    { enabled: true, shared: true },
    { enabled: true, shared: false },
    { enabled: false, shared: true, suffix: '工程 [1] (my_node_modules)' },
  ])('加密组件入口按引用归属分包 %j', async ({ enabled, shared, suffix }) => {
    if (suffix) {
      fs.renameSync(inputDir, inputDir + suffix)
      inputDir += suffix
      process.env.UNI_INPUT_DIR = inputDir
    }
    initialize(enabled)
    const dir = path.join(inputDir, 'uni_modules/ui')
    fs.mkdirSync(path.join(dir, 'components'), { recursive: true })
    fs.writeFileSync(path.join(dir, 'encrypt'), '')
    fs.writeFileSync(path.join(dir, 'package.json'), '{"version":"1.0.0"}')
    findCloudEncryptUniModules('mp-weixin', inputDir)
    modules['uni_modules/ui?uni_helpers'] = 'export const ui = {}'
    modules[pageA] = "export { api } from './pkgA/api.ts'"
    modules['pkgA/api.ts'] =
      "import { ui } from '../uni_modules/ui?uni_helpers'; export const api = () => ui"
    if (shared) {
      modules[component] = "export { ui } from './uni_modules/ui?uni_helpers'"
      modules['main.ts'] += `${modules[component]}; import('${component}')`
    }
    const { chunks } = await build()
    const helper = normalizePath(dir) + '?uni_helpers'
    const files = chunks.filter((chunk) =>
      chunk.moduleIds.some((id) => normalizePath(id) === helper)
    )
    expect(files.map((chunk) => chunk.fileName)).toEqual([
      (shared ? '' : 'pkgA/') + 'uni_modules/ui/index.js',
    ])
  })

  test('keeps dependencies of a shared component in main', async () => {
    addMiniProgramComponentPackageRoot(
      'uni_modules/ui/components/foo/foo',
      'pkgA'
    )
    addMiniProgramComponentPackageRoot(
      'uni_modules/ui/components/foo/foo',
      'pkgB'
    )
    modules[pageA] = `export const load = () => import(${JSON.stringify(
      component
    )})`
    modules[pageB] = modules[pageA]
    modules[component] = `export { value } from './utils/value.ts'`
    const { names } = await build()
    expect(names).toContain('utils/value.js')
    expect(names).not.toContain('pkgA/utils/value.js')
  })

  test('preserves one instance for JS shared across subpackages', async () => {
    modules[pageB] = modules[pageA]
    const { names } = await build()
    expect(names.filter((name) => name.endsWith('utils/value.js'))).toEqual([
      'utils/value.js',
    ])
  })

  test('keeps JS also consumed by App in main', async () => {
    modules['main.ts'] += `export { value } from './utils/value.ts'`
    expect((await build()).names).toContain('utils/value.js')
  })

  test('handles circular dependencies', async () => {
    modules[
      'utils/value.ts'
    ] = `import { read } from './nested.ts'; export const value = 42; export const result = read;`
    modules[
      'utils/nested.ts'
    ] = `import { value } from './value.ts'; export function read() { return value }`
    modules[pageA] = `export { value, result } from './utils/value.ts'`
    const { names } = await build()
    expect(names).toContain('pkgA/utils/value.js')
    expect(names).toContain('pkgA/utils/nested.js')
  })

  test('tracks dynamic consumers of a helper', async () => {
    modules[pageA] = `export const load = () => import('./utils/value.ts')`
    expect((await build()).names).toContain('pkgA/utils/value.js')
  })

  test('does not force erased type-only modules into empty chunks', async () => {
    modules[pageA] += `; import './props.ts'`
    modules['props.ts'] = 'export {}'
    const { names } = await build()
    expect(
      names.some((name) => name.endsWith('/props.js') || name === 'props.js')
    ).toBe(false)
  })

  test('preserves side-effect-only helpers', async () => {
    modules[pageA] += `; import './init.ts'`
    modules['init.ts'] = 'globalThis.initialized = true'
    const { chunks } = await build()
    expect(
      chunks.find((chunk) => chunk.fileName === 'pkgA/init.js')?.code
    ).toContain('initialized = true')
  })

  test('places asset export modules in the consuming subpackage', async () => {
    modules[pageA] = `export { default as logo } from './logo.png'`
    modules['logo.png'] = `export default '/static/logo.png'`
    expect((await build()).names).toContain('pkgA/common/assets.js')
  })

  test('keeps behavior when optimization is disabled', async () => {
    initialize(false)
    expect((await build()).names).toContain('utils/value.js')
  })

  test('keeps ordinary uni-app behavior', async () => {
    process.env.UNI_APP_X = 'false'
    expect((await build()).names).toContain('utils/value.js')
  })

  test('recomputes ownership after consumers change', async () => {
    expect((await build()).names).toContain('pkgA/utils/value.js')
    modules[pageB] = modules[pageA]
    expect((await build()).names).toContain('utils/value.js')
    delete modules[pageB]
    modules[pageB] = 'export const other = 2'
    expect((await build()).names).toContain('pkgA/utils/value.js')
  })
  test('keeps assets imported by main vendor modules in main', async () => {
    modules[pageA] = `export { logo } from './node_modules/image-lib/index.js'`
    modules[
      'node_modules/image-lib/index.js'
    ] = `import image from './logo.png'; export function logo() { return image }`
    modules[
      'node_modules/image-lib/logo.png'
    ] = `export default '/static/logo.png'`
    const { names } = await build()
    expect(names).toContain('common/vendor.js')
    expect(names).toContain('common/assets.js')
    expect(names).not.toContain('pkgA/common/assets.js')
  })

  test('keeps transitive project helpers of main vendor modules in main', async () => {
    modules[pageA] = `export { logo } from './node_modules/image-lib/index.js'`
    modules[
      'node_modules/image-lib/index.js'
    ] = `import { image } from '../../utils/image.js'; export function logo() { return image() }`
    modules[
      'utils/image.js'
    ] = `import logo from './logo.png'; export function image() { return logo }`
    modules['utils/logo.png'] = `export default '/static/logo.png'`
    const { names } = await build()
    expect(names).toContain('common/vendor.js')
    expect(names).toContain('utils/image.js')
    expect(names).toContain('common/assets.js')
    expect(names).not.toContain('pkgA/utils/image.js')
  })

  test('keeps dependencies of external vendor modules in main', async () => {
    modules[pageA] = `export { read } from '../external-lib/index.js'`
    modules[
      '../external-lib/index.js'
    ] = `import value from './value.json'; export function read() { return value }`
    modules[
      '../external-lib/value.json'
    ] = `import { value } from '../${path.basename(
      inputDir
    )}/utils/value.ts'; export default { value }`
    const { names } = await build()
    expect(names).toContain('common/vendor.js')
    expect(names).toContain('utils/value.js')
  })

  test('retains dependencies in a subpackage-local vendor chunk', async () => {
    modules[pageA] = `export { logo } from './pkgA/page.js'`
    modules[
      'pkgA/page.js'
    ] = `export { logo } from './node_modules/image-lib/index.js'`
    modules[
      'pkgA/node_modules/image-lib/index.js'
    ] = `import image from './logo.png'; export function logo() { return image }`
    modules[
      'pkgA/node_modules/image-lib/logo.png'
    ] = `export default '/static/logo.png'`
    const { names } = await build()
    expect(names).toContain('pkgA/common/vendor.js')
    expect(names).toContain('pkgA/common/assets.js')
    expect(names).not.toContain('common/assets.js')
  })
  test('does not pin dependencies of erased npm re-export modules to main', async () => {
    modules[pageA] = `export { logo } from './node_modules/image-lib/index.js'`
    modules[
      'node_modules/image-lib/index.js'
    ] = `export { default as logo } from './logo.png'`
    modules[
      'node_modules/image-lib/logo.png'
    ] = `export default '/static/logo.png'`
    const { names } = await build()
    expect(names).toContain('pkgA/common/assets.js')
    expect(names).not.toContain('common/vendor.js')
  })
  test.each([
    'data.json',
    'package.json',
    'page-meta.json',
    'pages.json',
    'manifest.json',
  ])(
    'keeps shared %s out of relocated subpackage helpers',
    async (filename) => {
      modules[
        'main.ts'
      ] += `import data from './${filename}'; globalThis.mainData = data;`
      modules[
        'utils/value.ts'
      ] = `import data from '../${filename}'; export const value = () => data.value;`
      modules[filename] = `const data = { value: 42 }; export default data;`
      const { chunks, names } = await build()
      expect(names).toContain('pkgA/utils/value.js')
      expect(names).toContain('common/json.js')
      expect(chunks.find((c) => c.fileName === 'app.js')?.imports).toContain(
        'common/json.js'
      )
      expect(
        chunks.find((c) => c.fileName === 'pkgA/utils/value.js')?.imports
      ).toContain('common/json.js')
    }
  )

  test('does not include JSON files that are not runtime imports', async () => {
    modules['package.json'] = `export default { private: true }`
    modules['page-meta.json'] = `export default { title: 'Example' }`
    const { chunks } = await build()
    const ids = chunks.flatMap((chunk) => Object.keys(chunk.modules))
    expect(ids).not.toContain(path.join(inputDir, 'package.json'))
    expect(ids).not.toContain(path.join(inputDir, 'page-meta.json'))
  })

  test('keeps JSON shared by two subpackages in main', async () => {
    modules[
      'utils/value.ts'
    ] = `import data from '../data.json'; export const value = () => data.value;`
    modules[
      pageB
    ] = `import data from './data.json'; export const value = () => data.value;`
    modules['data.json'] = `const data = { value: 42 }; export default data;`
    const { names } = await build()
    expect(names).toContain('common/json.js')
    expect(names).not.toContain('pkgA/common/json.js')
  })

  test('places private JSON in its consuming subpackage', async () => {
    modules[
      'utils/value.ts'
    ] = `import data from '../data.json'; export const value = () => data.value;`
    modules['data.json'] = `const data = { value: 42 }; export default data;`
    const { names } = await build()
    expect(names).toContain('pkgA/common/json.js')
    expect(names).not.toContain('common/json.js')
  })
  test.each([false, true])(
    'initializes vendor consumers of JSON (runtime import: %s)',
    async (usesRuntime) => {
      modules['main.ts'] +=
        "export { answer } from './node_modules/lib/index.js'"
      modules['node_modules/lib/index.js'] =
        "import { value } from '../../utils/helper.ts'; export const answer = value + 1"
      modules['utils/helper.ts'] =
        "import data from '../data.json'; export const value = data.value"
      modules['data.json'] = usesRuntime
        ? "import { UTSJSONObject } from './node_modules/runtime/index.js'; export default new UTSJSONObject({ value: 41 })"
        : 'export default { value: 41 }'
      modules['node_modules/runtime/index.js'] =
        'export class UTSJSONObject { constructor(obj) { Object.assign(this, obj) } }'
      const { chunks } = await build()
      expect(evaluateChunks(chunks, "require('./app.js').answer")).toBe('42')
    }
  )

  test('keeps a page named common/json at its configured path', async () => {
    const name = 'pkgA/common/json'
    const entry = virtualPagePath(name + '.vue')
    addMiniProgramPageJson(name, {})
    modules[pageA] += `; export const load = () => import(${JSON.stringify(
      entry
    )})`
    modules[entry] = "export const label = 'entry'"
    modules['utils/value.ts'] =
      "import data from '../data.json'; export const value = data.value"
    modules['data.json'] = 'export default {value: 42}'
    const { chunks } = await build()
    expect(chunks.find((c) => c.facadeModuleId === entry)?.fileName).toBe(
      name + '.js'
    )
    expect(
      chunks.find((c) => path.join(inputDir, 'data.json') in c.modules)
        ?.fileName
    ).toBe(name + '-helper.js')
  })

  test.each(['page', 'component'])(
    'preserves the %s script when a relocated helper has the same name',
    async (kind) => {
      const name = 'pkgA/utils/value'
      const entry =
        kind === 'page'
          ? virtualPagePath(name + '.vue')
          : virtualComponentPath(name + '.vue')
      if (kind === 'page') addMiniProgramPageJson(name, {})
      else addMiniProgramComponentJson(name, { component: true })
      modules[pageA] += `; export const load = () => import(${JSON.stringify(
        entry
      )})`
      modules[entry] = "export const label = 'entry'"
      const { chunks } = await build()
      expect(chunks.find((c) => c.facadeModuleId === entry)?.fileName).toBe(
        name + '.js'
      )
      const helper = chunks.find(
        (c) => path.join(inputDir, 'utils/value.ts') in c.modules
      )!
      expect(helper.fileName).toBe(name + '-helper.js')
      expect(chunks.find((c) => c.facadeModuleId === pageA)?.imports).toContain(
        helper.fileName
      )
    }
  )

  function evaluateChunks(chunks: OutputChunk[], expression: string) {
    for (const chunk of chunks) {
      const file = path.join(inputDir, chunk.fileName)
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, chunk.code)
    }
    return execFileSync(
      process.execPath,
      ['-p', `globalThis.registerMiniProgram = () => {}; ${expression}`],
      // node -p 会在强制彩色输出时给数字和布尔值添加 ANSI 转义序列。
      {
        cwd: inputDir,
        encoding: 'utf8',
        env: { ...process.env, FORCE_COLOR: '0' },
      }
    ).trim()
  }

  test.each([
    ['utils/value', 'utils/value'],
    // Rollup 默认会将输出文件名中的方括号替换为下划线。
    ['utils/中文 [value](x)', 'utils/中文 _value_(x)'],
  ])(
    'does not create a chunk cycle when relocating %s',
    async (name, outputName) => {
      modules[pageA] = `export { value } from './pkgA/${name}.ts'`
      modules[`pkgA/${name}.ts`] =
        "import { answer } from '../bridge.ts'; export const value = answer + 1"
      modules[
        'pkgA/bridge.ts'
      ] = `import { data } from '../${name}.ts'; export const answer = data.value`
      modules[`${name}.ts`] = 'export const data = { value: 41 }'
      const { chunks } = await build()
      expect(evaluateChunks(chunks, "require('./pkgA/index.js').value")).toBe(
        '42'
      )
      expect(
        chunks.find((c) => path.join(inputDir, `${name}.ts`) in c.modules)
          ?.fileName
      ).toBe(`pkgA/${outputName}-helper.js`)
      expect(
        chunks.find((c) => path.join(inputDir, `pkgA/${name}.ts`) in c.modules)
          ?.fileName
      ).toBe(`pkgA/${outputName}.js`)
    }
  )

  test('does not eagerly initialize a lazy helper with a colliding name', async () => {
    modules[pageA] =
      "export { value } from './utils/value.ts'; export const load = () => import('./pkgA/utils/value.ts')"
    modules['pkgA/utils/value.ts'] =
      'globalThis.lazyHelperInitialized = true; export const other = 7'
    const { chunks } = await build()
    expect(
      evaluateChunks(
        chunks,
        "require('./pkgA/index.js'); Boolean(globalThis.lazyHelperInitialized)"
      )
    ).toBe('false')
  })

  test('keeps the renamed dynamic helper facade in its consuming subpackage', async () => {
    modules[pageA] =
      "export const load = () => import('./utils/value.ts'); export { other } from './pkgA/utils/value.ts'"
    modules['pkgA/utils/value.ts'] = 'export const other = 7'
    const { chunks } = await build()
    const helper = chunks.find(
      (c) => path.join(inputDir, 'utils/value.ts') in c.modules
    )!
    expect(helper.fileName).toBe('pkgA/utils/value-helper.js')
    expect(
      chunks.find((c) => c.facadeModuleId === pageA)?.dynamicImports
    ).toContain(helper.fileName)
    expect(Object.keys(helper.modules)).not.toContain(
      path.join(inputDir, 'pkgA/utils/value.ts')
    )
  })

  test('reserves existing and relocated helper names before assigning suffixes', async () => {
    const files = [
      'utils/value.ts',
      'pkgA/utils/value.ts',
      'utils/value-helper.ts',
      'pkgA/utils/value-helper.ts',
    ]
    files.forEach((file, index) => {
      modules[file] = `export const value = ${index + 1}`
    })
    function setImports(files: string[]) {
      modules[pageA] = files
        .map(
          (file, index) => `export { value as value${index} } from './${file}'`
        )
        .join(';')
    }
    function getNames(chunks: OutputChunk[]) {
      return files.map(
        (file) =>
          chunks.find((c) => path.join(inputDir, file) in c.modules)!.fileName
      )
    }
    setImports(files)
    const first = await build()
    const names = getNames(first.chunks)
    expect(new Set(names).size).toBe(files.length)
    expect(names[1]).toBe('pkgA/utils/value.js')
    expect(names[3]).toBe('pkgA/utils/value-helper.js')
    expect(
      evaluateChunks(
        first.chunks,
        "Object.values(require('./pkgA/index.js')).reduce((sum, value) => sum + value, 0)"
      )
    ).toBe('10')
    setImports([...files].reverse())
    modules = Object.fromEntries(Object.entries(modules).reverse())
    expect(getNames((await build()).chunks)).toEqual(names)
  })

  test('recomputes name reservations for repeated builds with the same output options', async () => {
    const options = createBuildOptions(inputDir, 'mp-weixin')
    expect((await build(options)).names).toContain('pkgA/utils/value.js')
    modules[pageA] += "; export { other } from './pkgA/utils/value.ts'"
    modules['pkgA/utils/value.ts'] = 'export const other = 7'
    expect((await build(options)).names).toContain('pkgA/utils/value-helper.js')
    modules[pageA] = "export { value } from './utils/value.ts'"
    delete modules['pkgA/utils/value.ts']
    const { names } = await build(options)
    expect(names).toContain('pkgA/utils/value.js')
    expect(names).not.toContain('pkgA/utils/value-helper.js')
  })

  test('reserves generated data chunks when relocating project helpers', async () => {
    modules[pageA] = "export { value } from './common/json.ts'"
    modules['common/json.ts'] =
      "import data from '../data.json'; export const value = data.value"
    modules['data.json'] = 'export default { value: 42 }'
    const { chunks } = await build()
    const dataChunk = chunks.find(
      (c) => path.join(inputDir, 'data.json') in c.modules
    )!
    const helperChunk = chunks.find(
      (c) => path.join(inputDir, 'common/json.ts') in c.modules
    )!
    expect(dataChunk.fileName).toBe('pkgA/common/json.js')
    expect(helperChunk.fileName).toBe('pkgA/common/json-helper.js')
    expect(evaluateChunks(chunks, "require('./pkgA/index.js').value")).toBe(
      '42'
    )
  })

  test.each([false, true])(
    'keeps generated JSON separate from a main package helper (runtime import: %s)',
    async (usesRuntime) => {
      modules['main.ts'] += "export { value } from './common/json.ts'"
      modules['common/json.ts'] =
        "import { answer } from '../node_modules/lib/index.js'; export const value = answer + 1"
      modules['node_modules/lib/index.js'] =
        "import data from '../../data.json'; export const answer = data.value"
      modules['data.json'] = usesRuntime
        ? "import { UTSJSONObject } from './node_modules/runtime/index.js'; export default new UTSJSONObject({ value: 41 })"
        : 'export default { value: 41 }'
      modules['node_modules/runtime/index.js'] =
        'export class UTSJSONObject { constructor(obj) { Object.assign(this, obj) } }'
      const { chunks } = await build()
      expect(evaluateChunks(chunks, "require('./app.js').value")).toBe('42')
      const dataChunk = chunks.find(
        (c) => path.join(inputDir, 'data.json') in c.modules
      )!
      const helperChunk = chunks.find(
        (c) => path.join(inputDir, 'common/json.ts') in c.modules
      )!
      expect(helperChunk.fileName).toBe('common/json.js')
      expect(dataChunk.fileName).toBe('common/json-helper.js')
      if (usesRuntime) {
        expect(Object.keys(dataChunk.modules)).toContain(
          path.join(inputDir, 'node_modules/runtime/index.js')
        )
      }
    }
  )
})
