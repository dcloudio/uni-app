import { assert } from './testUtils'

describe('mp-alipay: transform v-slot', () => {
  test('default slot', () => {
    assert(
      `<custom><template v-slot/></custom>`,
      `<custom u-i="2a9ec0b0-0" onVI="__l"></custom>`,
      `(_ctx, _cache) => {
  return {}
}`
    )
    assert(
      `<custom>test</custom>`,
      `<custom u-s="{{['d']}}" u-i="2a9ec0b0-0" onVI="__l">test</custom>`,
      `(_ctx, _cache) => {
  return {}
}`
    )
  })
  test('named slots', () => {
    assert(
      `<custom><template v-slot:header/><template v-slot:default/><template v-slot:footer/></custom>`,
      `<custom u-i="2a9ec0b0-0" onVI="__l"></custom>`,
      `(_ctx, _cache) => {
  return {}
}`
    )
    assert(
      `<unicloud-db v-slot:default="{data, loading, error, options}"><view v-if="error">{{error.message}}</view><view v-else></view></unicloud-db>`,
      `<unicloud-db u-s="{{['d']}}" u-i="2a9ec0b0-0" onVI="__l"><view a:for="{{a}}" a:for-item="v0" a:key="c" slot="{{v0.d}}"><view a:if="{{v0.a}}">{{v0.b}}</view><view a:else></view></view></unicloud-db>`,
      `(_ctx, _cache) => {
  return { a: _w(({ data, loading, error, options }, s0, i0) => { return _e({ a: error }, error ? { b: _t(error.message) } : {}, { c: i0, d: s0 }); }, { name: 'd', path: 'a', vueId: '2a9ec0b0-0' }) }
}`
    )
  })

  test('scoped slots', () => {
    assert(
      `<custom><template v-slot:default="slotProps"><view>{{ slotProps.item }}</view></template></custom>`,
      `<custom u-s="{{['d']}}" u-i="2a9ec0b0-0" onVI="__l"><view a:for="{{a}}" a:for-item="slotProps" a:key="b" slot="{{slotProps.c}}"><view>{{slotProps.a}}</view></view></custom>`,
      `(_ctx, _cache) => {
  return { a: _w((slotProps, s0, i0) => { return { a: _t(slotProps.item), b: i0, c: s0 }; }, { name: 'd', path: 'a', vueId: '2a9ec0b0-0' }) }
}`
    )
  })

  test('scoped slots + scoped slots', () => {
    assert(
      `<custom><template v-slot:default="slotProps"><custom1><template v-slot:default="slotProps1">{{ slotProps.item }}{{ slotProps1.item }}</template></custom1></template></custom>`,
      `<custom u-s="{{['d']}}" u-i="2a9ec0b0-0" onVI="__l"><view a:for="{{a}}" a:for-item="slotProps" a:key="d" slot="{{slotProps.e}}"><custom1 u-s="{{['d']}}" u-i="{{slotProps.c}}" onVI="__l"><view a:for="{{slotProps.a}}" a:for-item="slotProps1" a:key="b" slot="{{slotProps1.c}}">{{slotProps.b}}{{slotProps1.a}}</view></custom1></view></custom>`,
      `(_ctx, _cache) => {
  return { a: _w((slotProps, s0, i0) => { return { a: _w((slotProps1, s1, i1) => { return { a: _t(slotProps1.item), b: i1, c: s1 }; }, { name: 'd', path: 'a[' + i0 + '].' + 'a', vueId: '2a9ec0b0-1' + '-' + i0 + ',' + '2a9ec0b0-0' }), b: _t(slotProps.item), c: '2a9ec0b0-1' + '-' + i0 + ',' + '2a9ec0b0-0', d: i0, e: s0 }; }, { name: 'd', path: 'a', vueId: '2a9ec0b0-0' }) }
}`
    )
  })

  test('v-if + scoped slots', () => {
    assert(
      `<custom><template v-if="ok" v-slot:default="slotProps"><view>{{ slotProps.item }}</view></template></custom>`,
      `<custom u-s="{{['d']}}" u-i="2a9ec0b0-0" onVI="__l"><block a:if="{{a}}"><view a:for="{{b}}" a:for-item="slotProps" a:key="b" slot="{{slotProps.c}}"><view>{{slotProps.a}}</view></view></block></custom>`,
      `(_ctx, _cache) => {
  return _e({ a: _ctx.ok }, _ctx.ok ? { b: _w((slotProps, s0, i0) => { return { a: _t(slotProps.item), b: i0, c: s0 }; }, { name: 'd', path: 'b', vueId: '2a9ec0b0-0' }) } : {})
}`
    )
  })

  test('v-for + scoped slots', () => {
    assert(
      `<custom v-for="item in items"><template v-slot:default="slotProps"><view>{{ slotProps.item }}</view></template></custom>`,
      `<custom a:for="{{a}}" a:for-item="item" u-s="{{['d']}}" u-i="{{item.b}}" onVI="__l"><view a:for="{{item.a}}" a:for-item="slotProps" a:key="b" slot="{{slotProps.c}}"><view>{{slotProps.a}}</view></view></custom>`,
      `(_ctx, _cache) => {
  return { a: _f(_ctx.items, (item, k0, i0) => { return { a: _w((slotProps, s1, i1) => { return { a: _t(slotProps.item), b: i1, c: s1 }; }, { name: 'd', path: 'a[' + i0 + '].' + 'a', vueId: '2a9ec0b0-0' + '-' + i0 }), b: '2a9ec0b0-0' + '-' + i0 }; }) }
}`
    )
  })

  test('v-for + v-for + scoped slots', () => {
    assert(
      `<view v-for="item in items"><custom v-for="item1 in item.list" :item="item1"><template v-slot:default="slotProps"><view>{{ slotProps.item }}</view></template></custom></view>`,
      `<view a:for="{{a}}" a:for-item="item"><custom a:for="{{item.a}}" a:for-item="item1" u-s="{{['d']}}" u-i="{{item1.b}}" onVI="__l" u-p="{{item1.c||''}}"><view a:for="{{item1.a}}" a:for-item="slotProps" a:key="b" slot="{{slotProps.c}}"><view>{{slotProps.a}}</view></view></custom></view>`,
      `(_ctx, _cache) => {
  return { a: _f(_ctx.items, (item, k0, i0) => { return { a: _f(item.list, (item1, k1, i1) => { return { a: _w((slotProps, s2, i2) => { return { a: _t(slotProps.item), b: i2, c: s2 }; }, { name: 'd', path: 'a[' + i0 + '].' + ('a[' + i1 + '].') + 'a', vueId: '2a9ec0b0-0' + '-' + i0 + '-' + i1 }), b: '2a9ec0b0-0' + '-' + i0 + '-' + i1, c: _p({ item: item1 }) }; }) }; }) }
}`
    )
  })
  test('old syntax', () => {
    assert(
      `<template slot="left"/>`,
      `<view slot="left"/>`,
      `(_ctx, _cache) => {
  return {}
}`
    )
  })
})

