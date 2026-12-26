import { assert } from './testUtils'

describe('compiler: transform scoped slots', () => {
  test('basic', () => {
    assert(
      `<view><slot data="123"/></view>`,
      `<view><slot name="d"/><slot/></view>`,
      `(_ctx, _cache) => {
  return { a: _r("d", { data: "123" }) }
}`
    )
    assert(
      `<view><slot :item="item" :index="index"/></view>`,
      `<view><slot name="d"/><slot/></view>`,
      `(_ctx, _cache) => {
  return { a: _r("d", { item: _ctx.item, index: _ctx.index }) }
}`
    )
  })
  test('default slot + v-if', () => {
    assert(
      `<view><slot v-if="ok" :item="item"/></view>`,
      `<view><block wx:if="{{a}}"><slot name="d"/><slot/></block></view>`,
      `(_ctx, _cache) => {
  return _e({ a: _ctx.ok }, _ctx.ok ? { b: _r("d", { item: _ctx.item }) } : {})
}`
    )
    assert(
      `<view><text v-if="ok">123</text><slot v-else-if="ok2" :item="item"/></view>`,
      `<view><text wx:if="{{a}}">123</text><block wx:elif="{{b}}"><slot name="d"/><slot/></block></view>`,
      `(_ctx, _cache) => {
  return _e({ a: _ctx.ok }, _ctx.ok ? {} : _ctx.ok2 ? { c: _r("d", { item: _ctx.item }) } : {}, { b: _ctx.ok2 })
}`
    )
    assert(
      `<view><text v-if="ok">123</text><slot v-else :item="item"/></view>`,
      `<view><text wx:if="{{a}}">123</text><block wx:else><slot name="d"/><slot/></block></view>`,
      `(_ctx, _cache) => {
  return _e({ a: _ctx.ok }, _ctx.ok ? {} : { b: _r("d", { item: _ctx.item }) })
}`
    )
  })
  test('named slots', () => {
    assert(
      `<view><slot name="header" :item="item" :index="index"/></view>`,
      `<view><slot name="header"/></view>`,
      `(_ctx, _cache) => {
  return { a: _r("header", { item: _ctx.item, index: _ctx.index }) }
}`
    )
  })
  test('named slots + v-if', () => {
    assert(
      `<view><slot v-if="ok" name="header" :item="item" :index="index"/></view>`,
      `<view><slot wx:if="{{a}}" name="header"/></view>`,
      `(_ctx, _cache) => {
  return _e({ a: _ctx.ok }, _ctx.ok ? { b: _r("header", { item: _ctx.item, index: _ctx.index }) } : {})
}`
    )
  })
  test('列表重排时插槽名和渲染参数使用同一个 key', () => {
    assert(
      `<view v-for="(item, index) in list" :key="keys[index]"><slot :item="item" :index="index"/></view>`,
      `<view wx:for="{{a}}" wx:for-item="item" wx:key="c"><slot name="{{item.a}}"/></view>`,
      `(_ctx, _cache) => {
  return { a: _f(_ctx.list, (item, index, i0) => { return { a: "d-" + _ctx.keys[index], b: _r("d", { item: item, index: index }, _ctx.keys[index]), c: _ctx.keys[index] }; }) }
}`
    )
  })
  test('v-for + v-for + scoped slots', () => {
    assert(
      `<view v-for="(item, index) in 4" :key="index"><view v-for="(item, index) in 4"><slot :text="1"></slot></view></view>`,
      `<view wx:for="{{a}}" wx:for-item="item" wx:key="b"><view wx:for="{{item.a}}" wx:for-item="item"><slot name="{{item.a}}"></slot></view></view>`,
      `(_ctx, _cache) => {
  return { a: _f(4, (item, index, i0) => { return { a: _f(4, (item, index, i1) => { return { a: "d-" + i0 + '-' + i1, b: _r("d", { text: 1 }, i0 + '-' + i1) }; }), b: index }; }) }
}`
    )
  })
  test('v-for + v-for + v-for + scoped slots', () => {
    assert(
      `<view v-for="(item, index) in 4" :key="index"><view v-for="(item, index) in 4"><view v-for="(item, index) in 4"><slot :text="1"></slot></view></view></view>`,
      `<view wx:for="{{a}}" wx:for-item="item" wx:key="b"><view wx:for="{{item.a}}" wx:for-item="item"><view wx:for="{{item.a}}" wx:for-item="item"><slot name="{{item.a}}"></slot></view></view></view>`,
      `(_ctx, _cache) => {
  return { a: _f(4, (item, index, i0) => { return { a: _f(4, (item, index, i1) => { return { a: _f(4, (item, index, i2) => { return { a: "d-" + i0 + '-' + i1 + '-' + i2, b: _r("d", { text: 1 }, i0 + '-' + i1 + '-' + i2) }; }) }; }), b: index }; }) }
}`
    )
  })
  test('scoped + v-for + component', () => {
    assert(
      `<MyComponent :dataList="dataList">
  <template v-slot:default="slotProps">
    <view>
        <view v-for="(item, key) in dataList" :key="key">
            <test>{{ item.title }}</test>
        </view>
    </view>
  </template>
</MyComponent>`,
      `<my-component u-s="{{['d']}}" u-i="2a9ec0b0-0" u-p="{{b||''}}"><view wx:for="{{a}}" wx:for-item="slotProps" wx:key="b" slot="{{slotProps.c}}"><view><view wx:for="{{slotProps.a}}" wx:for-item="item" wx:key="c"><test u-s="{{['d']}}" u-i="{{item.b}}">{{item.a}}</test></view></view></view></my-component>`,
      `(_ctx, _cache) => {
  return { a: _w((slotProps, s0, i0) => { return { a: _f(_ctx.dataList, (item, key, i1) => { return { a: _t(item.title), b: '2a9ec0b0-1' + '-' + i0 + '-' + i1 + ',' + '2a9ec0b0-0', c: key }; }), b: i0, c: s0 }; }, { name: 'd', path: 'a', vueId: '2a9ec0b0-0' }), b: _p({ dataList: _ctx.dataList }) }
}`
    )
  })
  test('names slots with fallback content + v-for', () => {
    assert(
      `<button v-for="item in 1" :key="item"><slot name="text" :item="item">Submit</slot></button>`,
      `<button wx:for="{{a}}" wx:for-item="item" wx:key="c"><block wx:if="{{$slots.text}}"><slot name="{{item.a}}"></slot></block><block wx:else>Submit</block></button>`,
      `(_ctx, _cache) => {
  return { a: _f(1, (item, k0, i0) => { return { a: "text-" + item, b: _r("text", { item: item }, item), c: item }; }) }
}`
    )
  })
  test('scoped slots + slot', () => {
    assert(
      `<c><template #n="{ h }"><slot name="n" :h="h"></slot></template></c>`,
      `<c u-s="{{[($slots['n'])?'n':null]}}" u-i="2a9ec0b0-0"><view wx:for="{{a}}" wx:for-item="v0" wx:key="b" slot="{{v0.c}}"><slot name="n"></slot></view></c>`,
      `(_ctx, _cache) => {
  return { a: _w(({ h }, s0, i0) => { return { a: _r("n", { h: h }), b: i0, c: s0 }; }, { name: 'n', path: 'a', vueId: '2a9ec0b0-0' }) }
}`
    )
  })
  test('default scoped slot + v-for', () => {
    assert(
      `<view v-for="item in 2"><slot :num="item"></slot></view>`,
      `<view wx:for="{{a}}" wx:for-item="item"><slot name="{{item.a}}"></slot></view>`,
      `(_ctx, _cache) => {
  return { a: _f(2, (item, k0, i0) => { return { a: "d-" + i0, b: _r("d", { num: item }, i0) }; }) }
}`
    )
    assert(
      `<view v-for="item in 2"><view><slot :num="item"></slot></view></view>`,
      `<view wx:for="{{a}}" wx:for-item="item"><view><slot name="{{item.a}}"></slot></view></view>`,
      `(_ctx, _cache) => {
  return { a: _f(2, (item, k0, i0) => { return { a: "d-" + i0, b: _r("d", { num: item }, i0) }; }) }
}`
    )
    assert(
      `<view v-for="item in 2"><view><slot v-if="item >= 1" :num="item"></slot></view></view>`,
      `<view wx:for="{{a}}" wx:for-item="item"><view><slot wx:if="{{item.a}}" name="{{item.b}}"></slot></view></view>`,
      `(_ctx, _cache) => {
  return { a: _f(2, (item, k0, i0) => { return _e({ a: item >= 1 }, item >= 1 ? { b: "d-" + i0, c: _r("d", { num: item }, i0) } : {}); }) }
}`
    )
  })
})
