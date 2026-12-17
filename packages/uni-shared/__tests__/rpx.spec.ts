import { normalizeRpx } from '../src/rpx'
import { createRpx2Unit, defaultWebVaporRpx2Unit } from '../src/dom/style'

describe('Web Vapor rpx 样式转换', () => {
  test.each([
    ['750rpx', '100vw'],
    ['375upx', '50vw'],
    ['-10rpx .5upx 0rpx', '-1.33333vw 0.06667vw 0'],
    ['calc(100% - 12.345rpx)', 'calc(100% - 1.646vw)'],
    ['20px 50% 1rem auto', '20px 50% 1rem auto'],
    ['"100rpx" url(/100rpx.png) 75rpx', '"100rpx" url(/100rpx.png) 10vw'],
    ["'32upx' 150upx", "'32upx' 20vw"],
  ])('%s => %s', (input, expected) => {
    expect(normalizeRpx(input)).toBe(expected)
    const { unit, unitRatio, unitPrecision } = defaultWebVaporRpx2Unit
    expect(normalizeRpx(input)).toBe(
      createRpx2Unit(unit, unitRatio, unitPrecision)(input)
    )
  })

  test('重复调用不保留正则状态', () => {
    const inputs = ['75rpx', '75rpx', '16px', '75upx', '75upx', 'flex']
    const expected = ['10vw', '10vw', '16px', '10vw', '10vw', 'flex']
    for (let i = 0; i < 3; i++) {
      expect(inputs.map(normalizeRpx)).toEqual(expected)
    }
  })

  test.each([
    '--gap32rpx',
    '--32rpx',
    '--gap-32upx',
    '--间距32rpx',
    String.raw`--gap\:32rpx`,
    String.raw`--\33 2rpx`,
  ])('保留自定义属性名和引用：%s', (name) => {
    const value = `var(${name}, -32rpx)`
    const expected = `var(${name}, -4.26667vw)`
    expect(normalizeRpx(value)).toBe(expected)
    expect(normalizeRpx(`${name}:32rpx;width:${value}`)).toBe(
      `${name}:4.26667vw;width:${expected}`
    )
  })

  test('保留重复声明、字符串和 URL', () => {
    const style =
      '--gap32rpx:32rpx;width:32rpx;width:var(--gap32rpx);content:"a;32rpx:b";background:url(/32rpx.png)'
    expect(normalizeRpx(style)).toBe(
      '--gap32rpx:4.26667vw;width:4.26667vw;width:var(--gap32rpx);content:"a;32rpx:b";background:url(/32rpx.png)'
    )
    const quoted = 'content:"32rpx";background:url(/64upx.png)'
    expect(normalizeRpx(quoted)).toBe(quoted)
  })
})
