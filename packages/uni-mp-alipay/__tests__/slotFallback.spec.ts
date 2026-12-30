import { compile } from '@dcloudio/uni-mp-compiler'
import {
  isMiniProgramNativeTag,
  isMiniProgramUVueNativeTag,
} from '@dcloudio/uni-shared'
import uniView from '../../uni-mp-vite/lib/filters/uniView.esm.js'
import { compilerOptions, miniProgram, options } from '../src/compiler/options'

function compileTemplate(
  template: string,
  isX = true,
  filter: typeof miniProgram.filter = options.template.filter
) {
  let axml = ''
  compile(template, {
    ...compilerOptions,
    mode: 'module',
    filename: isX ? 'foo.uvue' : 'foo.vue',
    inline: true,
    isX,
    isNativeTag: isX ? isMiniProgramUVueNativeTag : isMiniProgramNativeTag,
    miniProgram: {
      ...miniProgram,
      filter,
      emitFile({ source }) {
        axml = source as string
        return ''
      },
    },
  })
  return axml
}

describe('mp-alipay: 作用域插槽与具名插槽后备内容共存', () => {
  const platform = process.env.UNI_PLATFORM
  const scoped = '<slot item="列表项"/>'
  const named = '<slot name="loadmore">默认提示</slot>'
  const outlet = '<slot name="d"/><slot/>'
  const fallback = `<block a:if="{{uV.sNS(uS,'loadmore')}}">${named}</block><block a:else>默认提示</block>`
  const sjs = '<import-sjs name="uV" from="/common/uniView.sjs"/>\n'

  beforeEach(() => {
    process.env.UNI_PLATFORM = 'mp-alipay'
  })
  afterEach(() => {
    if (platform === undefined) {
      Reflect.deleteProperty(process.env, 'UNI_PLATFORM')
    } else {
      process.env.UNI_PLATFORM = platform
    }
  })

  test('仅 uni-app x 在未声明具名槽时直接显示后备内容', () => {
    expect(compileTemplate(scoped + named)).toBe(sjs + outlet + fallback)
    expect(compileTemplate(named + scoped)).toBe(sjs + fallback + outlet)
    expect(compileTemplate(scoped + named, false)).toBe(outlet + named)
  })

  test('父组件的具名槽条件为假时，保留支付宝原生后备内容', () => {
    const parent = compileTemplate(
      '<custom><template #loadmore v-if="false"><text>传入</text></template></custom>'
    )
    expect(parent).toContain(`u-s="{{['loadmore']}}"`)
    expect(parent).toContain(
      `<text a:if="{{false}}" slot="loadmore">传入</text>`
    )
    expect(uniView.sNS(['loadmore'], 'loadmore')).toBe(true)
    expect(compileTemplate(scoped + named)).toContain(
      `<block a:if="{{uV.sNS(uS,'loadmore')}}">${named}</block>`
    )
  })

  test('不影响其他平台或没有作用域插槽出口的组件', () => {
    expect(compileTemplate(named)).toBe(named)
    process.env.UNI_PLATFORM = 'mp-baidu'
    expect(compileTemplate(scoped + named)).toBe(outlet + named)
  })

  test('无法生成 SJS 导入时不引用 uV', () => {
    expect(compileTemplate(scoped + named, true, miniProgram.filter)).toBe(
      outlet + named
    )
  })

  test.each(['uS', 'uV'])(
    '循环变量 %s 遮蔽插槽判断时仅保留该循环内的原生插槽',
    (alias) => {
      const axml = compileTemplate(
        `<view>${scoped}<view v-for="${alias} in list">${named}</view>${named}</view>`
      )
      expect(axml).toContain(`a:for-item="${alias}">${named}</view>${fallback}`)
    }
  )

  test('保留默认槽、动态名称和无后备内容的具名槽', () => {
    expect(
      compileTemplate(
        scoped +
          '<slot>默认</slot><slot :name="name">动态</slot><slot name="header"/>'
      )
    ).toBe(
      outlet +
        '<slot>默认</slot><slot name="{{b}}">动态</slot><slot name="header"/>'
    )
  })

  test('多个具名槽共用一次导入并保留条件与后备内容的循环 key', () => {
    const content =
      '<text a:for="{{c}}" a:for-item="item" a:key="b">{{item.a}}</text>'
    const axml = compileTemplate(
      `<view>${scoped}${named}<slot v-if="ok" name="load-more"><text v-for="item in list" :key="item">{{item}}</text></slot></view>`
    )
    expect(axml.split(sjs)).toHaveLength(2)
    expect(axml).toContain(
      outlet +
        fallback +
        `<block a:if="{{b}}"><block a:if="{{uV.sNS(uS,'load-more')}}"><slot name="load-more">${content}</slot></block><block a:else>${content}</block></block>`
    )
  })

  test('插槽上的循环包含两个分支', () => {
    expect(
      compileTemplate(
        scoped + '<slot v-for="item in list" name="footer">{{item}}</slot>'
      )
    ).toBe(
      sjs +
        outlet +
        `<block a:for="{{b}}" a:for-item="item"><block a:if="{{uV.sNS(uS,'footer')}}"><slot name="footer">{{item.a}}</slot></block><block a:else>{{item.a}}</block></block>`
    )
  })

  test('嵌套时原生分支保留原始插槽，仅缺失分支继续判断内层插槽', () => {
    const wrap = (content: string) => `<view>前${content}后</view>`
    const outer = `<slot name="outer">${wrap(named)}</slot>`
    expect(compileTemplate(`<view>${scoped}${outer}</view>`)).toContain(
      outlet +
        `<block a:if="{{uV.sNS(uS,'outer')}}">${outer}</block>` +
        `<block a:else>${wrap(fallback)}</block>`
    )
  })

  test('深层嵌套时每个具名出口只生成一次判断', () => {
    const depth = 12
    let content = '最内层'
    for (let i = 0; i < depth; i++) {
      content = `<slot name="item${i}">${content}</slot>`
    }
    const axml = compileTemplate(scoped + content)
    expect(axml.match(/uV\.sNS\(/g)).toHaveLength(depth)
    expect(axml.match(/最内层/g)).toHaveLength(depth + 1)
  })

  test('只在声明列表明确缺少目标槽时绕过原生插槽', () => {
    expect(uniView.sNS(undefined, 'loadmore')).toBe(true)
    expect(uniView.sNS([], 'loadmore')).toBe(true)
    expect(uniView.sNS(['d'], 'loadmore')).toBe(false)
    expect(uniView.sNS(['d', null, ['header']], 'loadmore')).toBe(false)
    expect(uniView.sNS(['d', 'loadmore'], 'loadmore')).toBe(true)
    expect(uniView.sNS(['d', ['loadmore']], 'loadmore')).toBe(true)
    expect(uniView.sNS(['loadmore'], 'l')).toBe(false)
  })
})
