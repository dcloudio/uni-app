import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { gzipSync } from 'node:zlib'

const { compare, report, ciFiles } = require('../sizeCheck')

describe('Gzip 体积对比', () => {
  test.each(['C:\\项目 [size] (CI)', '\\\\server\\share\\项目 [size] (CI)'])(
    'Windows 路径只用于读取文件，报告保留相对路径：%s',
    (root) => {
      const file = 'packages/size-check/dist-vapor/size-check.es.js'
      const content = Buffer.from('hello')
      const read = jest.fn().mockReturnValue(content)
      jest.isolateModules(() => {
        jest.doMock('node:path', () => path.win32)
        jest.doMock('node:fs', () => ({ readFileSync: read }))
        try {
          const { measure } = require('../sizeCheck')
          expect(measure(root, [file])).toEqual({
            [file]: gzipSync(content).length,
          })
          expect(read).toHaveBeenCalledWith(
            root + '\\packages\\size-check\\dist-vapor\\size-check.es.js'
          )
        } finally {
          jest.dontMock('node:path')
          jest.dontMock('node:fs')
        }
      })
    }
  )

  test.each([
    [-1024, ''],
    [1023, ''],
    [1024, '警告'],
    [3071, '警告'],
    [3072, '超限'],
  ])('JS 增长 %i 字节时显示「%s」', (delta, status) => {
    expect(compare({ 'a.js': 4096 }, { 'a.js': 4096 + delta })[0].status).toBe(
      status
    )
  })

  test('以上次体积为分母，CSS 仅报告变化，首次记录不计算百分比', () => {
    const rows = compare(
      { 'a.js': 4096, 'b.css': 1024 },
      { 'a.js': 5120, 'b.css': 5120, 'new.js': 5000 }
    )
    expect(rows[0]).toMatchObject({ file: 'b.css', status: '' })
    expect(report(rows, 'base')).toContain('+25.00%')
    expect(report(rows, 'base')).toContain('new.js | - | 4.88 | - | - |')
  })

  test('确认只对当次改动的指定文件和上限生效', () => {
    const base = { 'a.js': 1000, 'b.js': 1000 }
    const current = { 'a.js': 5000, 'b.js': 5000 }
    const limits = { 'a.js': 5000 }
    expect(compare(base, current, limits)).toMatchObject([
      { file: 'a.js', status: '已确认' },
      { file: 'b.js', status: '超限' },
    ])
    expect(compare(base, current, limits, limits)[0].status).toBe('超限')
    expect(compare(base, current, { 'a.js': 4999 })[0].status).toBe('超限')
  })

  test.each([
    ['超限', 5000, 'exceeded'],
    ['警告', 1500, 'passed'],
    ['正常', 100, 'passed'],
    ['产物为空', 0, ''],
  ] as const)('CI %s时区分测量失败与体积判定', (scenario, length, verdict) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), '体积 [size] (CI) '))
    try {
      const env = {
        ...process.env,
        BASE_SHA: 'a'.repeat(40),
        RUNNER_TEMP: root,
        GITHUB_STEP_SUMMARY: path.join(root, 'summary'),
        GITHUB_OUTPUT: path.join(root, 'output'),
      }
      const file = 'packages/size-check/dist-vapor/size-check.es.js'
      const content = randomBytes(length)
      for (const dir of ['base', 'current']) {
        for (const name of ciFiles) {
          const target = path.join(root, dir, name)
          fs.mkdirSync(path.dirname(target), { recursive: true })
          fs.writeFileSync(
            target,
            dir === 'current' && name === file ? content : 'hello'
          )
        }
      }
      const result = spawnSync(
        process.execPath,
        [require.resolve('../sizeCheck'), '../base'],
        {
          cwd: path.join(root, 'current'),
          env,
          encoding: 'utf8',
        }
      )
      const artifact = path.join(root, 'size-report.md')
      if (!verdict) {
        expect(result.status).toBe(1)
        expect(result.stderr).toContain(`体积检查产物为空：${file}`)
        expect(fs.existsSync(artifact)).toBe(false)
        expect(fs.existsSync(env.GITHUB_OUTPUT)).toBe(false)
        return
      }
      expect(result.status).toBe(0)
      expect(result.stdout).not.toContain('::error::')
      if (scenario !== '正常') {
        expect(result.stdout).toContain(`::warning::${file}`)
        expect(result.stdout).toContain(
          `${gzipSync(content).length} 字节（${scenario}）`
        )
      }
      const summary = fs.readFileSync(env.GITHUB_STEP_SUMMARY, 'utf8')
      expect(fs.readFileSync(artifact, 'utf8')).toBe(summary)
      expect(summary).toContain('packages/size-check/dist/style.css')
      expect(summary).not.toContain(root)
      expect(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8')).toBe(
        `report<<SIZE_END\n${summary}SIZE_END\nresult=${verdict}\n`
      )
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  })
})
