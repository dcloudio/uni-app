import fs from 'fs-extra'
import os from 'os'
import path from 'path'
import { rollup } from 'rollup'
import {
  addMiniProgramComponentPackageRoot,
  findUsingComponents,
  normalizePath,
  resetMiniProgramJsonFiles,
  resolveMiniProgramComponentPackageRoot,
} from '@dcloudio/uni-cli-shared'
import { findCloudEncryptUniModules } from '../../uni-cli-shared/src/uni_modules.cloud'
import { createConfigResolved } from '../src/plugin/configResolved'
import { uniEntryPlugin, virtualComponentPath } from '../src/plugins/entry'
import { uniUsingComponentsPlugin } from '../src/plugins/usingComponents'

const env = process.env
const base = 'uni_modules/ui/components'
const component = (name: string) => `${base}/${name}/${name}`
let inputDir: string

beforeEach(() => {
  inputDir = fs.mkdtempSync(path.join(os.tmpdir(), '组件 [1] (mp)-'))
  process.env = {
    ...env,
    UNI_INPUT_DIR: inputDir,
    UNI_PLATFORM: 'mp-weixin',
    UNI_APP_X: 'true',
  }
  fs.outputJsonSync(path.join(inputDir, 'manifest.json'), {})
})

afterEach(() => {
  process.env = env
  resetMiniProgramJsonFiles()
  fs.removeSync(inputDir)
  findCloudEncryptUniModules('mp-weixin', inputDir)
})

function entry() {
  return uniEntryPlugin({
    global: 'wx',
    template: { extname: '.wxml' },
    style: { extname: '.wxss' },
  } as any)
}

test('云编译时循环注册的组件保留延迟取值，且不产生共享分块', async () => {
  process.env.UNI_COMPILE_TARGET = 'uni_modules'
  const file = (name: string) =>
    normalizePath(path.join(inputDir, component(name) + '.uvue'))
  const id = (name: string) => virtualComponentPath(component(name) + '.uvue')
  const main = path.join(inputDir, 'main.js')
  fs.outputFileSync(
    main,
    `export { default as A } from '${id(
      'a'
    )}'; export { default as B } from '${id('b')}'`
  )
  for (const [owner, source] of [
    ['a', '@/' + component('b') + '.uvue'],
    ['b', '../a/a.uvue'],
  ]) {
    fs.outputFileSync(
      file(owner),
      `import Child from '${source}'
      const __BINDING_COMPONENTS__ = '{"child":{"name":"Child","type":"setup"}}'
      export default {Child}`
    )
  }
  const build = await rollup({
    input: main,
    external: (id) => id.startsWith('@/uni_modules/'),
    plugins: [entry(), uniUsingComponentsPlugin()],
    preserveEntrySignatures: 'strict',
    onwarn(warning, warn) {
      if (warning.code !== 'CIRCULAR_DEPENDENCY') warn(warning)
    },
  })
  try {
    const { output } = await build.generate({ format: 'cjs' })
    expect(output).toHaveLength(1)
    expect(findUsingComponents(component('a'))).toEqual({
      child: '/' + component('b'),
    })
    const components: any = {}
    new Function('exports', output[0].code)(components)
    expect(components.A.Child()).toBe(components.B)
    expect(components.B.Child()).toBe(components.A)
  } finally {
    await build.close()
  }
})

test('云编译绝对路径入口也导出延迟取值函数', async () => {
  process.env.UNI_COMPILE_TARGET = 'uni_modules'
  const file = normalizePath(path.join(inputDir, component('panel') + '.uvue'))
  fs.outputFileSync(file, 'export default {}')
  fs.outputFileSync(
    path.join(inputDir, 'main.js'),
    `import { getComponent } from '${virtualComponentPath(
      file
    )}'; console.log(getComponent())`
  )
  const build = await rollup({
    input: path.join(inputDir, 'main.js'),
    plugins: [entry()],
  })
  try {
    const { output } = await build.generate({ format: 'es' })
    expect(output[0].code).toContain('function getComponent()')
  } finally {
    await build.close()
  }
})

test('云编译保留组件脚本导入的样式，不合并静态引用的子组件样式', async () => {
  process.env.UNI_COMPILE_TARGET = 'uni_modules'
  const config = {
    plugins: [{ name: 'vite:css' }, { name: 'vite:css-post' }],
    createResolver: () => jest.fn(),
    build: { minify: false },
  }
  const resolve = createConfigResolved({
    template: {},
    style: { extname: '.wxss' },
  } as any)
  await (resolve as Function)(config)
  const [css, post] = config.plugins as any[]
  css.buildStart()
  post.buildStart()
  await post.transform('.panel {}', 'panel.css')
  await post.transform('.row {}', 'row.css')
  const panel = component('panel') + '.uvue'
  const row = component('row') + '.uvue'
  const script = panel + '?vue&type=script&lang.ts'
  const imports: Record<string, string[]> = {
    [panel]: [script],
    [script]: ['panel.css', virtualComponentPath(row), row],
    [virtualComponentPath(row)]: [row],
    [row]: ['row.css'],
  }
  const getModuleInfo = (id: string) => ({ importedIds: imports[id] })
  await post.renderChunk.call({ getModuleInfo }, '', {
    facadeModuleId: 'uni_modules/ui/index.module.uts',
    modules: { [panel]: {}, [row]: {} },
  })
  const files: Record<string, string> = {}
  await post.generateBundle.call({
    emitFile: ({ fileName, source }: any) => (files[fileName] = source),
  })
  expect(files).toEqual({
    [component('panel') + '.wxss']: '.panel {}',
    [component('row') + '.wxss']: '.row {}',
  })
})

