import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { Module, createRequire } from 'node:module'
import ts from 'typescript'

const require = createRequire(import.meta.url)
const { normalizePath } = require('vite')
const mode = process.argv[3]
fs.mkdirSync(process.argv[2], { recursive: true })
// 预先展开 Windows 临时目录的 8.3 短路径，避免 Vite 切换到原生 realpath 后路径不一致。
const root = normalizePath(fs.realpathSync.native(process.argv[2]))
const src = root + '/src'
const input = src + '/styles/main.css'
process.env.UNI_PLATFORM = 'h5'
if (mode === 'async') Module.registerHooks = undefined
if (mode === 'preloaded') await import('vite')

// 独立加载本次源码，避免依赖预构建的 dist。异步加载器需要从磁盘读取同一模块。
function compile(name, mocks = {}) {
  const file = new URL('../../src/' + name + '.ts', import.meta.url)
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText
  const filename = root + '/' + path.basename(name) + '.cjs'
  fs.writeFileSync(filename, code)
  const mod = new Module(filename)
  mod.paths = require.resolve.paths('vite')
  mod.require = (id) => mocks[id] || require(id)
  mod._compile(code, filename)
  return mod.exports
}

const { buildByVite } = compile('cli/build', {
  './viteCssPatch': compile('cli/viteCssPatch'),
  './utils': {},
  '@dcloudio/uni-cli-shared': { isNormalCompileTarget: () => true },
})
const { uniStaticPlugin } = compile('configResolved/plugins/static', {
  '../../plugins/copy': { createIgnorePlatformDirs: () => [] },
  '../../utils': { createPublicFileFilter: () => () => false },
  '@dcloudio/uni-cli-shared': {
    cleanUrl: (id) => id.split(/[?#]/)[0],
    normalizePath,
    createIsStaticFile: () => (id) => id.startsWith('static/'),
    isNormalCompileTarget: () => true,
    parseSubpackagesRootOnce: () => [],
  },
})

fs.mkdirSync(src + '/static', { recursive: true })
fs.mkdirSync(path.dirname(input), { recursive: true })
fs.writeFileSync(src + '/static/a.png', 'tiny')
fs.writeFileSync(src + '/static/图 [1](2).svg', '<svg/>')
fs.writeFileSync(src + '/static/big.png', Buffer.alloc(8192))
fs.writeFileSync(src + '/static/test(1).png', 'tiny')
fs.writeFileSync(src + '/other.png', Buffer.alloc(5000, 1))

async function build(
  source,
  {
    base = './',
    alias = [],
    output,
    plugins = [],
    entry = input,
    minify = false,
  } = {}
) {
  fs.writeFileSync(input, source)
  const result = await buildByVite({
    root,
    configFile: false,
    base,
    logLevel: 'silent',
    resolve: { alias },
    css: { postcss: { plugins } },
    build: {
      write: false,
      minify,
      cssMinify: minify,
      rollupOptions: {
        input: entry,
        output,
        preserveEntrySignatures: 'strict',
      },
    },
    plugins: [
      {
        name: 'test',
        configResolved(config) {
          uniStaticPlugin({ inputDir: src, platform: 'h5' }, config)
        },
      },
    ],
  })
  const css = result.output.find((o) => o.fileName.endsWith('.css'))
  const images = result.output.filter((o) => o.fileName.endsWith('.png'))
  return {
    css: css?.source,
    images,
    file: css?.fileName,
    output: result.output,
  }
}

const { css, images } = await build(
  '.a{background:url(../static/big.png),url(../static/a.png?v=1),url(/static/a.png?v=2),url(../other.png)}'
)
if (mode === 'preloaded') {
  assert.match(css, /data:image/)
  assert.equal(images.length, 2)
} else {
  assert.match(css, /\.\.\/static\/big\.png/)
  assert.match(css, /\.\.\/static\/a\.png\?v=1/)
  // CLI 工程根目录没有此文件，未解析的 URL 保留 Vite 原有行为。
  assert.ok(css.includes('url(/static/a.png?v=2)'))
  assert.match(css, /other-.*\.png/)
  assert.deepEqual(
    images.map((i) => i.name),
    ['other.png']
  )
  assert.doesNotMatch(css, /data:|__VITE_PUBLIC_ASSET__/)
  await verifyOutputs()
}

async function verifyOutputs() {
  await assert.rejects(
    build('.a{background:url(images/missing.png)}', {
      alias: [{ find: 'images', replacement: src + '/static' }],
    }),
    /ENOENT.*missing\.png/
  )
  const special = await build('.a{background:url("../static/test(1).png")}', {
    base: '/demo/',
    minify: 'esbuild',
  })
  // 压缩后括号必须由配对引号保护，或在无引号的 URL 中逐个转义。
  assert.match(
    special.css,
    /url\((?:(["'])\/demo\/static\/test\(1\)\.png\1|\/demo\/static\/test\\\(1\\\)\.png)\)/
  )
  assert.equal(special.images.length, 0)

  const html = root + '/index.html'
  fs.writeFileSync(
    html,
    '<style>.a{background:url(./src/static/a.png)}</style>'
  )
  const page = await build('', { entry: html, base: '/demo/' })
  const source = page.output.find((o) => o.fileName === 'index.html').source
  assert.ok(source.includes('url(/demo/static/a.png)'))
  assert.equal(page.images.length, 0)

  // ?inline 导出 CSS 字符串，资源仍由 Vite 按大小内联或输出到 assets。
  const entry = src + '/inline.js'
  fs.writeFileSync(
    entry,
    'import css from "./styles/main.css?inline"; export default css'
  )
  const inline = await build(
    '.a{background:url(../static/a.png),url(../static/big.png)}',
    { entry, minify: 'esbuild' }
  )
  const chunk = inline.output.find((o) => o.type === 'chunk')
  assert.match(chunk.code, /data:image\/png;base64,/)
  assert.deepEqual(
    inline.images.map((image) => image.name),
    ['big.png']
  )

  const calls = []
  const redirected = await build(
    '.a{background:url(/static/a.png),url(img/a.png?theme=dark),url(logo),url("../static/图%20[1](2).svg?v=1%202#ok")}',
    {
      base: '/demo/',
      alias: [
        { find: '/static/a.png', replacement: src + '/other.png' },
        { find: 'logo', replacement: src + '/static/a.png?v=3#ok' },
        {
          find: 'img',
          replacement: src + '/static',
          customResolver(id) {
            calls.push(id)
            return src + '/other.png'
          },
        },
      ],
    }
  )
  assert.deepEqual(calls, [src + '/static/a.png?theme=dark'])
  assert.equal(redirected.css.match(/other-/g)?.length, 2)
  assert.ok(redirected.css.includes('/demo/static/a.png?v=3#ok'))
  assert.ok(
    redirected.css.includes(
      '/demo/static/%E5%9B%BE%20%5B1%5D(2).svg?v=1%202#ok'
    )
  )

  fs.writeFileSync(src + '/main.js', 'import "./styles/main.css"')
  for (const options of [
    { entry: { 'themes/mobile': input } },
    {
      entry: src + '/main.js',
      output: {
        manualChunks: (id) =>
          id.endsWith('.css') ? 'themes/mobile' : undefined,
      },
    },
    { output: { assetFileNames: 'deep/styles/[name][extname]' } },
  ]) {
    const result = await build('.a{background:url(../static/big.png)}', options)
    const url = result.css.match(/url\(["']?([^"')]+)/)[1]
    assert.equal(
      new URL(url, 'https://host/demo/' + result.file).pathname,
      '/demo/static/big.png'
    )
    assert.equal(result.images.length, 0)
  }

  fs.mkdirSync(root + '/static')
  fs.writeFileSync(root + '/static/a.png', 'root')
  fs.mkdirSync(root + '/public/static', { recursive: true })
  fs.writeFileSync(root + '/public/static/big.png', 'public')
  // 相对 base 且 CSS 在根目录时，static 和原生 public 使用同一套 URL 生成逻辑。
  const rootCss = await build(
    '.a{background:url(../static/big.png),url(/static/big.png)}',
    { output: { assetFileNames: '[name][extname]' } }
  )
  const urls = rootCss.css.match(/url\([^)]+\)/g)
  assert.equal(urls.length, 2)
  assert.equal(urls[0], urls[1])
  assert.equal(rootCss.images.length, 0)

  const priority = await build(
    '.a{background:url(/static/a.png),url(/static/big.png);mask:none}',
    {
      base: '/demo/',
      alias: [{ find: '/static/big.png', replacement: src + '/other.png' }],
      plugins: [
        {
          postcssPlugin: 'test',
          Once(root) {
            root.walkDecls('mask', (decl) => {
              decl.value = 'url(../static/a.png)'
            })
          },
        },
      ],
    }
  )
  assert.match(priority.css, /data:image\/png;base64,cm9vdA==/)
  assert.ok(priority.css.includes('mask:url(/demo/static/a.png)'))
  assert.match(priority.css, /\/demo\/static\/big.png/)
}
