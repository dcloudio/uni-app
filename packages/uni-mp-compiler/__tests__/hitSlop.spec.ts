import { compile } from '../src'
import { miniProgram } from './testUtils'

describe('compiler: hit-slop', () => {
  const platform = process.env.UNI_PLATFORM
  let generatedTemplate = ''

  beforeAll(() => {
    process.env.UNI_PLATFORM = 'mp-weixin'
  })

  afterAll(() => {
    process.env.UNI_PLATFORM = platform
  })

  function compileTemplate(sourceTemplate: string) {
    return compile(sourceTemplate, {
      root: '',
      mode: 'module',
      filename: 'foo.vue',
      prefixIdentifiers: true,
      inline: true,
      isX: true,
      miniProgram: {
        ...miniProgram,
        filter: {
          lang: 'wxs',
          setStyle: true,
        },
        emitFile({ source }) {
          generatedTemplate = typeof source === 'string' ? source : ''
          return generatedTemplate
        },
      },
    })
  }

  test('static number', () => {
    compileTemplate('<view hit-slop="10" />')
    expect(generatedTemplate).toContain('hit-slop="10"')
    expect(generatedTemplate).toContain('class="uni-hit-slop"')
    expect(generatedTemplate).toContain(
      "'--uni-hit-slop-inset:-10px -10px -10px -10px'"
    )
  })

  test('static zero does not add hit area styles', () => {
    compileTemplate('<view hit-slop="0" />')
    expect(generatedTemplate).not.toContain('uni-hit-slop')
    expect(generatedTemplate).toContain('hit-slop="0"')
  })

  test('dynamic value', () => {
    const result = compileTemplate('<view :hit-slop="value" :style="style" />')
    expect(generatedTemplate).toContain('hit-slop="{{a}}"')
    expect(generatedTemplate).toContain('class="uni-hit-slop"')
    expect(generatedTemplate).toContain('style="{{')
    expect(generatedTemplate).toContain('uV.hs')
    expect(result.code).not.toContain('_ctx.uV')
  })

  test('dynamic object on text', () => {
    compileTemplate('<text :hit-slop="{ top: 10, right: 20 }" />')
    expect(generatedTemplate).toContain('<text')
    expect(generatedTemplate).toContain('class="uni-hit-slop"')
    expect(generatedTemplate).toContain('uV.hs')
  })

  test('duplicate hit-slop declarations use the generic prop dedupe result', () => {
    compileTemplate('<view hit-slop="10" :hit-slop="value" />')
    expect(generatedTemplate).not.toContain('uV.hs')
    expect(generatedTemplate).toContain(
      "'--uni-hit-slop-inset:-10px -10px -10px -10px'"
    )
  })
})