describe('mp-alipay: named slot fallback', () => {
  const originalPlatform = process.env.UNI_PLATFORM

  beforeEach(() => {
    process.env.UNI_PLATFORM = 'mp-alipay'
  })

  afterEach(() => {
    if (originalPlatform === undefined) {
      delete (process.env as Record<string, string | undefined>).UNI_PLATFORM
    } else {
      process.env.UNI_PLATFORM = originalPlatform
    }
  })

  test('keeps native fallback on other platforms using the a: prefix', () => {
    process.env.UNI_PLATFORM = 'mp-weixin'
    assert(
      `<slot name="load">默认提示</slot>`,
      `<slot name="load">默认提示</slot>`,
      `(_ctx, _cache) => {
  return {}
}`
    )
  })

  test('preserves named slot fallback alongside a scoped slot in uni-app', () => {
    assert(
      `<slot :item="item"/><slot name="load">默认提示</slot>`,
      `<slot name="d"/><slot/><block a:if="{{uS && !uS.includes('load')}}">默认提示</block><block a:else><slot name="load">默认提示</slot></block>`,
      `(_ctx, _cache) => {
  return { a: _r("d", { item: _ctx.item }) }
}`
    )
  })

  test('preserves named slot fallback alongside a scoped slot in uni-app-x', () => {
    assert(
      `<slot :item="item"/><slot name="load">默认提示</slot>`,
      `<slot name="d"/><slot/><block a:if="{{uS && !uS.includes('load')}}">默认提示</block><block a:else><slot name="load">默认提示</slot></block>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _r("d", { item: _ctx.item }) }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('checks fallback content independently for each named slot', () => {
    assert(
      `<slot :item="item"/><slot name="header">默认头部</slot><slot name="load">默认提示</slot><slot name="footer">默认底部</slot>`,
      `<slot name="d"/><slot/><block a:if="{{uS && !uS.includes('header')}}">默认头部</block><block a:else><slot name="header">默认头部</slot></block><block a:if="{{uS && !uS.includes('load')}}">默认提示</block><block a:else><slot name="load">默认提示</slot></block><block a:if="{{uS && !uS.includes('footer')}}">默认底部</block><block a:else><slot name="footer">默认底部</slot></block>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _r("d", { item: _ctx.item }) }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('preserves the outer v-if and inner v-for in both branches', () => {
    assert(
      `<view><slot v-if="ok" name="load-more"><text v-for="item in list" :key="item">{{item}}</text></slot></view>`,
      `<view><block a:if="{{a}}"><block a:if="{{uS && !uS.includes('load-more')}}"><text a:for="{{b}}" a:for-item="item" a:key="b">{{item.a}}</text></block><block a:else><slot name="load-more"><text a:for="{{b}}" a:for-item="item" a:key="b">{{item.a}}</text></slot></block></block></view>`,
      `(_ctx, _cache) => {
  return _e({ a: _ctx.ok }, _ctx.ok ? { b: _f(_ctx.list, (item, k0, i0) => { return { a: _t(item), b: item }; }) } : {})
}`
    )
  })

  test('applies v-for on the slot to both branches', () => {
    assert(
      `<view><slot v-for="item in list" name="footer">{{item}}</slot></view>`,
      `<view><block a:for="{{a}}" a:for-item="item"><block a:if="{{uS && !uS.includes('footer')}}">{{item.a}}</block><block a:else><slot name="footer">{{item.a}}</slot></block></block></view>`,
      `(_ctx, _cache) => {
  return { a: _f(_ctx.list, (item, k0, i0) => { return { a: _t(item) }; }) }
}`
    )
  })

  test('skips default slots, dynamic names and slots without fallback', () => {
    assert(
      `<view><slot>默认</slot><slot :name="name">动态</slot><slot name="header"/></view>`,
      `<view><slot>默认</slot><slot name="{{a}}">动态</slot><slot name="header"/></view>`,
      `(_ctx, _cache) => {
  return { a: _d(_ctx.name) }
}`
    )
  })
})
