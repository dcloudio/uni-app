import { BindingTypes } from '@vue/compiler-core'
import { DOMErrorCodes } from '@vue/compiler-dom'
import {
  isMiniProgramNativeTag,
  isMiniProgramUVueNativeTag,
} from '@dcloudio/uni-shared'
import { compile } from '../src'
import { withModelModifiers } from '../../uni-mp-vue/src/helpers/withModelModifiers'
import { assert, miniProgram } from './testUtils'

describe('compiler: transform v-model', () => {
  test(`component v-model`, () => {
    assert(
      `<Comp v-model="model" />`,
      `<comp u-i="2a9ec0b0-0" bindupdateModelValue="{{a}}" u-p="{{b||''}}"/>`,
      `(_ctx, _cache) => {
  return { a: _o($event => _ctx.model = $event, "21"), b: _p({ modelValue: _ctx.model }) }
}`
    )
  })
  test(`component v-model with cache`, () => {
    assert(
      `<Comp v-model="model" />`,
      `<comp u-i="2a9ec0b0-0" bindupdateModelValue="{{a}}" u-p="{{b||''}}"/>`,
      `(_ctx, _cache) => {
  return { a: _o($event => _ctx.model = $event, "21"), b: _p({ modelValue: _ctx.model }) }
}`,
      {
        cacheHandlers: true,
      }
    )
  })
  test(`component v-model with number`, () => {
    assert(
      `<Comp v-model.number="model" />`,
      `<comp u-i="2a9ec0b0-0" bindupdateModelValue="{{a}}" u-p="{{b||''}}"/>`,
      `(_ctx, _cache) => {
  return { a: _o(_m($event => _ctx.model = $event, { number: true }, true), "94"), b: _p({ modelValue: _ctx.model }) }
}`,
      {
        cacheHandlers: true,
      }
    )
  })
  test(`component v-model with trim`, () => {
    assert(
      `<Comp v-model.trim="model" />`,
      `<comp u-i="2a9ec0b0-0" bindupdateModelValue="{{a}}" u-p="{{b||''}}"/>`,
      `(_ctx, _cache) => {
  return { a: _o(_m($event => _ctx.model = $event, { trim: true }, true), "d0"), b: _p({ modelValue: _ctx.model }) }
}`,
      {
        cacheHandlers: true,
      }
    )
  })
  test(`component v-model with number and trim`, () => {
    assert(
      `<Comp v-model.trim.number="model" />`,
      `<comp u-i="2a9ec0b0-0" bindupdateModelValue="{{a}}" u-p="{{b||''}}"/>`,
      `(_ctx, _cache) => {
  return { a: _o(_m($event => _ctx.model = $event, { trim: true, number: true }, true), "91"), b: _p({ modelValue: _ctx.model }) }
}`
    )
  })
  test(`input,textarea v-model`, () => {
    assert(
      `<input v-model="model" />`,
      `<input value="{{a}}" bindinput="{{b}}"/>`,
      `(_ctx, _cache) => {
  return { a: _ctx.model, b: _o($event => _ctx.model = $event.detail.value, "64") }
}`
    )
    assert(
      `<textarea v-model="model" />`,
      `<textarea value="{{a}}" bindinput="{{b}}"/>`,
      `(_ctx, _cache) => {
  return { a: _ctx.model, b: _o($event => _ctx.model = $event.detail.value, "16") }
}`
    )
  })
  test(`input v-model + v-on`, () => {
    assert(
      `<input @input="input" v-model="model" />`,
      `<input bindinput="{{a}}" value="{{b}}"/>`,
      `(_ctx, _cache) => {
  return { a: _o([$event => _ctx.model = $event.detail.value, _ctx.input], "e3"), b: _ctx.model }
}`
    )
  })
  test('switch v-model binds checked', () => {
    assert(
      `<view><switch v-model="enabled" /></view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><switch checked="{{a}}" bindchange="{{b}}"/></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _ctx.enabled, b: _o($event => _ctx.enabled = $event.detail.value, "7a"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })
  test('switch v-model updates before @change', () => {
    assert(
      `<view><switch v-model="enabled" @change="onChange" /></view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><switch bindchange="{{a}}" checked="{{b}}"/></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o([$event => _ctx.enabled = $event.detail.value, _ctx.onChange], "58"), b: _ctx.enabled, c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })
  test('switch v-model rejects a duplicate :checked', () => {
    expect(() =>
      assert(
        '<switch :disabled="disabled" :checked="initial" v-model="enabled" />',
        '',
        '',
        { isX: true }
      )
    ).toThrow(
      expect.objectContaining({
        code: DOMErrorCodes.X_V_MODEL_UNNECESSARY_VALUE,
      })
    )
  })
  test('switch v-model allows static checked', () => {
    const onError = jest.fn()
    assert('<switch checked v-model="enabled" />', '', '', {
      isX: true,
      onError,
    })
    expect(onError).not.toHaveBeenCalled()
  })
  test('switch v-model requires uni-app-x', () => {
    expect(() => assert('<switch v-model="enabled" />', '', '')).toThrow(
      expect.objectContaining({
        code: DOMErrorCodes.X_V_MODEL_ON_INVALID_ELEMENT,
      })
    )
  })
  test('Alipay picker updates v-model before @change', () => {
    const env = jest.replaceProperty(process, 'env', {
      ...process.env,
      UNI_PLATFORM: 'mp-alipay',
    })
    try {
      assert(
        `<view><picker v-model="selected" @change="onChange" /></view>`,
        `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><picker bindchange="{{a}}" value="{{b}}"/></view>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o([$event => _ctx.selected = $event.detail.value, _ctx.onChange], "c7", false, true), b: _ctx.selected, c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
        { isX: true }
      )
    } finally {
      env.restore()
    }
  })
  test('picker-view v-model updates before @change', () => {
    assert(
      `<view><picker-view v-model="selected" @change="onChange"><picker-view-column /></picker-view></view>`,
      `<view style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}"><picker-view bindchange="{{a}}" value="{{b}}"><picker-view-column/></picker-view></view>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o([$event => _ctx.selected = $event.detail.value, _ctx.onChange], "c7"), b: _ctx.selected, c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
      { isX: true }
    )
  })
  test('picker-view v-model rejects a duplicate :value', () => {
    expect(() =>
      assert(
        '<picker-view :indicator-style="style" :value="initial" v-model="selected" />',
        '',
        '',
        { isX: true }
      )
    ).toThrow(
      expect.objectContaining({
        code: DOMErrorCodes.X_V_MODEL_UNNECESSARY_VALUE,
      })
    )
  })
  test('picker-view v-model allows static value', () => {
    const onError = jest.fn()
    assert('<picker-view value="[1]" v-model="selected" />', '', '', {
      isX: true,
      onError,
    })
    expect(onError).not.toHaveBeenCalled()
  })
  test('picker-view v-model requires uni-app-x', () => {
    expect(() => assert('<picker-view v-model="selected" />', '', '')).toThrow(
      expect.objectContaining({
        code: DOMErrorCodes.X_V_MODEL_ON_INVALID_ELEMENT,
      })
    )
  })
  test(`slider v-model`, () => {
    assert(
      `<slider v-model="model" />`,
      `<slider value="{{a}}" bindchanging="{{b}}" bindchange="{{c}}"/>`,
      `(_ctx, _cache) => {
  return { a: _ctx.model, b: _o($event => _ctx.model = $event.detail.value, "29"), c: _o($event => _ctx.model = $event.detail.value, "29") }
}`
    )
  })
  test.each(['slider', 'input', 'textarea'])(
    `%s v-model rejects :value after another binding`,
    (tag) => {
      const onError = jest.fn()
      assert(`<${tag} :min="min" :value="value" v-model="model" />`, '', '', {
        onError,
      })
      expect(onError).toHaveBeenCalledTimes(1)
      expect(onError.mock.calls[0][0]).toMatchObject({
        code: DOMErrorCodes.X_V_MODEL_UNNECESSARY_VALUE,
      })
    }
  )
  test.each(['slider', 'input', 'textarea'])(
    `%s v-model keeps accepting a static value attribute`,
    (tag) => {
      const onError = jest.fn()
      assert(`<${tag} value="50" v-model="model" />`, '', '', { onError })
      expect(onError).not.toHaveBeenCalled()
    }
  )
  test(`slider v-model + v-on`, () => {
    for (const template of [
      `<slider v-model="model" @changing="onChanging" @change="onChange" />`,
      `<slider @changing="onChanging" @change="onChange" v-model="model" />`,
    ]) {
      assert(
        template,
        `<slider bindchanging="{{a}}" bindchange="{{b}}" value="{{c}}"/>`,
        `(_ctx, _cache) => {
  return { a: _o([$event => _ctx.model = $event.detail.value, _ctx.onChanging], "5c"), b: _o([$event => _ctx.model = $event.detail.value, _ctx.onChange], "11"), c: _ctx.model }
}`
      )
    }
  })
  test(`slider v-model with setup ref in uni-app-x`, () => {
    assert(
      `<slider v-model="model" />`,
      `<slider style="{{'--status-bar-height:' + a + ';' + ('--uni-safe-area-inset-bottom:' + b)}}" value="{{c}}" bindchanging="{{d}}" bindchange="{{e}}"/>`,
      `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: \`\${_ctx.u_s_b_h}px\`, b: \`\${_ctx.u_s_a_i_b}px\`, c: model.value, d: _o($event => model.value = $event.detail.value, "f7"), e: _o($event => model.value = $event.detail.value, "f7") }
  return __returned__
}`,
      { isX: true, bindingMetadata: { model: BindingTypes.SETUP_REF } }
    )
  })
  test.each([
    ['changing', 'onChanging', 'change', '5c'],
    ['change', 'onChange', 'changing', '11'],
  ])(`slider v-model with only @%s`, (event, handler, otherEvent, hash) => {
    assert(
      `<slider v-model="model" @${event}="${handler}" />`,
      `<slider bind${event}="{{a}}" value="{{b}}" bind${otherEvent}="{{c}}"/>`,
      `(_ctx, _cache) => {
  return { a: _o([$event => _ctx.model = $event.detail.value, _ctx.${handler}], "${hash}"), b: _ctx.model, c: _o($event => _ctx.model = $event.detail.value, "29") }
}`
    )
  })
  test(`slider updates model on changing and change independently`, () => {
    const { code } = compile(`<slider v-model="model" />`, {
      filename: 'foo.vue',
      mode: 'module',
      inline: true,
      prefixIdentifiers: true,
      isNativeTag: isMiniProgramNativeTag,
      miniProgram,
    })
    const render = new Function('_o', `return ${code}`)(
      (handler: Function) => handler
    )
    const context = { model: 50 }
    const { b: changing, c: change } = render(context, {})
    change({ detail: { value: 0 } })
    expect(context.model).toBe(0)
    changing({ detail: { value: 75 } })
    expect(context.model).toBe(75)
    change({ detail: { value: 100 } })
    expect(context.model).toBe(100)
  })
  describe('slider lazy modifier', () => {
    const env: Record<string, string | undefined> = process.env
    const originalPlatform = env.UNI_PLATFORM
    beforeEach(() => {
      env.UNI_PLATFORM = 'mp-weixin'
    })
    afterEach(() => {
      if (originalPlatform === undefined) {
        delete env.UNI_PLATFORM
      } else {
        env.UNI_PLATFORM = originalPlatform
      }
    })
    test.each<[boolean, string, string]>([
      [false, 'mp-weixin', '.lazy'],
      [false, 'mp-weixin', '.lazy.number'],
      [true, 'mp-weixin', '.lazy'],
      [true, 'mp-weixin', '.lazy.number'],
      [false, 'mp-alipay', '.lazy'],
      [false, 'mp-alipay', '.lazy.number'],
      [true, 'mp-alipay', '.lazy'],
      [true, 'mp-alipay', '.lazy.number'],
    ])('isX=%s platform=%s modifier=%s', (isX, platform, modifier) => {
      env.UNI_PLATFORM = platform
      const useLazy = isX && platform === 'mp-weixin'
      let template = ''
      const { code } = compile(
        `<slider v-model${modifier}="model" @changing="onChanging" @change="onChange" />`,
        {
          filename: 'foo.vue',
          mode: 'module',
          inline: true,
          prefixIdentifiers: true,
          isX,
          isNativeTag: isX
            ? isMiniProgramUVueNativeTag
            : isMiniProgramNativeTag,
          miniProgram: {
            ...miniProgram,
            emitFile({ source }) {
              template = source as string
              return ''
            },
          },
        }
      )
      const on = (handlers: Function | Function[]) => (event: unknown) => {
        for (const handler of ([] as Function[]).concat(handlers))
          handler(event)
      }
      const modifiers = jest.fn(withModelModifiers)
      const render = new Function('_o', '_m', `return ${code}`)(on, modifiers)
      const context = {
        model: 50,
        onChanging: jest.fn(() =>
          expect(context.model).toBe(useLazy ? 50 : 75)
        ),
        onChange: jest.fn(() => expect(context.model).toBe(0)),
      }
      const result = render(context, {})
      const changingKey = template.match(/bindchanging="\{\{(\w+)\}\}"/)![1]
      const changeKey = template.match(/bindchange="\{\{(\w+)\}\}"/)![1]
      result[changingKey]({ detail: { value: 75 } })
      expect(context.model).toBe(useLazy ? 50 : 75)
      result[changeKey]({
        detail: { value: modifier === '.lazy.number' ? '0' : 0 },
      })
      expect(context.model).toBe(0)
      expect(context.onChanging).toHaveBeenCalledTimes(1)
      expect(context.onChange).toHaveBeenCalledTimes(1)
      if (useLazy && modifier === '.lazy') {
        expect(modifiers).not.toHaveBeenCalled()
      } else {
        expect(modifiers).toHaveBeenCalledWith(expect.any(Function), {
          ...(useLazy ? {} : { lazy: true }),
          ...(modifier === '.lazy.number' ? { number: true } : {}),
        })
      }
    })
    test('slider v-model.lazy only generates a change listener', () => {
      let template = ''
      compile(`<slider v-model.lazy="model" />`, {
        filename: 'foo.vue',
        isX: true,
        isNativeTag: isMiniProgramUVueNativeTag,
        miniProgram: {
          ...miniProgram,
          emitFile({ source }) {
            template = source as string
            return ''
          },
        },
      })
      expect(template).toContain('bindchange=')
      expect(template).not.toContain('bindchanging=')
    })
  })
  test.each(['', '.number'])(
    `slider v-model%s in v-for updates before both user handlers`,
    (modifier) => {
      const { code } = compile(
        `<view v-for="item in items" :key="item.id"><slider v-model${modifier}="item.value" @changing="onChanging(item)" @change="onChange(item)" /></view>`,
        {
          filename: 'foo.vue',
          mode: 'module',
          inline: true,
          prefixIdentifiers: true,
          isNativeTag: isMiniProgramNativeTag,
          miniProgram: { ...miniProgram, event: { key: true } },
        }
      )
      const wrap = (handlers: Function | Function[]) => (event: unknown) => {
        for (const handler of ([] as Function[]).concat(handlers)) {
          handler(event)
        }
      }
      const render = new Function('_o', '_f', '_m', `return ${code}`)(
        wrap,
        (items: unknown[], callback: Function) =>
          items.map((item, i) => callback(item, i, i)),
        withModelModifiers
      )
      const context = {
        items: [
          { id: 1, value: 50 },
          { id: 2, value: 50 },
        ],
        onChanging: jest.fn((item) => expect(item.value).toBe(75)),
        onChange: jest.fn((item) => expect(item.value).toBe(0)),
      }
      const { a: items } = render(context, {})
      for (let i = 0; i < items.length; i++) {
        const { a: changing, b: change } = items[i]
        changing({ detail: { value: modifier ? '75' : 75 } })
        expect(context.items[i].value).toBe(75)
        change({ detail: { value: modifier ? '0' : 0 } })
        expect(context.items[i].value).toBe(0)
      }
      expect(context.onChanging).toHaveBeenCalledTimes(2)
      expect(context.onChange).toHaveBeenCalledTimes(2)
    }
  )
  test(`input v-model with number`, () => {
    assert(
      `<input v-model.number="model" />`,
      `<input value="{{a}}" bindinput="{{b}}"/>`,
      `(_ctx, _cache) => {
  return { a: _ctx.model, b: _o(_m($event => _ctx.model = $event.detail.value, { number: true }), "16") }
}`
    )
  })
  test(`input v-model with number and trim`, () => {
    assert(
      `<input v-model.trim.number="model" />`,
      `<input value="{{a}}" bindinput="{{b}}"/>`,
      `(_ctx, _cache) => {
  return { a: _ctx.model, b: _o(_m($event => _ctx.model = $event.detail.value, { trim: true, number: true }), "14") }
}`
    )
  })
  test(`input v-model.number + v-on`, () => {
    assert(
      `<input @input="input" v-model.number="model" />`,
      `<input bindinput="{{a}}" value="{{b}}"/>`,
      `(_ctx, _cache) => {
  return { a: _o([_m($event => _ctx.model = $event.detail.value, { number: true }), _ctx.input], "d3"), b: _ctx.model }
}`
    )
  })
  test(`input v-model + v-for`, () => {
    assert(
      `<view v-for="(item,index) in props" :key="index"><input v-model="formData[item]" @input="change" /></view>`,
      `<view wx:for="{{a}}" wx:for-item="item" wx:key="c"><input bindinput="{{item.a}}" value="{{item.b}}"/></view>`,
      `(_ctx, _cache) => {
  return { a: _f(props, (item, index, i0) => { return { a: _o([$event => formData[item] = $event.detail.value, change], index), b: formData[item], c: index }; }) }
}`,
      {
        inline: true,
        bindingMetadata: {
          formData: BindingTypes.SETUP_CONST,
          change: BindingTypes.SETUP_CONST,
          props: BindingTypes.LITERAL_CONST,
        },
        miniProgram: {
          ...miniProgram,
          event: {
            key: true,
          },
        },
      }
    )
  })

  describe('lazy modifier', () => {
    const env: Record<string, string | undefined> = process.env
    const originalEnv = {
      UNI_PLATFORM: env.UNI_PLATFORM,
    }

    beforeEach(() => {
      env.UNI_PLATFORM = 'mp-weixin'
    })

    afterEach(() => {
      if (originalEnv.UNI_PLATFORM === undefined) {
        delete env.UNI_PLATFORM
      } else {
        env.UNI_PLATFORM = originalEnv.UNI_PLATFORM
      }
    })

    test('input v-model.lazy', () => {
      assert(
        `<input v-model.lazy="model" />`,
        `<input style="{{'--status-bar-height:' + a + ';' + ('--uni-safe-area-inset-bottom:' + b)}}" value="{{c}}" bindchange="{{d}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: \`\${_ctx.u_s_b_h}px\`, b: \`\${_ctx.u_s_a_i_b}px\`, c: _ctx.model, d: _o($event => _ctx.model = $event.detail.value, "4c") }
  return __returned__
}`,
        { isX: true }
      )
    })

    test('input without lazy', () => {
      assert(
        `<input v-model="model" />`,
        `<input style="{{'--status-bar-height:' + a + ';' + ('--uni-safe-area-inset-bottom:' + b)}}" value="{{c}}" bindinput="{{d}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: \`\${_ctx.u_s_b_h}px\`, b: \`\${_ctx.u_s_a_i_b}px\`, c: _ctx.model, d: _o($event => _ctx.model = $event.detail.value, "64") }
  return __returned__
}`,
        { isX: true }
      )
    })

    test('non uni-app-x keeps input with lazy', () => {
      assert(
        `<input v-model.lazy="model" />`,
        `<input value="{{a}}" bindinput="{{b}}"/>`,
        `(_ctx, _cache) => {
  return { a: _ctx.model, b: _o(_m($event => _ctx.model = $event.detail.value, { lazy: true }), "f2") }
}`
      )
    })

    test('input v-model.lazy + v-on', () => {
      assert(
        `<input v-model.lazy="model" @input="onInput" @change="onChange" />`,
        `<input bindinput="{{a}}" bindchange="{{b}}" style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}" value="{{e}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o(_ctx.onInput, "6a"), b: _o([$event => _ctx.model = $event.detail.value, _ctx.onChange], "11"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\`, e: _ctx.model }
  return __returned__
}`,
        { isX: true }
      )
      assert(
        `<input @input="onInput" @change="onChange" v-model.lazy="model" />`,
        `<input bindinput="{{a}}" bindchange="{{b}}" style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}" value="{{e}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o(_ctx.onInput, "ee"), b: _o([$event => _ctx.model = $event.detail.value, _ctx.onChange], "11"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\`, e: _ctx.model }
  return __returned__
}`,
        { isX: true }
      )
      assert(
        `<input @change="onChange" v-model.lazy="model" @input="onInput" />`,
        `<input bindchange="{{a}}" bindinput="{{b}}" style="{{'--status-bar-height:' + c + ';' + ('--uni-safe-area-inset-bottom:' + d)}}" value="{{e}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o([$event => _ctx.model = $event.detail.value, _ctx.onChange], "11"), b: _o(_ctx.onInput, "ab"), c: \`\${_ctx.u_s_b_h}px\`, d: \`\${_ctx.u_s_a_i_b}px\`, e: _ctx.model }
  return __returned__
}`,
        { isX: true }
      )
      assert(
        `<input v-model.lazy="model" @input="onInput" />`,
        `<input bindinput="{{a}}" style="{{'--status-bar-height:' + b + ';' + ('--uni-safe-area-inset-bottom:' + c)}}" value="{{d}}" bindchange="{{e}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o(_ctx.onInput, "6a"), b: \`\${_ctx.u_s_b_h}px\`, c: \`\${_ctx.u_s_a_i_b}px\`, d: _ctx.model, e: _o($event => _ctx.model = $event.detail.value, "4c") }
  return __returned__
}`,
        { isX: true }
      )
    })

    test('input v-model.lazy with trim and number', () => {
      assert(
        `<input v-model.lazy.trim="model" @change="onChange" />`,
        `<input bindchange="{{a}}" style="{{'--status-bar-height:' + b + ';' + ('--uni-safe-area-inset-bottom:' + c)}}" value="{{d}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o([_m($event => _ctx.model = $event.detail.value, { trim: true }), _ctx.onChange], "69"), b: \`\${_ctx.u_s_b_h}px\`, c: \`\${_ctx.u_s_a_i_b}px\`, d: _ctx.model }
  return __returned__
}`,
        { isX: true }
      )
      assert(
        `<input v-model.lazy.number="model" @change="onChange" />`,
        `<input bindchange="{{a}}" style="{{'--status-bar-height:' + b + ';' + ('--uni-safe-area-inset-bottom:' + c)}}" value="{{d}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o([_m($event => _ctx.model = $event.detail.value, { number: true }), _ctx.onChange], "37"), b: \`\${_ctx.u_s_b_h}px\`, c: \`\${_ctx.u_s_a_i_b}px\`, d: _ctx.model }
  return __returned__
}`,
        { isX: true }
      )
      assert(
        `<input v-model.lazy.trim.number="model" />`,
        `<input style="{{'--status-bar-height:' + a + ';' + ('--uni-safe-area-inset-bottom:' + b)}}" value="{{c}}" bindchange="{{d}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: \`\${_ctx.u_s_b_h}px\`, b: \`\${_ctx.u_s_a_i_b}px\`, c: _ctx.model, d: _o(_m($event => _ctx.model = $event.detail.value, { trim: true, number: true }), "f1") }
  return __returned__
}`,
        { isX: true }
      )
    })

    test('input v-model.lazy + v-for', () => {
      assert(
        `<view v-for="item in items" :key="item.id"><input v-model.lazy="item.value" @change="onChange" /></view>`,
        `<view wx:for="{{a}}" wx:for-item="item" wx:key="c" style="{{'--status-bar-height:' + b + ';' + ('--uni-safe-area-inset-bottom:' + c)}}"><input bindchange="{{item.a}}" value="{{item.b}}"/></view>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _f(_ctx.items, (item, k0, i0) => { return { a: _o([$event => item.value = $event.detail.value, _ctx.onChange], item.id), b: item.value, c: item.id }; }), b: \`\${_ctx.u_s_b_h}px\`, c: \`\${_ctx.u_s_a_i_b}px\` }
  return __returned__
}`,
        { isX: true },
        { event: { key: true } }
      )
    })

    test('input v-model.lazy with setup ref', () => {
      assert(
        `<input v-model.lazy="model" />`,
        `<input style="{{'--status-bar-height:' + a + ';' + ('--uni-safe-area-inset-bottom:' + b)}}" value="{{c}}" bindchange="{{d}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: \`\${_ctx.u_s_b_h}px\`, b: \`\${_ctx.u_s_a_i_b}px\`, c: model.value, d: _o($event => model.value = $event.detail.value, "6d") }
  return __returned__
}`,
        { isX: true, bindingMetadata: { model: BindingTypes.SETUP_REF } }
      )
    })

    test('component v-model.lazy', () => {
      assert(
        `<CustomInput v-model.lazy="model" />`,
        `<custom-input u-i="2a9ec0b0-0" bindupdateModelValue="{{a}}" u-p="{{b||''}}"/>`,
        `(_ctx, _cache) => { "raw js"
  const __returned__ = { a: _o(_m($event => _ctx.model = $event, { lazy: true }, true), "8f"), b: _p({ modelValue: _ctx.model }) }
  return __returned__
}`,
        { isX: true }
      )
    })
  })
})
