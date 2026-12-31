import { readFileSync } from 'fs'
import { runInNewContext } from 'vm'
import sjs from '../lib/filters/uniView.esm.js'

// 微信 WXS 不支持调用 Number，避免 Node 的内置函数掩盖此类错误。
const wxs = { exports: {} as Pick<typeof sjs, 'hs'> }
runInNewContext(
  readFileSync(require.resolve('../lib/filters/uniView.cjs.js'), 'utf8'),
  { module: wxs, Number: undefined }
)

describe.each([
  { lang: 'WXS', hs: wxs.exports.hs },
  { lang: 'SJS', hs: sjs.hs },
])('uniView $lang hit-slop', ({ hs }) => {
  test('数字和数字字符串生成相同的四边偏移', () => {
    const inset = '--uni-hit-slop-inset:-1.5px -1.5px -1.5px -1.5px'
    expect(hs(1.5)).toBe(inset)
    expect(hs('1.5')).toBe(inset)
  })

  test('对象按上右下左输出，缺失或无效的边取零', () => {
    expect(hs({ top: 10, right: Infinity, left: 5 })).toBe(
      '--uni-hit-slop-inset:-10px 0px 0px -5px'
    )
  })

  test('零和无效值不生成样式', () => {
    for (const value of [0, '0', '', '10px', 'Infinity', null]) {
      expect(hs(value)).toBe('')
    }
  })
})
