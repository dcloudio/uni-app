const fs = require('node:fs')
const path = require('node:path')
const { gzipSync } = require('node:zlib')

// 报告和快照始终使用仓库相对路径，读取文件时才转换为系统路径。
const webFiles = ['dist', 'dist-vapor'].flatMap((dir) => [
  `packages/size-check/${dir}/size-check.es.js`,
  `packages/size-check/${dir}/style.css`,
])
const ciFiles = [
  ...webFiles,
  'packages/uni-app/dist/uni-app.es.js',
  'packages/uni-h5-vue/dist/vue.runtime.esm.js',
  'packages/uni-mp-vue/dist/vue.runtime.esm.js',
  ...[
    'mp-alipay',
    'mp-baidu',
    'mp-qq',
    'mp-toutiao',
    'mp-weixin',
    'quickapp-webview',
  ].flatMap((platform) => [
    `packages/uni-${platform}/dist/uni.api.esm.js`,
    `packages/uni-${platform}/dist/uni.mp.esm.js`,
  ]),
]

function measure(root, files) {
  const sizes = {}
  for (const file of files) {
    const content = fs.readFileSync(path.join(root, file))
    if (!content.length) throw new Error(`体积检查产物为空：${file}`)
    sizes[file] = gzipSync(content).length
  }
  return sizes
}

function readJson(file) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
}

function compare(base, current, limits = {}, previousLimits = {}) {
  return Object.keys(current)
    .map((file) => {
      const before = base[file]
      const after = current[file]
      const delta = before == null ? null : after - before
      let status = ''
      if (file.endsWith('.js') && delta >= 1024) {
        status = '警告'
        if (delta >= 3072) {
          // 仅本次变更新增或调整的上限有效，避免历史豁免掩盖新的增长。
          const limit = limits[file]
          status =
            Number.isSafeInteger(limit) &&
            limit !== previousLimits[file] &&
            after <= limit
              ? '已确认'
              : '超限'
        }
      }
      return { file, before, after, delta, status }
    })
    .sort((a, b) => b.delta - a.delta)
}

function report(rows, baseline) {
  const kib = (bytes) => (bytes / 1024).toFixed(2)
  const lines = [
    '## Size report',
    '',
    baseline
      ? `Gzip 对比基准：${baseline}`
      : '首次记录 Gzip 体积，暂无对比基准。',
    '',
    '| 产物 | 基准 KiB | 当前 KiB | 增量 KiB | 变化 | 结果 |',
    '| --- | ---: | ---: | ---: | ---: | --- |',
  ]
  for (const { file, before, after, delta, status } of rows) {
    const sign = delta > 0 ? '+' : ''
    const change = before
      ? sign + ((delta / before) * 100).toFixed(2) + '%'
      : '-'
    lines.push(
      `| ${file} | ${before ? kib(before) : '-'} | ${kib(after)} | ${
        delta == null ? '-' : sign + kib(delta)
      } | ${change} | ${status} |`
    )
  }
  return lines.join('\n') + '\n'
}

function runLocal(root) {
  const snapshot = path.join(root, 'node_modules/.cache/size-check.json')
  const base = readJson(snapshot)
  const current = measure(root, webFiles)
  console.log(
    report(compare(base, current), Object.keys(base).length && '上次本地构建')
  )
  fs.mkdirSync(path.dirname(snapshot), { recursive: true })
  fs.writeFileSync(snapshot, JSON.stringify(current))
}

function runCI(root, baseRoot) {
  const { BASE_SHA, GITHUB_STEP_SUMMARY, GITHUB_OUTPUT, RUNNER_TEMP } =
    process.env
  if (!BASE_SHA) throw new Error('缺少体积对比基准提交')
  const firstPush = /^0{40}$/.test(BASE_SHA)
  const limitsFile = 'packages/size-check/accepted-sizes.json'
  const rows = compare(
    firstPush ? {} : measure(baseRoot, ciFiles),
    measure(root, ciFiles),
    readJson(path.join(root, limitsFile)),
    readJson(path.join(baseRoot, limitsFile))
  )
  const markdown = report(rows, !firstPush && BASE_SHA)
  console.log(markdown)
  fs.appendFileSync(GITHUB_STEP_SUMMARY, markdown)
  fs.writeFileSync(path.join(RUNNER_TEMP, 'size-report.md'), markdown)
  const exceeded = rows.some(({ status }) => status === '超限')
  fs.appendFileSync(
    GITHUB_OUTPUT,
    `report<<SIZE_END\n${markdown}SIZE_END\nresult=${
      exceeded ? 'exceeded' : 'passed'
    }\n`
  )
  for (const { file, delta, after, status } of rows) {
    if (status !== '超限' && status !== '警告') continue
    console.log(
      `::warning::${file} Gzip 增长 ${delta} 字节，当前 ${after} 字节（${status}）`
    )
  }
}

if (require.main === module) {
  const root = process.cwd()
  if (process.argv[2]) runCI(root, path.resolve(process.argv[2]))
  else runLocal(root)
}

module.exports = { compare, report, measure, ciFiles }
