import { assert } from './testUtils'

describe('mp-jd: transform v-model input', () => {
  test(`input v-model`, () => {
    assert(
      `<input v-model="model" />`,
      `<input data-e-o="{{a}}" value="{{b}}" bindinput="__e"/>`,
      `(_ctx, _cache) => {
  return { a: { 'input': _o($event => _ctx.model = $event.detail.value, "64") }, b: _ctx.model }
}`
    )
  })
  test(`textarea v-model`, () => {
    assert(
      `<textarea v-model="model" />`,
      `<textarea data-e-o="{{a}}" value="{{b}}" bindinput="__e"/>`,
      `(_ctx, _cache) => {
  return { a: { 'input': _o($event => _ctx.model = $event.detail.value, "16") }, b: _ctx.model }
}`
    )
  })
  test(`slider v-model + v-on`, () => {
    assert(
      `<slider v-model="model" @change="onChange" @changing="onChanging" />`,
      `<slider bindchange="{{a}}" bindchanging="{{b}}" value="{{c}}"/>`,
      `(_ctx, _cache) => {
  return { a: _o([$event => _ctx.model = $event.detail.value, _ctx.onChange], "11"), b: _o([$event => _ctx.model = $event.detail.value, _ctx.onChanging], "5c"), c: _ctx.model }
}`
    )
  })
})
