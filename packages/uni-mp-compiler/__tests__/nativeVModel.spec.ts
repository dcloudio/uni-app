import { BindingTypes } from '@vue/compiler-core'
import { DOMErrorCodes } from '@vue/compiler-dom'
import { assert } from './testUtils'

describe('compiler: transform native v-model in uni-app-x', () => {
  test('radio-group v-model + checked + @change', () => {
    assert(
      `<view>
        <radio-group @change="onChange" v-model="selected">
          <radio value="a" checked />
          <radio value="b" :checked="isChecked" />
        </radio-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + d + ';' + ('--uni-safe-area-inset-bottom:' + e)}}"><radio-group bindchange="{{c}}"><radio value="a" checked="{{a}}"/><radio value="b" checked="{{b}}"/></radio-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _ctx.selected === "a", b: _ctx.selected === "b", c: _o([$event => _ctx.selected = $event.detail.value, _ctx.onChange], "c7"), d: \`\${_ctx.u_s_b_h}px\`, e: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('sibling radio groups keep independent models and change handlers', () => {
    assert(
      `<view>
        <radio-group @change="onChange" v-model="selected">
          <radio value="a" />
        </radio-group>
        <radio-group @change="onChange2" v-model="selected2">
          <radio value="a2" />
        </radio-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + e + ';' + ('--uni-safe-area-inset-bottom:' + f)}}"><radio-group bindchange="{{b}}"><radio value="a" checked="{{a}}"/></radio-group><radio-group bindchange="{{d}}"><radio value="a2" checked="{{c}}"/></radio-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = {
  a: _ctx.selected === "a",
  b: _o([$event => _ctx.selected = $event.detail.value, _ctx.onChange], "c7"),
  c: _ctx.selected2 === "a2",
  d: _o([$event => _ctx.selected2 = $event.detail.value, _ctx.onChange2], "b1"),
  e: \`\${_ctx.u_s_b_h}px\`,
  f: \`\${_ctx.u_s_a_i_b}px\`
}
  return __returned__
}`,
      { isX: true, generatorOpts: { concise: false } }
    )
  })

  test('checkbox-group v-model + dynamic options', () => {
    assert(
      `<view>
        <checkbox-group v-model="selected">
          <label v-for="option in options" :key="option.value">
            <checkbox :value="option.value" :checked="option.checked" />
          </label>
        </checkbox-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><checkbox-group bindchange="{{b}}"><label wx:for="{{a}}" wx:for-item="option" wx:key="c"><checkbox value="{{option.a}}" checked="{{option.b}}"/></label></checkbox-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _f(_ctx.options, (option, k0, i0) => { return { a: option.value, b: (_ctx.selected ?? []).includes(option.value), c: option.value }; }), b: _o($event => _ctx.selected = $event.detail.value, "1d"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('radio-group v-model + nested v-for with the same alias', () => {
    assert(
      `<view>
        <radio-group v-for="item in groups" :key="item.id" v-model="item.selected">
          <radio v-for="item in item.options" :key="item.value" :value="item.value" />
        </radio-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + b + ';' + ('--uni-safe-area-inset-bottom:' + c)}}"><radio-group wx:for="{{a}}" wx:for-item="item" wx:key="b" bindchange="{{item.c}}"><block wx:for="{{item.a}}" wx:for-item="__groupModel15"><radio wx:for="{{__groupModel15.a}}" wx:for-item="item" wx:key="a" value="{{item.b}}" checked="{{item.c}}"/></block></radio-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = {
  a: _f(_ctx.groups, (item, k0, i0) => {
    return {
      a: _f([() => item.selected], (__groupModel15, k1, i1) => {
        return {
          a: _f(item.options, (item, k2, i2) => {
            return {
              a: item.value,
              b: item.value,
              c: __groupModel15() === item.value
            };
          })
        };
      }),
      b: item.id,
      c: _o($event => item.selected = $event.detail.value, "f4")
    };
  }),
  b: \`\${_ctx.u_s_b_h}px\`,
  c: \`\${_ctx.u_s_a_i_b}px\`
}
  return __returned__
}`,
      { isX: true, generatorOpts: { concise: false } }
    )
  })

  test('checkbox-group v-model keeps a setup ref visible across a shadowing v-for and v-if', () => {
    assert(
      `<view>
        <checkbox-group v-model="selected">
          <label v-for="selected in options" :key="selected.value">
            <checkbox v-if="selected.visible" :value="selected.value" />
          </label>
        </checkbox-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><checkbox-group bindchange="{{b}}"><block wx:for="{{a}}" wx:for-item="__groupModel15"><label wx:for="{{__groupModel15.a}}" wx:for-item="selected" wx:key="d"><checkbox wx:if="{{selected.a}}" value="{{selected.b}}" checked="{{selected.c}}"/></label></block></checkbox-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = {
  a: _f([() => selected.value], (__groupModel15, k0, i0) => {
    return {
      a: _f(_ctx.options, (selected, k1, i1) => {
        return _e({
          a: selected.visible
        }, selected.visible ? {
          b: selected.value,
          c: (__groupModel15() ?? []).includes(selected.value)
        } : {}, {
          d: selected.value
        });
      })
    };
  }),
  b: _o($event => selected.value = $event.detail.value, "1e"),
  c: \`\${_ctx.u_s_b_h}px\`,
  d: \`\${_ctx.u_s_a_i_b}px\`
}
  return __returned__
}`,
      {
        isX: true,
        bindingMetadata: { selected: BindingTypes.SETUP_REF },
        generatorOpts: { concise: false },
      }
    )
  })

  test('nested radio-group without v-model keeps its checked binding', () => {
    assert(
      `<view>
        <radio-group v-model="selected">
          <radio value="outer" />
          <radio-group>
            <radio value="inner" :checked="isChecked" />
          </radio-group>
        </radio-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + d + ';' + ('--uni-safe-area-inset-bottom:' + e)}}"><radio-group bindchange="{{c}}"><radio value="outer" checked="{{a}}"/><radio-group><radio value="inner" checked="{{b}}"/></radio-group></radio-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _ctx.selected === "outer", b: _ctx.isChecked, c: _o($event => _ctx.selected = $event.detail.value, "30"), d: \`\${_ctx.u_s_b_h}px\`, e: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('switch v-model', () => {
    assert(
      `<view><switch v-model="enabled" /></view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><switch checked="{{a}}" bindchange="{{b}}"/></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: enabled.value, b: _o($event => enabled.value = $event.detail.value, "50"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true, bindingMetadata: { enabled: BindingTypes.SETUP_REF } }
    )
  })

  test.each([
    ['switch', 'checked'],
    ['picker-view', 'value'],
  ])('%s v-model rejects a duplicate dynamic binding', (tag, prop) => {
    expect(() =>
      assert(`<${tag} :${prop}="initial" v-model="selected" />`, '', '', {
        isX: true,
      })
    ).toThrow(
      expect.objectContaining({
        code: DOMErrorCodes.X_V_MODEL_UNNECESSARY_VALUE,
      })
    )
  })

  test('switch v-model + checked', () => {
    assert(
      `<view><switch checked v-model="enabled" /></view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><switch checked checked="{{a}}" bindchange="{{b}}"/></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _ctx.enabled, b: _o($event => _ctx.enabled = $event.detail.value, "7f"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('switch v-model + @change + v-for', () => {
    assert(
      `<view><switch v-for="item in items" :key="item.id" v-model="item.enabled" @change="onChange" /></view>`,
      `<view style="{{'--status-bar-height:' + b + ';' + ('--uni-safe-area-inset-bottom:' + c)}}"><switch wx:for="{{a}}" wx:for-item="item" wx:key="a" bindchange="{{item.b}}" checked="{{item.c}}"/></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _f(_ctx.items, (item, k0, i0) => { return { a: item.id, b: _o([$event => item.enabled = $event.detail.value, _ctx.onChange], "ae"), c: item.enabled }; }), b: \`\${_ctx.u_s_b_h}px\`, c: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('radio-group v-model in a keyed list with row classes and text', () => {
    assert(
      `<view>
        <radio-group @change="radioChange" class="radio-group" v-model="data.value">
          <view class="radio" v-for="(item, index) in data.items" :key="item.value"
            :class="index < data.items.length - 1 ? 'uni-list-cell-line' : ''">
            <radio class="recommend" :value="item.value" :checked="index === data.current" />
            <text>{{ item.name }}</text>
          </view>
        </radio-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><radio-group bindchange="{{b}}" class="radio-group"><view wx:for="{{a}}" wx:for-item="item" wx:key="d" class="{{['radio', item.e]}}"><radio class="recommend" value="{{item.a}}" checked="{{item.b}}"/><text>{{item.c}}</text></view></radio-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = {
  a: _f(data.items, (item, index, i0) => {
    return {
      a: item.value,
      b: data.value === item.value,
      c: _t(item.name),
      d: item.value,
      e: _n(index < data.items.length - 1 ? 'uni-list-cell-line' : '')
    };
  }),
  b: _o([$event => data.value = $event.detail.value, radioChange], "06"),
  c: \`\${_ctx.u_s_b_h}px\`,
  d: \`\${_ctx.u_s_a_i_b}px\`
}
  return __returned__
}`,
      {
        isX: true,
        bindingMetadata: {
          data: BindingTypes.SETUP_REACTIVE_CONST,
          radioChange: BindingTypes.SETUP_CONST,
        },
        generatorOpts: { concise: false },
      }
    )
  })

  test('radio-group v-model with disabled and valueless options', () => {
    assert(
      `<view>
        <radio-group v-model="data.value">
          <view class="radio"><radio value="r2" :disabled="data.disabled" />禁用</view>
          <view class="radio"><radio /><text>{{ data.wrapText }}</text></view>
        </radio-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + f + ';' + ('--uni-safe-area-inset-bottom:' + g)}}"><radio-group bindchange="{{e}}"><view class="radio"><radio value="r2" disabled="{{a}}" checked="{{b}}"/>禁用</view><view class="radio"><radio checked="{{c}}"/><text>{{d}}</text></view></radio-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _ctx.data.disabled, b: _ctx.data.value === "r2", c: _ctx.data.value === "", d: _t(_ctx.data.wrapText), e: _o($event => _ctx.data.value = $event.detail.value, "79"), f: \`\${_ctx.u_s_b_h}px\`, g: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('radio-group v-model with a label linked by for', () => {
    assert(
      `<view>
        <radio-group v-model="data.radioValue">
          <view v-for="item in data.radioItems" :key="item.name">
            <view><radio :id="item.name" :value="item.name" :checked="item.checked" /></view>
            <label :for="item.name"><text>{{ item.value }}</text></label>
          </view>
        </radio-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><radio-group bindchange="{{b}}"><view wx:for="{{a}}" wx:for-item="item" wx:key="g"><view><radio id="{{item.a}}" value="{{item.b}}" checked="{{item.c}}" style="{{$eS[item.a]}}"/></view><label for="{{item.f}}"><text>{{item.e}}</text></label></view></radio-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = {
  a: _f(_ctx.data.radioItems, (item, k0, i0) => {
    return {
      a: _sei(item.name, 'radio'),
      b: item.name,
      c: _ctx.data.radioValue === item.name,
      d: _s(_ses(item.name)),
      e: _t(item.value),
      f: item.name,
      g: item.name
    };
  }),
  b: _o($event => _ctx.data.radioValue = $event.detail.value, "9e"),
  c: \`\${_ctx.u_s_b_h}px\`,
  d: \`\${_ctx.u_s_a_i_b}px\`
}
  return __returned__
}`,
      { isX: true, generatorOpts: { concise: false } }
    )
  })

  test('checkbox-group v-model in a keyed list with row and option classes', () => {
    assert(
      `<view>
        <checkbox-group class="checkbox-group" id="trigger-change" v-model="data.value" @change="checkboxChange">
          <view class="checkbox" v-for="(item, index) in data.items" :key="item.value"
            :class="[index < data.items.length - 1 ? 'uni-list-cell-line' : '']">
            <checkbox :class="'checkbox-item-' + index" :value="item.value" :checked="item.checked" />
            <text>{{ item.name }}</text>
          </view>
        </checkbox-group>
      </view>`,
      `<view style="{{'--status-bar-height:' + e + ';' + ('--uni-safe-area-inset-bottom:' + f)}}"><checkbox-group class="checkbox-group" id="trigger-change" bindchange="{{c}}" style="{{$eS[b]}}"><view wx:for="{{a}}" wx:for-item="item" wx:key="e" class="{{['checkbox', item.f]}}"><checkbox class="{{item.a}}" value="{{item.b}}" checked="{{item.c}}"/><text>{{item.d}}</text></view></checkbox-group></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = {
  a: _f(data.items, (item, index, i0) => {
    return {
      a: _n('checkbox-item-' + index),
      b: item.value,
      c: (data.value ?? []).includes(item.value),
      d: _t(item.name),
      e: item.value,
      f: _n(index < data.items.length - 1 ? 'uni-list-cell-line' : '')
    };
  }),
  b: _sei('trigger-change', 'checkbox-group'),
  c: _o([$event => data.value = $event.detail.value, checkboxChange], "ab"),
  d: _s(_ses('trigger-change')),
  e: \`\${_ctx.u_s_b_h}px\`,
  f: \`\${_ctx.u_s_a_i_b}px\`
}
  return __returned__
}`,
      {
        isX: true,
        bindingMetadata: {
          data: BindingTypes.SETUP_REACTIVE_CONST,
          checkboxChange: BindingTypes.SETUP_CONST,
        },
        generatorOpts: { concise: false },
      }
    )
  })

  test('checkbox-group v-model with disabled, valueless and standalone options', () => {
    assert(
      `<view>
        <checkbox-group v-model="data.value">
          <view><checkbox value="cb" :color="data.color" :checked="data.checked" /></view>
          <view><checkbox value="cb2" :disabled="data.disabled" /></view>
          <view><checkbox /><text>{{ data.wrapText }}</text></view>
        </checkbox-group>
        <checkbox :checked="data.checked_boolean" />
      </view>`,
      `<view style="{{'--status-bar-height:' + i + ';' + ('--uni-safe-area-inset-bottom:' + j)}}"><checkbox-group bindchange="{{g}}"><view><checkbox value="cb" color="{{a}}" checked="{{b}}"/></view><view><checkbox value="cb2" disabled="{{c}}" checked="{{d}}"/></view><view><checkbox checked="{{e}}"/><text>{{f}}</text></view></checkbox-group><checkbox checked="{{h}}"/></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = {
  a: _ctx.data.color,
  b: (_ctx.data.value ?? []).includes("cb"),
  c: _ctx.data.disabled,
  d: (_ctx.data.value ?? []).includes("cb2"),
  e: (_ctx.data.value ?? []).includes(""),
  f: _t(_ctx.data.wrapText),
  g: _o($event => _ctx.data.value = $event.detail.value, "42"),
  h: _ctx.data.checked_boolean,
  i: \`\${_ctx.u_s_b_h}px\`,
  j: \`\${_ctx.u_s_a_i_b}px\`
}
  return __returned__
}`,
      { isX: true, generatorOpts: { concise: false } }
    )
  })

  test('switch v-model next to a switch with only a change listener', () => {
    assert(
      `<view class="flex-row">
        <switch class="switch-checked" v-model="data.checked" @change="switch1Change" />
        <switch @change="switch2Change" />
      </view>`,
      `<view class="flex-row" style="{{'--status-bar-height:' + d + ';' + ('--uni-safe-area-inset-bottom:' + e)}}"><switch class="switch-checked" bindchange="{{a}}" checked="{{b}}"/><switch bindchange="{{c}}"/></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o([$event => data.checked = $event.detail.value, switch1Change], "30"), b: data.checked, c: _o(switch2Change, "51"), d: \`\${_ctx.u_s_b_h}px\`, e: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      {
        isX: true,
        bindingMetadata: {
          data: BindingTypes.SETUP_REACTIVE_CONST,
          switch1Change: BindingTypes.SETUP_CONST,
          switch2Change: BindingTypes.SETUP_CONST,
        },
      }
    )
  })

  test('switch v-model keeps disabled, color and style', () => {
    assert(
      `<view>
        <switch v-model="data.checked" :disabled="data.disabled" :color="data.color" style="transform:scale(0.7)" />
      </view>`,
      `<view style="{{'--status-bar-height:' + e + ';' + ('--uni-safe-area-inset-bottom:' + f)}}"><switch disabled="{{a}}" color="{{b}}" style="transform:scale(0.7)" checked="{{c}}" bindchange="{{d}}"/></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _ctx.data.disabled, b: _ctx.data.color, c: _ctx.data.checked, d: _o($event => _ctx.data.checked = $event.detail.value, "c7"), e: \`\${_ctx.u_s_b_h}px\`, f: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('picker-view v-model with two columns and the WeChat initialization guard', () => {
    assert(
      `<view>
        <picker-view v-model="selected">
          <picker-view-column><view>A</view><view>B</view></picker-view-column>
          <picker-view-column><view>1</view><view>2</view></picker-view-column>
        </picker-view>
      </view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><block wx:if="{{r0}}"><picker-view value="{{a}}" bindchange="{{b}}"><picker-view-column><view>A</view><view>B</view></picker-view-column><picker-view-column><view>1</view><view>2</view></picker-view-column></picker-view></block></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: selected.value, b: _o($event => selected.value = $event.detail.value, "91"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true, bindingMetadata: { selected: BindingTypes.SETUP_REF } },
      { lazyElement: { 'picker-view': [{ name: 'bind', arg: ['value'] }] } }
    )
  })

  test('picker-view v-model + @change with dynamic columns', () => {
    assert(
      `<view>
        <picker-view v-model="data.value" @change="pickerChange"
          @pickend="onPickEnd" :indicator-style="data.indicatorStyle">
          <picker-view-column>
            <view v-for="(year, index) in data.years" :key="index">{{ year }}</view>
          </picker-view-column>
          <picker-view-column>
            <view v-for="(month, index) in data.months" :key="index">{{ month }}</view>
          </picker-view-column>
        </picker-view>
      </view>`,
      `<view style="{{'--status-bar-height:' + g + ';' + ('--uni-safe-area-inset-bottom:' + h)}}"><picker-view bindchange="{{c}}" bindpickend="{{d}}" indicator-style="{{e}}" value="{{f}}"><picker-view-column><view wx:for="{{a}}" wx:for-item="year" wx:key="b">{{year.a}}</view></picker-view-column><picker-view-column><view wx:for="{{b}}" wx:for-item="month" wx:key="b">{{month.a}}</view></picker-view-column></picker-view></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = {
  a: _f(_ctx.data.years, (year, index, i0) => {
    return {
      a: _t(year),
      b: index
    };
  }),
  b: _f(_ctx.data.months, (month, index, i0) => {
    return {
      a: _t(month),
      b: index
    };
  }),
  c: _o([$event => _ctx.data.value = $event.detail.value, _ctx.pickerChange], "a8"),
  d: _o(_ctx.onPickEnd, "ae"),
  e: _ctx.data.indicatorStyle,
  f: _ctx.data.value,
  g: \`\${_ctx.u_s_b_h}px\`,
  h: \`\${_ctx.u_s_a_i_b}px\`
}
  return __returned__
}`,
      { isX: true, generatorOpts: { concise: false } }
    )
  })

  test('picker-view v-model + static value', () => {
    assert(
      `<view><picker-view value="[0]" v-model="selected"><picker-view-column /></picker-view></view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><picker-view value="[0]" value="{{a}}" bindchange="{{b}}"><picker-view-column/></picker-view></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _ctx.selected, b: _o($event => _ctx.selected = $event.detail.value, "fe"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('picker-view with :value and @change', () => {
    assert(
      `<view><picker-view :value="selected" @change="pickerChange"><picker-view-column /></picker-view></view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><picker-view value="{{a}}" bindchange="{{b}}"><picker-view-column/></picker-view></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _ctx.selected, b: _o(_ctx.pickerChange, "d1"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })

  test('named native v-model controls in a form', () => {
    assert(
      `<view>
        <form @submit="onFormSubmit">
          <radio-group name="gender" v-model="data.gender">
            <radio value="0" />
            <radio value="1" />
          </radio-group>
          <checkbox-group name="loves" v-model="data.loves">
            <checkbox value="0" />
            <checkbox value="1" />
          </checkbox-group>
          <switch name="switch" v-model="data.switch" />
        </form>
      </view>`,
      `<view style="{{'--status-bar-height:' + j + ';' + ('--uni-safe-area-inset-bottom:' + k)}}"><form bindsubmit="{{i}}"><radio-group name="gender" bindchange="{{c}}"><radio value="0" checked="{{a}}"/><radio value="1" checked="{{b}}"/></radio-group><checkbox-group name="loves" bindchange="{{f}}"><checkbox value="0" checked="{{d}}"/><checkbox value="1" checked="{{e}}"/></checkbox-group><switch name="switch" checked="{{g}}" bindchange="{{h}}"/></form></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = {
  a: _ctx.data.gender === "0",
  b: _ctx.data.gender === "1",
  c: _o($event => _ctx.data.gender = $event.detail.value, "af"),
  d: (_ctx.data.loves ?? []).includes("0"),
  e: (_ctx.data.loves ?? []).includes("1"),
  f: _o($event => _ctx.data.loves = $event.detail.value, "89"),
  g: _ctx.data.switch,
  h: _o($event => _ctx.data.switch = $event.detail.value, "92"),
  i: _o(_ctx.onFormSubmit, "e6"),
  j: \`\${_ctx.u_s_b_h}px\`,
  k: \`\${_ctx.u_s_a_i_b}px\`
}
  return __returned__
}`,
      { isX: true, generatorOpts: { concise: false } }
    )
  })

  test('radio-group v-model requires uni-app-x', () => {
    expect(() =>
      assert('<view><radio-group v-model="selected" /></view>', '', '')
    ).toThrow(
      expect.objectContaining({
        code: DOMErrorCodes.X_V_MODEL_ON_INVALID_ELEMENT,
      })
    )
  })

  test('checkbox-group v-model requires uni-app-x', () => {
    expect(() =>
      assert('<view><checkbox-group v-model="selected" /></view>', '', '')
    ).toThrow(
      expect.objectContaining({
        code: DOMErrorCodes.X_V_MODEL_ON_INVALID_ELEMENT,
      })
    )
  })

  test('switch v-model requires uni-app-x', () => {
    expect(() =>
      assert('<view><switch v-model="enabled" /></view>', '', '')
    ).toThrow(
      expect.objectContaining({
        code: DOMErrorCodes.X_V_MODEL_ON_INVALID_ELEMENT,
      })
    )
  })

  test('picker-view v-model requires uni-app-x', () => {
    expect(() =>
      assert('<view><picker-view v-model="selected" /></view>', '', '')
    ).toThrow(
      expect.objectContaining({
        code: DOMErrorCodes.X_V_MODEL_ON_INVALID_ELEMENT,
      })
    )
  })
})
