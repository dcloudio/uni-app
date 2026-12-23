import {
  createVueRuntimeOptions,
  getExternalClassProps,
} from '../src/runtime/externalClasses'
import uniView from '../../uni-mp-vite/lib/filters/uniView.esm.js'

describe('mp-alipay: externalClass runtime', () => {
  test('原生保留声明但 Vue 运行时不启用通用 externalClass 归一化', () => {
    const vueOptions = { externalClasses: ['box-class'] }
    const runtimeOptions = createVueRuntimeOptions(
      vueOptions,
      vueOptions.externalClasses
    )

    expect(runtimeOptions).not.toBe(vueOptions)
    expect(runtimeOptions.externalClasses).toBeUndefined()
    expect(vueOptions.externalClasses).toEqual(['box-class'])
    expect(createVueRuntimeOptions(vueOptions, [])).toBe(vueOptions)
  })

  test('从支付宝原生 props 提取 externalClass 真实值', () => {
    expect(
      getExternalClassProps(
        {
          boxClass: '-a-foo -p-foo',
          normalProp: 'normal',
        },
        ['box-class']
      )
    ).toEqual({ boxClass: '-a-foo -p-foo' })
  })

  test('兼容短横线属性名且优先使用 Vue 驼峰属性名', () => {
    expect(
      getExternalClassProps(
        {
          'box-class': '-p-kebab',
          boxClass: '-p-camel',
        },
        ['box-class']
      )
    ).toEqual({ boxClass: '-p-camel' })
    expect(
      getExternalClassProps({ 'box-class': '-p-kebab' }, ['box-class'])
    ).toEqual({ boxClass: '-p-kebab' })
  })

  test('未声明或原生 props 不存在时不补充属性', () => {
    expect(getExternalClassProps({}, ['box-class'])).toEqual({})
    expect(getExternalClassProps({ boxClass: '-p-foo' })).toBeUndefined()
  })

  test('空值和非组件来源的值保持不变', () => {
    for (const boxClass of ['', null, undefined, 'raw', '-a-foo -p-foo']) {
      expect(getExternalClassProps({ boxClass }, ['box-class'])).toStrictEqual({
        boxClass,
      })
    }
  })

  test('同名样式按各自声明交给支付宝，不改写原生属性', () => {
    const native = Object.freeze({
      boxClass: '-c-green',
      'alt-class': '-c-green -c-large',
    })
    const props = getExternalClassProps(native, ['box-class', 'alt-class'])!
    expect(props).toEqual({
      boxClass: '-c--c-green -c-:box-class',
      altClass: '-c--c-green -c--c-large -c-:alt-class',
    })
    expect(uniView.c(props.boxClass, 4)).toBe('box-class')
    expect(uniView.c(props.altClass, 4)).toBe('alt-class')
  })

  test('保留 App 和页面前缀，拼接局部和虚拟宿主 class 时去重', () => {
    const boxClass = uniView.c('green', 7, 0)
    const props = getExternalClassProps({ boxClass }, ['box-class'])!
    expect(props.boxClass).toBe('-a-green -p-green -c--c-green -c-:box-class')
    const ahc = 'active -c-active'
    expect(uniView.c(`active ${props.boxClass} ${ahc}`, 4)).toBe(
      'active -c-active -a-green -p-green box-class'
    )
    expect(uniView.h(props.boxClass, 4)).toBe('-a-green -p-green box-class')
    expect(uniView.h('none', 4)).toBe('none')
  })

  test('app 隔离下普通 c- 开头的类名不会被当作转发标识', () => {
    const boxClass = uniView.c('c-green', 5, 0)
    expect(boxClass).toBe('-a-c-green -c-c-green')
    expect(uniView.c(boxClass, 5)).toBe(boxClass)
    const props = getExternalClassProps({ boxClass }, ['box-class'])!
    expect(uniView.c(props.boxClass, 5)).toBe('-a-c-green box-class')
  })

  test('转发时忽略上级声明和多余空白，保留普通短横线类名', () => {
    const props = getExternalClassProps(
      { 'box-class': ' box-class\t-c--c-green\n  -c--custom ' },
      ['box-class']
    )!
    expect(props.boxClass).toBe('-c--c-green -c--c--custom -c-:box-class')
    expect(uniView.c('-c--custom ' + props.boxClass, 4)).toBe(
      '-c--custom box-class'
    )
  })

  test('多级转发保留类名变化和追加样式，标识不随层级增长', () => {
    for (const color of ['green', 'blue']) {
      const boxClass = uniView.c(color, 4, 0)
      const props = getExternalClassProps({ boxClass }, ['box-class'])!
      let uClass = uniView.c(`${props.boxClass} local`, 4, 0)
      expect(uClass).toBe(`-c--c-${color} box-class -c-local`)
      for (let i = 0; i < 3; i++) {
        const child = getExternalClassProps({ uClass }, ['u-class'])!
        expect(child.uClass).toBe(`-c--c-${color} -c--c-local -c-:u-class`)
        expect(uniView.c(child.uClass, 4)).toBe('u-class')
        uClass = uniView.c(child.uClass, 4, 0)
        expect(uClass).toBe(`-c--c-${color} -c--c-local u-class`)
      }
    }
  })
})
