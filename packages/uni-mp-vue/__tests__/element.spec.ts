import { getCurrentInstance } from 'vue'
import { SetUniElementIdTagType } from '@dcloudio/uni-shared'
import { setUniElementId } from '../src/helpers/uniElement'
import { hyphenateCssProperty } from '../src/dom/UniCSSStyleDeclaration'
import { UniElement } from '../src/dom/UniElement'
import {
  createEventTarget,
  findUniElement,
  registerCustomElement,
} from '../src/dom/utils'

jest.mock('vue', () => ({
  ...jest.requireActual('vue'),
  getCurrentInstance: jest.fn(),
}))

describe('uni-mp-vue: UniElement', () => {
  it('UniCSSStyleDeclaration', () => {
    const element = new UniElement()
    element.style['color'] = 'red'
    expect(element.style['color']).toBe('red')
    expect(element.style.getPropertyValue('color')).toBe('red')
    expect(element.style.cssText).toBe('color:red;')
    element.style.setProperty('color', 'blue')
    expect(element.style['color']).toBe('blue')
    expect(element.style.getPropertyValue('color')).toBe('blue')
    expect(element.style.cssText).toBe('color:blue;')
    element.style.setProperty('margin-top', '10px')
    expect(element.style['margin-top']).toBe('10px')
    expect(element.style.getPropertyValue('margin-top')).toBe('10px')
    expect(element.style.cssText).toBe('color:blue;margin-top:10px;')
    element.style.setProperty('marginBottom', '10px')
    expect(element.style['marginBottom']).toBe('10px')
    expect(element.style.getPropertyValue('marginBottom')).toBe('10px')
    expect(element.style['margin-bottom']).toBe('10px')
    expect(element.style.getPropertyValue('margin-bottom')).toBe('10px')
    expect(element.style.cssText).toBe(
      'color:blue;margin-top:10px;margin-bottom:10px;'
    )
  })
  it('hyphenateCssProperty', () => {
    expect(hyphenateCssProperty('WebkitTransform')).toBe('-webkit-transform')
    expect(hyphenateCssProperty('WebkitTransitionOpacity')).toBe(
      '-webkit-transition-opacity'
    )
    expect(hyphenateCssProperty('marginTop')).toBe('margin-top')
  })
  it('dataset', () => {
    const element = new UniElement()
    element.dataset = {
      foo: 'foo',
      'data-bar-baz': 'bar',
    }

    expect(element.dataset.get('foo')).toBe('foo')
    expect(element.dataset.foo).toBe('foo')
    expect(element.dataset.get('barBaz')).toBe('bar')
    expect(element.dataset.get('data-bar-baz')).toBe('bar')

    element.dataset.set('data-foo-bar', 'foo-bar')
    expect(element.dataset.fooBar).toBe('foo-bar')

    element.dataset.baz = 'baz'
    expect(element.dataset.get('baz')).toBe('baz')

    delete element.dataset.baz
    expect(element.dataset.has('baz')).toBe(false)
  })
  it('scrollTo on alipay', () => {
    const setData = jest.fn()
    const element = new UniElement('scroll', 'scroll-view')
    element.$vm = {
      $mpPlatform: 'mp-alipay',
      $scope: { setData },
    } as any

    element.scrollTo({ top: 10, left: 20 })
    element.scrollTo({ top: 10 })

    expect(setData).toHaveBeenCalledTimes(2)
    const first = JSON.parse(setData.mock.calls[0][0]['$eR.scroll'])
    const second = JSON.parse(setData.mock.calls[1][0]['$eR.scroll'])
    expect(first).toMatchObject({ top: 10, left: 20 })
    expect(second).toMatchObject({ top: 10 })
    expect(second).not.toHaveProperty('left')
    expect(second.commandId).toBe(first.commandId + 1)
  })
  it.each([
    ['view', undefined, 'VIEW'],
    ['scroll-view', 'LIST-VIEW', 'LIST-VIEW'],
  ])('查询元素与事件目标保留相同的组件名 %s', (name, uniTagName, expected) => {
    const ins = {
      proxy: {},
      $uniElementIds: new Map([['el', { name, uniTagName }]]),
      $uniElements: new Map(),
    } as any
    const element = findUniElement('el', ins)!
    const target = createEventTarget({ id: 'el' }, ins)
    expect(target).not.toBe(element)
    for (const el of [element, target]) {
      expect(el.uniTagName).toBe(expected)
      expect(el.tagName).toBe(name!.toUpperCase())
      expect(Reflect.set(el, 'uniTagName', 'OTHER')).toBe(false)
    }
  })

  it('同一 id 切换模板标签后，查询、ref 和事件均使用本轮的元素', () => {
    const ins = {
      proxy: {},
      $uniElementIds: new Map(),
      $uniElements: new Map(),
      $templateUniElementRefs: [],
    } as any
    jest.mocked(getCurrentInstance).mockReturnValue(ins)
    const list = { name: 'scroll-view', uniTagName: 'LIST-VIEW' }
    function render(options: typeof list | string) {
      ins.$uniElementIds = new Map()
      setUniElementId('el', options, 'ref')
      setUniElementId('el', 'view')
      const element = findUniElement('el', ins)!
      expect(ins.$templateUniElementRefs[0].v).toBe(element)
      expect(createEventTarget({ id: 'el' }, ins).uniTagName).toBe(
        element.uniTagName
      )
      return element
    }
    const first = render(list)
    expect(render(list)).toBe(first)
    expect(render('scroll-view').uniTagName).toBe('SCROLL-VIEW')
    expect(first.style).toBeNull()
    expect(render(list).uniTagName).toBe('LIST-VIEW')
  })

  it('仅父组件重渲染时按 id 恢复子组件回填的根元素', () => {
    const parent = {
      proxy: {},
      $uniElementIds: new Map(),
      $uniElements: new Map(),
      $templateUniElementRefs: [],
    } as any
    const child = {
      parent,
      props: { id: 'db' },
      proxy: {},
      $uniElementIds: new Map(),
      $uniElements: new Map(),
    } as any
    function renderParent(id = 'db', name = 'unicloud-db') {
      jest.mocked(getCurrentInstance).mockReturnValue(parent)
      parent.$uniElementIds = new Map()
      parent.$templateUniElementRefs = []
      setUniElementId(
        id,
        { name, type: SetUniElementIdTagType.BuiltInComponent },
        'ref'
      )
      return parent.$templateUniElementRefs[0].v
    }

    expect(renderParent()).toBeNull()
    // 父组件提前查询创建的元素不能充当子组件的根元素。
    findUniElement('db', parent)
    expect(renderParent()).toBeNull()

    jest.mocked(getCurrentInstance).mockReturnValue(child)
    setUniElementId('root', {
      name: 'uni-cloud-db-element',
      type: SetUniElementIdTagType.BuiltInRootElement,
    })
    const root = findUniElement('root', child)!
    root.nodeName = 'CUSTOM-NAME'
    expect(parent.$templateUniElementRefs[0].v).toBe(root)
    expect(renderParent()).toBe(root)
    expect(renderParent('other')).toBeNull()
    expect(renderParent('db', 'other')).toBeNull()
    expect(parent.$uniElements.has('db')).toBe(false)
  })

  it('自定义根元素的标签名可用于重建事件目标', () => {
    class LoadingElement extends UniElement {
      static $vm: UniElement['$vm']
      get uniTagName() {
        return 'LOADING'
      }
    }
    registerCustomElement('uni-loading-element', LoadingElement)
    const parent = {
      proxy: {},
      $uniElementIds: new Map(),
      $uniElements: new Map(),
      $templateUniElementRefs: [],
    } as any
    const ins = {
      parent,
      props: { id: 'loading' },
      proxy: {},
      $uniElementIds: new Map(),
      $uniElements: new Map(),
    } as any
    const options = {
      name: 'uniloading',
      type: SetUniElementIdTagType.BuiltInComponent,
      uniTagName: 'LOADING',
    }
    jest.mocked(getCurrentInstance).mockReturnValue(parent)
    setUniElementId('loading', options, 'ref')
    jest.mocked(getCurrentInstance).mockReturnValue(ins)
    setUniElementId('root', {
      name: 'uni-loading-element',
      type: SetUniElementIdTagType.BuiltInRootElement,
    })
    const root = findUniElement('root', ins)!
    expect(root).toBeInstanceOf(LoadingElement)
    expect(parent.$templateUniElementRefs[0].v).toBe(root)

    jest.mocked(getCurrentInstance).mockReturnValue(parent)
    parent.$uniElementIds.clear()
    parent.$templateUniElementRefs = []
    setUniElementId('loading', options, 'ref')
    expect(parent.$templateUniElementRefs[0].v).toBe(root)
    expect(findUniElement('loading', parent)).toBe(root)
    const target = createEventTarget({ id: 'loading' }, parent)
    expect(target.tagName).toBe('UNI-LOADING-ELEMENT')
    expect(target.uniTagName).toBe('LOADING')

    parent.$uniElementIds.clear()
    setUniElementId('loading', 'view')
    expect(findUniElement('loading', parent)!.uniTagName).toBe('VIEW')
    expect(root.style).not.toBeNull()
  })

  it('event target dataset', () => {
    const target = createEventTarget({
      dataset: {
        foo: 'foo',
        'data-bar-baz': 'bar',
      },
    })

    expect(target.tagName).toBe('')
    expect(target.uniTagName).toBe(target.tagName)
    expect(target.dataset.get('foo')).toBe('foo')
    expect(target.dataset.foo).toBe('foo')
    expect(target.dataset.get('barBaz')).toBe('bar')
  })
})
