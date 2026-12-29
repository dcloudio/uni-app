import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { Module, createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { build, createServer, normalizePath } from 'vite'

// 预先展开 Windows 临时目录的 8.3 短路径，避免 Vite 切换到原生 realpath 后路径不一致。
const inputDir = fs.realpathSync.native(process.argv[2])
const scenario = process.argv[3]
const file = path.join(inputDir, 'uni.scss')
const filename = fileURLToPath(
  new URL('../../src/config/css.ts', import.meta.url)
)
const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    esModuleInterop: true,
  },
}).outputText
const compiled = new Module(filename)
const require = createRequire(filename)
const extraFs = require('fs-extra')
let reads = 0
// 独立进程运行真实 Vite，只隔离无关的公共包初始化，避免依赖预先构建的 dist。
compiled.require = (id) => {
  if (id === '@dcloudio/uni-cli-shared')
    return {
      normalizePath,
      shouldUseHighResolutionSourceMap: () => false,
      preCss: () => {
        throw new Error('此集成用例不包含条件编译')
      },
    }
  if (id === 'fs-extra')
    return {
      ...extraFs,
      readFileSync(filename, ...args) {
        if (filename === file) reads++
        return extraFs.readFileSync(filename, ...args)
      },
    }
  return require(id)
}
compiled._compile(source, filename)
const { createCss, createCssHooks } = compiled.exports
const config = {
  root: inputDir,
  configFile: false,
  logLevel: 'silent',
  plugins: [
    {
      name: 'uni',
      config: () => ({ css: createCss() }),
      ...createCssHooks(inputDir),
    },
  ],
}
const styles = ['first', 'second']
for (const name of styles) {
  fs.writeFileSync(
    path.join(inputDir, name + '.scss'),
    '$color: black !default; .' + name + ' { color: $color; }'
  )
}
if (scenario !== 'build-create') {
  fs.writeFileSync(
    file,
    scenario === 'build-recover' ? '$color: $missing;' : '$color: red;'
  )
}
const timeout = setTimeout(() => {
  throw new Error(`超时：${scenario}`)
}, 15000)
try {
  if (scenario === 'dev') await dev()
  else await watchBuild()
} finally {
  clearTimeout(timeout)
}

async function dev() {
  const server = await createServer({
    ...config,
    server: {
      middlewareMode: true,
      fs: { allow: [inputDir] },
      watch: { usePolling: true, interval: 20 },
    },
  })
  try {
    for (const name of styles)
      assert.match(
        (await server.transformRequest(`/${name}.scss`)).code,
        /color: red/
      )
    assert.equal(reads, 1)
    if (!server.watcher._readyEmitted)
      await new Promise((resolve) => server.watcher.once('ready', resolve))
    for (const [color, expectedReads] of [
      ['blue', 2],
      [null, 2],
      ['green', 3],
    ]) {
      await new Promise((resolve) => {
        server.ws.send = (payload) => {
          assert.notEqual(payload.type, 'full-reload')
          if (payload.type === 'update') {
            assert.deepEqual(
              payload.updates.map((update) => update.path).sort(),
              styles.map((name) => `/${name}.scss`).sort()
            )
            resolve()
          }
        }
        if (color) fs.writeFileSync(file, `$color: ${color};`)
        else fs.unlinkSync(file)
      })
      for (const name of styles)
        assert.match(
          (await server.transformRequest(`/${name}.scss`)).code,
          new RegExp(`color: ${color || 'black'}`)
        )
      assert.equal(reads, expectedReads)
    }
  } finally {
    await server.close()
  }
}

async function watchBuild() {
  fs.writeFileSync(
    path.join(inputDir, 'entry.js'),
    styles.map((name) => `import './${name}.scss'`).join('\n')
  )
  const recovering = scenario === 'build-recover'
  const colors = recovering
    ? ['blue']
    : [scenario === 'build-create' ? 'black' : 'red', 'blue', 'black', 'green']
  const expectedReads = recovering
    ? [2]
    : scenario === 'build-create'
    ? [0, 1, 1, 2]
    : [1, 2, 2, 3]
  const watcher = await build({
    ...config,
    build: {
      watch: { chokidar: { usePolling: true, interval: 20 } },
      minify: false,
      rollupOptions: { input: path.join(inputDir, 'entry.js') },
    },
  })
  try {
    await new Promise((resolve, reject) => {
      let stage = 0
      let recovered = false
      watcher.on('event', (event) => {
        try {
          if (event.code === 'ERROR') {
            if (!recovering || recovered) throw event.error
            assert.match(event.error.message, /Undefined variable/)
            recovered = true
            setTimeout(() => fs.writeFileSync(file, '$color: blue;'), 100)
          }
          if (event.code !== 'BUNDLE_END') return
          const assetsDir = path.join(inputDir, 'dist/assets')
          const cssFile = fs
            .readdirSync(assetsDir)
            .find((name) => name.endsWith('.css'))
          const css = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8')
          for (const name of styles)
            assert.match(
              css,
              new RegExp(`\\.${name}\\s*\\{\\s*color: ${colors[stage]}`)
            )
          assert.equal(reads, expectedReads[stage])
          if (++stage === colors.length) resolve()
          else
            setTimeout(() => {
              if (colors[stage] === 'black') fs.unlinkSync(file)
              else fs.writeFileSync(file, `$color: ${colors[stage]};`)
            }, 100)
        } catch (error) {
          reject(error)
        }
      })
    })
  } finally {
    await watcher.close()
  }
}