test('本地只引用加密父组件时，补齐同插件内的嵌套组件，共享和循环引用仅生成一次', async () => {
  const cache = path.join(inputDir, 'cache')
  process.env.UNI_MODULES_ENCRYPT_CACHE_DIR = cache
  const files = {
    panel: {
      row: '../row/row',
      label: '/' + component('label'),
      native: 'plugin://ui/native',
      other: '../../../other/components/foo/foo',
    },
    row: { label: '../label/label' },
    label: { panel: '../panel/panel' },
    unused: {},
  }
  for (const [name, usingComponents] of Object.entries(files)) {
    const file = component(name)
    fs.outputFileSync(
      path.join(inputDir, file + (name === 'row' ? '.vue' : '.uvue')),
      ''
    )
    fs.outputJsonSync(path.join(cache, file + '.json'), {
      component: true,
      usingComponents,
    })
    for (const ext of ['.wxss', '.wxml']) {
      fs.outputFileSync(path.join(cache, file + ext), name)
    }
  }
  fs.outputFileSync(
    path.join(inputDir, 'uni_modules/other/components/foo/foo.uvue'),
    ''
  )
  fs.outputFileSync(path.join(inputDir, 'uni_modules/ui/encrypt'), '')
  fs.outputJsonSync(path.join(inputDir, 'uni_modules/ui/package.json'), {
    version: '1.0.0',
  })
  findCloudEncryptUniModules('mp-weixin', inputDir)
  const main = path.join(inputDir, 'main.js')
  const panel = normalizePath(path.join(inputDir, component('panel') + '.uvue'))
  addMiniProgramComponentPackageRoot(panel, 'pkg')
  fs.outputFileSync(main, `import('${virtualComponentPath(panel)}')`)
  const build = await rollup({
    input: main,
    external: ['@/uni_modules/ui?uni_helpers'],
    plugins: [entry()],
  })
  try {
    const { output } = await build.generate({
      chunkFileNames: component('panel') + '.js',
    })
    expect(resolveMiniProgramComponentPackageRoot(panel, 'pkg')).toBeUndefined()
    const expected = ['main.js']
    for (const name of ['panel', 'row', 'label']) {
      for (const ext of ['.js', '.json', '.wxml', '.wxss']) {
        expected.push(component(name) + ext)
      }
    }
    expect(output.map((file) => file.fileName).sort()).toEqual(expected.sort())
  } finally {
    await build.close()
  }
})

test.each([
  String.raw`C:\示例 [1] (mp)`,
  String.raw`\\server\share\示例 [1] (mp)`,
])(
  'Windows 工程的组件 ID 保持项目相对路径，跨插件仍动态引入 %s',
  async (root) => {
    const relative = (file: string) =>
      path.win32
        .relative(root, path.win32.join(root, file))
        .split(path.win32.sep)
        .join('/')
    const importer = relative(component('panel') + '.uvue')
    const child = relative(component('row') + '.uvue')
    const other = child.replace('ui/', 'ui-other/')
    const id = virtualComponentPath(child)
    const compile = async (file: string) => {
      const transform = uniUsingComponentsPlugin().transform as Function
      const result = await transform.call(
        { resolve: (id: string) => ({ id }) },
        `import Row from '${file}'`,
        importer
      )
      return result.code
    }
    expect(await compile(child)).toContain(`import('${id}')`)
    process.env.UNI_COMPILE_TARGET = 'ext-api'
    expect(await compile(child)).toContain(`import('${id}')`)
    process.env.UNI_COMPILE_TARGET = 'uni_modules'
    expect(await compile(child)).toContain(`from '${id}'`)
    for (const source of [
      'uni_modules/ui/internal/row.uvue',
      component('row') + '.nvue',
      base + '/other/row.uvue',
      other,
      '@/' + other,
      '@/uni_modules/ui/../../' + other,
    ]) {
      expect(await compile(source)).toContain(
        `import('${virtualComponentPath(source)}')`
      )
    }
  }
)

test('云编译同插件别名无扩展名时也使用静态入口', async () => {
  process.env.UNI_COMPILE_TARGET = 'uni_modules'
  const importer = normalizePath(
    path.join(inputDir, component('panel') + '.uvue')
  )
  const transform = uniUsingComponentsPlugin().transform as Function
  const result = await transform.call(
    {
      resolve: (id: string) => ({
        id:
          (path.isAbsolute(id) ? id : path.resolve(inputDir, id.slice(2))) +
          '.uvue',
      }),
    },
    `import Row from '@/${component('row')}'`,
    importer
  )
  expect(result.code).toContain(
    `from '${virtualComponentPath(component('row') + '.uvue')}'`
  )
  expect(result.code).not.toContain('import(')
})
