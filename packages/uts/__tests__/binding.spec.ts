import fs from 'fs'
import os from 'os'
import path from 'path'

describe('平台包的编译器版本', () => {
  const previous = process.env.UTS_BINARY_PATH
  let dir: string

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uts 版本[测试](1)-'))
    process.env.UTS_BINARY_PATH = path.join(dir, 'binding.cjs')
    jest.resetModules()
  })

  afterEach(() => {
    if (previous === undefined) {
      delete process.env.UTS_BINARY_PATH
    } else {
      process.env.UTS_BINARY_PATH = previous
    }
    fs.rmSync(dir, { recursive: true, force: true })
  })

  function writeBinding(code: string) {
    fs.writeFileSync(path.join(dir, 'binding.cjs'), code)
  }

  test.each(['', '\uFEFF'])('从相邻清单读取版本（BOM %j）', (bom) => {
    const manifest = path.join(dir, 'package.json')
    const content =
      bom + JSON.stringify({ 'uni-app': { compilerVersion: '5.40' } })
    // Jest 解析模块本身时不支持 BOM，在模拟 binding 加载后再创建清单。
    writeBinding(
      `require('fs').writeFileSync(${JSON.stringify(
        manifest
      )}, ${JSON.stringify(content)})
       exports.initCompilerVersion = v => { exports.version = v }`
    )
    expect(require('../src/binding').default.version).toBe('5.40')
    expect(require('../src').initCompilerVersion).toBeUndefined()
  })

  test.each([undefined, '{}'])(
    '自定义 binding 可使用内置版本（清单 %s）',
    (manifest) => {
      writeBinding(
        'exports.initCompilerVersion = () => { throw Error("不应初始化") }'
      )
      if (manifest !== undefined) {
        fs.writeFileSync(path.join(dir, 'package.json'), manifest)
      }
      expect(
        require('../src/binding').default.initCompilerVersion
      ).toBeDefined()
    }
  )

  test('声明版本时拒绝不支持初始化的旧 binding', () => {
    writeBinding('exports.legacy = true')
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      '{"uni-app":{"compilerVersion":"5.42"}}'
    )
    expect(() => require('../src/binding')).toThrow(
      /5\.42.*不支持 initCompilerVersion/
    )
  })

  test.each(['{"uni-app":{"compilerVersion":null}}', '{invalid'])(
    '自定义 binding 的清单错误仍会报错：%s',
    (manifest) => {
      writeBinding('exports.initCompilerVersion = () => {}')
      fs.writeFileSync(path.join(dir, 'package.json'), manifest)
      expect(() => require('../src/binding')).toThrow()
    }
  )

  test('兼容使用内置版本的旧 binding', () => {
    writeBinding('exports.legacy = true')
    expect(require('../src/binding').default.legacy).toBe(true)
  })
})
