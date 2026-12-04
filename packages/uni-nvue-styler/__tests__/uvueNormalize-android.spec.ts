import { parse } from '../src'

function withDom2PropertyDocs(message: string, property: string) {
  return `${message} 详见：https://doc.dcloud.net.cn/uni-app-x/css/${property}.html#suggestion`
}

async function objectifierRule(input: string, options = {}) {
  const { code, messages } = await parse(input, {
    logLevel: 'NOTE',
    type: 'uvue',
    platform: 'app-android',
    ...options,
  })
  return {
    json: JSON.parse(code),
    // 只保留断言用到的字段，避免 Jest worker 序列化失败结果时遇到 PostCSS 节点的循环引用。
    messages: messages.map(({ type, text }) => ({ type, text })),
  }
}

describe('uvue-styler: normalize', () => {
  test.each([
    { dom2: false, keepUnitPx: false },
    { dom2: false, keepUnitPx: true },
    { dom2: true, keepUnitPx: false },
    { dom2: true, keepUnitPx: true },
  ])('行高长度保留单位 %j', async (options) => {
    const { json, messages } = await objectifierRule(
      '.foo { line-height: 16px; } .bar { line-height: 2em; } .baz { line-height: 1.5; }',
      options
    )
    expect(json).toEqual({
      foo: { '': { lineHeight: '16px' } },
      bar: { '': { lineHeight: '2em' } },
      baz: { '': { lineHeight: 1.5 } },
    })
    expect(messages).toHaveLength(0)
  })

  test('basic', async () => {
    const { json, messages } = await objectifierRule(`.foo{
color: #FF0000;
width: 200;
height: 200;
position: relative;
}`)
    expect(json).toEqual({
      foo: {
        '': {
          color: '#FF0000',
          width: 200,
          height: 200,
          position: 'relative',
        },
      },
    })
    expect(messages.length).toBe(0)
  })

  test('length', async () => {
    const { json, messages } = await objectifierRule(`.foo{
width: 200px;
minWidth: 100px;
maxWidth: max-content;
height: 100%;
paddingLeft: 300;
borderWidth: 1pt;
left: 0;
right: 0px;
top: auto;
bottom: 100%;
marginRight: asdf;
paddingTop: 11upx;
paddingBottom: 11rpx;
}`)
    expect(json).toEqual({
      foo: {
        '': {
          width: 200,
          minWidth: 100,
          height: '100%',
          paddingLeft: 300,
          left: 0,
          right: 0,
          top: 'auto',
          bottom: '100%',
          paddingBottom: '11rpx',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `max-content` is not supported for `max-width` (supported values are: `number`|`pixel`|`percent`)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `1pt` is not supported for `border-width` (supported values are: `number`|`pixel`|`thin`|`medium`|`thick`)',
      })
    )
    expect(messages[2]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `asdf` is not supported for `margin-right` (supported values are: `number`|`pixel`|`percent`|`auto`)',
      })
    )
    expect(messages[3]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `11upx` is not supported for `padding-top` (supported values are: `number`|`pixel`|`percent`)',
      })
    )
  })

  test('最小和最大宽高支持百分比', async () => {
    const { json, messages } = await objectifierRule(`.foo {
min-width: 25%;
max-width: 75%;
min-height: 20%;
max-height: 80%;
}`)
    expect(json).toEqual({
      foo: {
        '': {
          minWidth: '25%',
          maxWidth: '75%',
          minHeight: '20%',
          maxHeight: '80%',
        },
      },
    })
    expect(messages).toHaveLength(0)
  })

  test('enum', async () => {
    const { json, messages } = await objectifierRule(`.foo{
position: absolute;
display: flex;
flexDirection: row;
alignItems: baseline;
alignContent: stretch;
justifyContent: center;
flexWrap: nowrap;
overflow: auto;
boxSizing: content-box;
backgroundClip: padding-box;
borderLeftStyle: solid;
borderRightStyle: abc;
}`)
    expect(json).toEqual({
      foo: {
        '': {
          position: 'absolute',
          display: 'flex',
          flexDirection: 'row',
          alignContent: 'stretch',
          justifyContent: 'center',
          flexWrap: 'nowrap',
          boxSizing: 'content-box',
          borderLeftStyle: 'solid',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `baseline` is not supported for `align-items` (supported values are: `center`|`flex-start`|`flex-end`|`stretch`)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `auto` is not supported for `overflow` (supported values are: `visible`|`hidden`)',
      })
    )
    expect(messages[2]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `padding-box` is not supported for `background-clip`',
      })
    )
    expect(messages[3]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `abc` is not supported for `border-right-style` (supported values are: `none`|`solid`|`dashed`|`dotted`)',
      })
    )
  })

  test('border shorthand invalid style', async () => {
    const { json, messages } = await objectifierRule(`.foo{
border-bottom: 14px double #8e44ad;
}`)
    expect(json).toEqual({
      foo: {
        '': {
          borderBottomColor: '#8e44ad',
          borderBottomWidth: 14,
        },
      },
    })
    expect(messages).toHaveLength(1)
    expect(messages[0]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `double` is not supported for `border-bottom-style` (supported values are: `none`|`solid`|`dashed`|`dotted`)',
      })
    )
  })

  test('combined: length percentage enum', async () => {
    const { json, messages } = await objectifierRule(`.foo{
width: 200px;
maxWidth: 500px;
height: max-content;
marginLeft: 10px;
marginRight: 10rpx;
marginTop: 10%;
marginBottom: auto;
top: 20%;
bottom: 30xx;
left: auto;
right: abc;
flexBasis: fill;
}`)
    expect(json).toEqual({
      foo: {
        '': {
          width: 200,
          maxWidth: 500,
          marginLeft: 10,
          marginRight: '10rpx',
          marginTop: '10%',
          marginBottom: 'auto',
          top: '20%',
          left: 'auto',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `max-content` is not supported for `height` (supported values are: `number`|`pixel`|`percent`|`auto`)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `30xx` is not supported for `bottom` (supported values are: `number`|`pixel`|`percent`|`auto`)',
      })
    )
    expect(messages[2]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `abc` is not supported for `right` (supported values are: `number`|`pixel`|`percent`|`auto`)',
      })
    )
    expect(messages[3]).toEqual(
      expect.objectContaining({
        type: 'warning',
        text: 'ERROR: property value `fill` is not supported for `flex-basis` (supported values are: `number`|`pixel`|`percent`|`auto`)',
      })
    )
  })

  test('number', async () => {
    const { json, messages } = await objectifierRule(`
.foo{
  opacity: 1
},
.bar{
  opacity: 0.5
},
.baz{
  opacity: a
},
.boo{
  opacity: 0.5a
},
.zero{
  opacity: 0
}
`)
    expect(json).toEqual({
      foo: {
        '': {
          opacity: 1,
        },
      },
      bar: {
        '': {
          opacity: 0.5,
        },
      },
      zero: {
        '': {
          opacity: 0,
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `a` is not supported for `opacity` (supported values are: `number`)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `0.5a` is not supported for `opacity` (supported values are: `number`)',
      })
    )
  })
  test('integer', async () => {
    const { json, messages } = await objectifierRule(`
.foo{
  lines: 1;
  zIndex: 1;
},
.bar{
  lines: 0.5;
  zIndex: 0.5;
},
.baz{
  lines: a
},
.boo{
  lines: 0.5a
},
.zero{
  lines: 0
}
`)
    expect(json).toEqual({
      foo: {
        '': {
          lines: 1,
          zIndex: 1,
        },
      },
      zero: {
        '': {
          lines: 0,
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `0.5` is not supported for `lines` (supported values are: `integer`)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `0.5` is not supported for `z-index` (supported values are: `integer`)',
      })
    )
    expect(messages[2]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `a` is not supported for `lines` (supported values are: `integer`)',
      })
    )
    expect(messages[3]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `0.5a` is not supported for `lines` (supported values are: `integer`)',
      })
    )
  })
  test('color', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  color: #FF0000;
  background-color: #ff0000;
},
.bar {
  color: #F00;
  background-color: #f00
},
.baz {
  color: red;
  background-color: lightpink
},
.rgba {
  color: rgb(23, 0, 255);
  background-color: rgba(234, 45, 99, .4)
},
.transparent {
  color: transparent;
  background-color: asdf
},
.errRgba {
  color: rgb(266,0,255);
  background-color: rgba(234,45,99,1.3)
}
`)
    expect(json).toEqual({
      foo: {
        '': {
          color: '#FF0000',
          backgroundColor: '#ff0000',
        },
      },
      bar: {
        '': {
          color: '#FF0000',
          backgroundColor: '#ff0000',
        },
      },
      baz: {
        '': {
          color: '#FF0000',
          backgroundColor: '#FFB6C1',
        },
      },
      rgba: {
        '': {
          color: 'rgb(23,0,255)',
          backgroundColor: 'rgba(234,45,99,0.4)',
        },
      },
      transparent: {
        '': {
          color: 'rgba(0,0,0,0)',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'NOTE: property value `#F00` is autofixed to `#FF0000`',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        text: 'NOTE: property value `#f00` is autofixed to `#ff0000`',
      })
    )
    expect(messages[2]).toEqual(
      expect.objectContaining({
        text: 'NOTE: property value `red` is autofixed to `#FF0000`',
      })
    )
    expect(messages[3]).toEqual(
      expect.objectContaining({
        text: 'NOTE: property value `lightpink` is autofixed to `#FFB6C1`',
      })
    )
    expect(messages[4]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `asdf` is not valid for `background-color`',
      })
    )
    expect(messages[5]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `rgb(266,0,255)` is not valid for `color`',
      })
    )
    expect(messages[6]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `rgba(234,45,99,1.3)` is not valid for `background-color`',
      })
    )
  })

  test('string', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  fontFamily: "Gill Sans", sans-serif;
}
.bar {
  fontFamily: 'Goudy Bookletter 1911', sans-serif;
}
`)
    expect(json).toEqual({
      foo: {
        '': {
          fontFamily: 'Gill Sans, sans-serif',
        },
      },
      bar: {
        '': {
          fontFamily: 'Goudy Bookletter 1911, sans-serif',
        },
      },
    })
    expect(messages.length).toEqual(0)
  })

  test('image', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  backgroundImage: linear-gradient(
    to bottom,
    rgba(255,255,0,0.5),
    rgba(0,0,255,0.5)
  );
}
.bar {
  backgroundImage: url("test.png");
}
.baz {
  backgroundImage: linear-gradient(to bottom,rgba(255,255,0,0.5),rgba(0,0,255,0.5));
}
`)
    expect(json).toEqual({
      foo: {
        '': {
          backgroundImage: `linear-gradient(\n    to bottom,\n    rgba(255,255,0,0.5),\n    rgba(0,0,255,0.5)\n  )`,
        },
      },
      baz: {
        '': {
          backgroundImage: `linear-gradient(to bottom,rgba(255,255,0,0.5),rgba(0,0,255,0.5))`,
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `url("test.png")` is not supported for `background-image` (supported values are: `linear-gradient`|`none`)',
      })
    )
  })

  test('shorthand', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  margin: 100px;
  padding: 50px;
  flex-flow: row nowrap;
}
.bar {
  margin: 
    10px auto;
  flex-flow: row;
  padding: 10px auto;
}
.baz {
  margin: 
    10rpx 
    20px 
    30px;
  padding: 10px 
    20px 30px 40rpx;
}
.boo {
  margin: abc;
}
`)

    expect(json).toEqual({
      foo: {
        '': {
          marginLeft: 100,
          marginRight: 100,
          marginTop: 100,
          marginBottom: 100,
          paddingLeft: 50,
          paddingRight: 50,
          paddingTop: 50,
          paddingBottom: 50,
          flexDirection: 'row',
          flexWrap: 'nowrap',
        },
      },
      bar: {
        '': {
          marginTop: 10,
          marginBottom: 10,
          marginLeft: 'auto',
          marginRight: 'auto',
          paddingBottom: 10,
          paddingTop: 10,
          flexDirection: 'row',
          flexWrap: 'nowrap',
        },
      },
      baz: {
        '': {
          marginTop: '10rpx',
          marginBottom: 30,
          marginLeft: 20,
          marginRight: 20,
          paddingTop: 10,
          paddingBottom: 30,
          paddingLeft: '40rpx',
          paddingRight: 20,
        },
      },
    })

    expect(messages.length).toEqual(6)

    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `auto` is not supported for `padding-right` (supported values are: `number`|`pixel`|`percent`)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `auto` is not supported for `padding-left` (supported values are: `number`|`pixel`|`percent`)',
      })
    )
    expect(messages[2]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `abc` is not supported for `margin-top` (supported values are: `number`|`pixel`|`percent`|`auto`)',
      })
    )
    expect(messages[3]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `abc` is not supported for `margin-right` (supported values are: `number`|`pixel`|`percent`|`auto`)',
      })
    )
    expect(messages[4]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `abc` is not supported for `margin-bottom` (supported values are: `number`|`pixel`|`percent`|`auto`)',
      })
    )
    expect(messages[5]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `abc` is not supported for `margin-left` (supported values are: `number`|`pixel`|`percent`|`auto`)',
      })
    )
  })
  test('shorthand flex', async () => {
    const { json, messages } = await objectifierRule(`
.flex {
  flex: 1;
  flex: auto;
  flex: 1 2;
  flex: 1 2 auto;
  flex: none;
}
.flex1 {
  flex: min-content;
  flex: 2 unset;
  flex: 1 abc 100px;
}
`)

    // expect(Object.keys(json)).toEqual(['flex'])
    expect(json).toEqual({
      flex: {
        '': {
          flexBasis: 'auto',
          flexGrow: 0,
          flexShrink: 0,
        },
      },
      flex1: {
        '': {
          flexGrow: 2,
          flexShrink: 1,
        },
      },
    })
    expect(messages.length).toBe(3)

    expect(messages[0].text).toBe(
      'ERROR: property value `1 abc 100px` is not supported for `flex` (supported values are: `number`|`pixel`|`initial`|`auto`|`none`)'
    )
    expect(messages[1].text).toBe(
      'ERROR: property value `min-content` is not supported for `flex-basis` (supported values are: `number`|`pixel`|`percent`|`auto`)'
    )

    expect(messages[2].text).toBe(
      'ERROR: property value `unset` is not supported for `flex-basis` (supported values are: `number`|`pixel`|`percent`|`auto`)'
    )
  })

  test('@font-face', async () => {
    const { json, messages } = await objectifierRule(`
@font-face {
  fontFamily: "font-family";
  src: url("font file url") format("woff");
  fontWeight: bold;
  fontStyle: normal;
}
.foo {
  src: url("font file url") format("woff");
  fontWeight: bold;
  fontStyle: normal;
}
`)
    expect(json).toEqual({
      '@FONT-FACE': [
        {
          fontFamily: 'font-family',
          src: 'url("font file url") format("woff")',
        },
      ],
      foo: {
        '': {
          fontWeight: 'bold',
          fontStyle: 'normal',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property `font-weight` is not supported for `@font-face` (supported properties are: `font-family`|`src`)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property `font-style` is not supported for `@font-face` (supported properties are: `font-family`|`src`)',
      })
    )
    expect(messages[2]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `src` is not a standard property name (may not be supported)',
      })
    )
  })

  test('transition-property', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  transition-property: margin-top
}
.bar {
  transition-property: height
}
.foobar {
  transition-property: margin-top, height
}
.baz {
  transition-property: abc
}
`)
    expect(json).toEqual({
      '@TRANSITION': {
        bar: {
          property: 'height',
        },
        foo: {
          property: 'marginTop',
        },
        foobar: {
          property: 'marginTop,height',
        },
      },
      foo: {
        '': {
          transitionProperty: 'marginTop',
        },
      },
      bar: {
        '': {
          transitionProperty: 'height',
        },
      },
      foobar: {
        '': {
          transitionProperty: 'marginTop,height',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `abc` is not supported for `transition-property` (supported values are: `css property`)',
      })
    )
  })
  test('transition-duration & transition-delay', async () => {
    const { json, messages } = await objectifierRule(`
.foo{
  transition-duration: 200ms;
  transition-delay: abc
},
.bar{
  transition-duration: 200;
  transition-delay: 0.5s
}
`)
    expect(json).toEqual({
      '@TRANSITION': {
        bar: {
          delay: '0.5s',
        },
        foo: {
          duration: '200ms',
        },
      },
      foo: {
        '': {
          transitionDuration: '200ms',
        },
      },
      bar: {
        '': {
          transitionDelay: '0.5s',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `abc` is not supported for `transition-delay` (supported values are: `number of seconds`|`milliseconds`)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `200` is not supported for `transition-duration` (supported values are: `number of seconds`|`milliseconds`)',
      })
    )
  })
  test('transition shorthand accepts a negative delay', async () => {
    const { json, messages } = await objectifierRule(`
  .foo {
    transition: opacity 1s ease -100ms
  }
  `)

    expect(json).toEqual({
      '@TRANSITION': {
        foo: {
          delay: '-100ms',
          duration: '1s',
          property: 'opacity',
          timingFunction: 'ease',
        },
      },
      foo: {
        '': {
          transitionDelay: '-100ms',
          transitionDuration: '1s',
          transitionProperty: 'opacity',
          transitionTimingFunction: 'ease',
        },
      },
    })
    expect(messages).toHaveLength(0)
  })
  test('transition-timing-function', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  transition-timing-function: ease-in-out
}
.bar {
  transition-timing-function: cubic-bezier(.88, 1.0, -0.67, 1.37)
}
.baz {
  transition-timing-function: abc
}
`)
    expect(json).toEqual({
      '@TRANSITION': {
        bar: {
          timingFunction: 'cubic-bezier(0.88,1,-0.67,1.37)',
        },
        foo: {
          timingFunction: 'ease-in-out',
        },
      },
      foo: {
        '': {
          transitionTimingFunction: 'ease-in-out',
        },
      },
      bar: {
        '': {
          transitionTimingFunction: 'cubic-bezier(0.88,1,-0.67,1.37)',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'ERROR: property value `abc` is not supported for `transition-timing-function` (supported values are: `linear`|`ease`|`ease-in`|`ease-out`|`ease-in-out`|`cubic-bezier(n,n,n,n)`)',
      })
    )
  })

  test('animation properties', async () => {
    const { json, messages } = await objectifierRule(
      `
.foo {
  animation-name: fade, slide;
  animation-duration: 200ms, 1s;
  animation-delay: -100ms, +0s;
  animation-direction: normal, alternate;
  animation-fill-mode: forwards;
  animation-iteration-count: 2, infinite;
  animation-play-state: running, paused;
  animation-timing-function: ease-in, cubic-bezier(.42, 0, 1, 1);
}
.shorthand {
  animation: fade 200ms ease-in -100ms 2 alternate forwards paused, slide 1s cubic-bezier(.42, 0, 1, 1);
}
.override {
  animation-name: original;
  animation: fade 200ms forwards;
  animation-duration: 1s;
}
.keyword {
  animation-name: None;
  animation-delay: +1s;
}
.none-shorthand {
  animation: none 1s forwards;
}
.variable {
  animation: var(--animation);
}
.mixed-variable {
  animation: fade var(--duration);
}
`,
      { dom2: true }
    )
    expect(json).toEqual({
      foo: {
        '': {
          animationName: 'fade,slide',
          animationDuration: '200ms,1s',
          animationDelay: '-100ms,+0s',
          animationDirection: 'normal,alternate',
          animationFillMode: 'forwards',
          animationIterationCount: '2,infinite',
          animationPlayState: 'running,paused',
          animationTimingFunction: 'ease-in,cubic-bezier(0.42,0,1,1)',
        },
      },
      shorthand: {
        '': {
          animationName: 'fade,slide',
          animationDuration: '200ms,1s',
          animationDelay: '-100ms,0s',
          animationTimingFunction: 'ease-in,cubic-bezier(0.42,0,1,1)',
          animationIterationCount: '2,1',
          animationDirection: 'alternate,normal',
          animationFillMode: 'forwards,forwards',
          animationPlayState: 'paused,running',
        },
      },
      override: {
        '': {
          animationName: 'fade',
          animationDuration: '1s',
          animationDelay: '0s',
          animationTimingFunction: 'ease',
          animationIterationCount: 1,
          animationDirection: 'normal',
          animationFillMode: 'forwards',
          animationPlayState: 'running',
        },
      },
      keyword: {
        '': {
          animationName: 'none',
          animationDelay: '+1s',
        },
      },
      'none-shorthand': {
        '': {
          animationName: 'none',
          animationDuration: '1s',
          animationDelay: '0s',
          animationTimingFunction: 'ease',
          animationIterationCount: 1,
          animationDirection: 'normal',
          animationFillMode: 'forwards',
          animationPlayState: 'running',
        },
      },
      variable: {
        '': {
          animationName: 'var(--animation)',
          animationDuration: 'var(--animation)',
          animationDelay: 'var(--animation)',
          animationTimingFunction: 'var(--animation)',
          animationIterationCount: 'var(--animation)',
          animationDirection: 'var(--animation)',
          animationFillMode: 'var(--animation)',
          animationPlayState: 'var(--animation)',
        },
      },
      'mixed-variable': {
        '': {
          animationName: 'fade var(--duration)',
          animationDuration: 'fade var(--duration)',
          animationDelay: 'fade var(--duration)',
          animationTimingFunction: 'fade var(--duration)',
          animationIterationCount: 'fade var(--duration)',
          animationDirection: 'fade var(--duration)',
          animationFillMode: 'fade var(--duration)',
          animationPlayState: 'fade var(--duration)',
        },
      },
    })
    expect(messages).toHaveLength(0)
  })

  test('unsupported animation properties', async () => {
    const { json, messages } = await objectifierRule(
      `
.foo {
  animation-composition: add;
}
`,
      { dom2: true }
    )
    expect(json).toEqual({
      foo: {
        '': {
          animationComposition: 'add',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: withDom2PropertyDocs(
          'WARNING: `animation-composition` is not a standard property name (may not be supported)',
          'animation-composition'
        ),
      })
    )
  })

  test('animation values respect dom2 platform support', async () => {
    const { json, messages } = await objectifierRule(
      `
.longhand {
  animation-name: fade;
  animation-direction: reverse, alternate-reverse;
  animation-fill-mode: none, backwards, both;
}
.shorthand {
  animation: fade 1s reverse both;
}
.none-fill {
  animation: fade 1s none;
}
.missing-fill {
  animation: fade 1s;
}
`,
      { dom2: true }
    )
    expect(json).toEqual({
      longhand: {
        '': {
          animationName: 'fade',
        },
      },
      'missing-fill': {
        '': {
          animationName: 'fade',
          animationDuration: '1s',
          animationDelay: '0s',
          animationTimingFunction: 'ease',
          animationIterationCount: 1,
          animationDirection: 'normal',
          animationFillMode: 'forwards',
          animationPlayState: 'running',
        },
      },
    })
    expect(messages.map((message) => message.text)).toEqual([
      withDom2PropertyDocs(
        'ERROR: property value `reverse, alternate-reverse` is not supported for `animation-direction` (supported values are: `alternate`|`normal`)',
        'animation-direction'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `none, backwards, both` is not supported for `animation-fill-mode` (supported values are: `forwards`)',
        'animation-fill-mode'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `reverse` is not supported for `animation-direction` (supported values are: `alternate`|`normal`)',
        'animation-direction'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `both` is not supported for `animation-fill-mode` (supported values are: `forwards`)',
        'animation-fill-mode'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `none` is not supported for `animation-fill-mode` (supported values are: `forwards`)',
        'animation-fill-mode'
      ),
    ])
  })

  test('animation direction respects harmony dom2 platform support', async () => {
    const { json, messages } = await objectifierRule(
      `
.longhand {
  animation-name: fade;
  animation-direction: reverse, alternate-reverse;
  animation-fill-mode: none;
}
.shorthand {
  animation: fade 1s reverse forwards;
}
`,
      { dom2: true, platform: 'app-harmony' }
    )
    expect(json).toEqual({
      longhand: {
        '': {
          animationName: 'fade',
          animationDirection: 'reverse,alternate-reverse',
        },
      },
      shorthand: {
        '': {
          animationName: 'fade',
          animationDuration: '1s',
          animationDelay: '0s',
          animationTimingFunction: 'ease',
          animationIterationCount: 1,
          animationDirection: 'reverse',
          animationFillMode: 'forwards',
          animationPlayState: 'running',
        },
      },
    })
    expect(messages.map((message) => message.text)).toEqual([
      withDom2PropertyDocs(
        'ERROR: property value `none` is not supported for `animation-fill-mode` (supported values are: `forwards`)',
        'animation-fill-mode'
      ),
    ])
  })

  test('animation keywords are case-insensitive', async () => {
    const { json, messages } = await objectifierRule(
      `
.shorthand {
  animation: fade 1S EASE-IN +1 ALTERNATE FORWARDS PAUSED;
}
.longhand {
  animation-delay: +1S;
  animation-direction: ALTERNATE;
  animation-duration: 200MS;
  animation-fill-mode: FORWARDS;
  animation-iteration-count: +1, INFINITE;
  animation-name: None;
  animation-play-state: PAUSED;
  animation-timing-function: EASE-OUT, CUBIC-BEZIER(.42, 0, 1, 1);
}
`,
      { dom2: true }
    )
    expect(json).toEqual({
      shorthand: {
        '': {
          animationName: 'fade',
          animationDuration: '1s',
          animationDelay: '0s',
          animationTimingFunction: 'ease-in',
          animationIterationCount: 1,
          animationDirection: 'alternate',
          animationFillMode: 'forwards',
          animationPlayState: 'paused',
        },
      },
      longhand: {
        '': {
          animationDelay: '+1s',
          animationDirection: 'alternate',
          animationDuration: '200ms',
          animationFillMode: 'forwards',
          animationIterationCount: '1,infinite',
          animationName: 'none',
          animationPlayState: 'paused',
          animationTimingFunction: 'ease-out,cubic-bezier(0.42,0,1,1)',
        },
      },
    })
    expect(messages).toHaveLength(0)
  })

  test('invalid animation property values', async () => {
    const { json, messages } = await objectifierRule(
      `
.foo {
  animation-duration: -1s;
  animation-duration: 1.s;
  animation-delay: pending;
  animation-direction: sideways;
  animation-iteration-count: -1;
  animation-timing-function: steps(2);
  animation-timing-function: linear(0, 1);
}
.invalid-time-count {
  animation: fade 1s 2s 3s;
}
.unsupported-steps {
  animation: fade 1s steps(2);
}
.duplicate-name {
  animation: fade auto ease;
}
`,
      { dom2: true }
    )
    expect(json).toEqual({})
    expect(messages.map((message) => message.text)).toEqual([
      withDom2PropertyDocs(
        'ERROR: property value `-1s` is not supported for `animation-duration` (supported values are: `non-negative time`)',
        'animation-duration'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `1.s` is not supported for `animation-duration` (supported values are: `non-negative time`)',
        'animation-duration'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `pending` is not supported for `animation-delay` (supported values are: `time`)',
        'animation-delay'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `sideways` is not supported for `animation-direction` (supported values are: `alternate`|`normal`)',
        'animation-direction'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `-1` is not supported for `animation-iteration-count` (supported values are: `non-negative number`|`infinite`)',
        'animation-iteration-count'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `steps(2)` is not supported for `animation-timing-function` (supported values are: `linear`|`ease`|`ease-in`|`ease-out`|`ease-in-out`|`cubic-bezier(n,n,n,n)`)',
        'animation-timing-function'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `linear(0, 1)` is not supported for `animation-timing-function` (supported values are: `linear`|`ease`|`ease-in`|`ease-out`|`ease-in-out`|`cubic-bezier(n,n,n,n)`)',
        'animation-timing-function'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `fade 1s 2s 3s` is not valid for `animation`',
        'animation'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `fade 1s steps(2)` is not valid for `animation`',
        'animation'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `fade auto ease` is not valid for `animation`',
        'animation'
      ),
    ])
  })

  test('animation values must fit runtime numeric types', async () => {
    const tooLargeFloat = '9'.repeat(39)
    const tooLargeDouble = '9'.repeat(400)
    const { json, messages } = await objectifierRule(
      `
.foo {
  animation-duration: ${tooLargeFloat}ms;
  animation-delay: -${tooLargeFloat}s;
  animation-iteration-count: ${tooLargeDouble};
  animation-timing-function: cubic-bezier(${tooLargeFloat}, 0, 1, 1);
}
`,
      { dom2: true }
    )

    expect(json).toEqual({})
    expect(messages.map((message) => message.text)).toEqual([
      withDom2PropertyDocs(
        `ERROR: property value \`${tooLargeFloat}ms\` is not supported for \`animation-duration\` (supported values are: \`non-negative time\`)`,
        'animation-duration'
      ),
      withDom2PropertyDocs(
        `ERROR: property value \`-${tooLargeFloat}s\` is not supported for \`animation-delay\` (supported values are: \`time\`)`,
        'animation-delay'
      ),
      withDom2PropertyDocs(
        `ERROR: property value \`${tooLargeDouble}\` is not supported for \`animation-iteration-count\` (supported values are: \`non-negative number\`|\`infinite\`)`,
        'animation-iteration-count'
      ),
      withDom2PropertyDocs(
        `ERROR: property value \`cubic-bezier(${tooLargeFloat}, 0, 1, 1)\` is not supported for \`animation-timing-function\` (supported values are: \`linear\`|\`ease\`|\`ease-in\`|\`ease-out\`|\`ease-in-out\`|\`cubic-bezier(n,n,n,n)\`)`,
        'animation-timing-function'
      ),
    ])
  })

  test('animation decimals do not use exponent notation', async () => {
    const { json, messages } = await objectifierRule(
      `
.foo {
  animation-iteration-count: 0.0000001, 9007199254740993;
  animation-timing-function: cubic-bezier(0.0000001, 0, 1, 1);
}
`,
      { dom2: true }
    )

    expect(json).toEqual({
      foo: {
        '': {
          animationIterationCount: '0.0000001,9007199254740993',
          animationTimingFunction: 'cubic-bezier(0.0000001,0,1,1)',
        },
      },
    })
    expect(messages).toHaveLength(0)
  })

  test('remove px unit', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  width: 200px;
  line-height: 16px;
  flex: 30px;
}
.bar {
  line-height: 1.5;
  flex: 1;
}
.baz {
  line-height: 2em;
  flex: 1 30px 2;
}
.boo {
  line-height: abc;
  flex: 1 abc;
}
`)
    expect(json).toEqual({
      foo: {
        '': {
          width: 200,
          lineHeight: '16px',
          flexBasis: '30px',
          flexGrow: 1,
          flexShrink: 1,
        },
      },
      bar: {
        '': {
          lineHeight: 1.5,
          flexBasis: '0%',
          flexGrow: 1,
          flexShrink: 1,
        },
      },
      baz: {
        '': {
          flex: '1 30px 2',
          lineHeight: '2em',
        },
      },
      boo: {
        '': {
          flexGrow: 1,
          flexShrink: 1,
        },
      },
    })
    expect(messages.length).toEqual(2)
    expect(messages[0].text).toBe(
      'ERROR: property value `abc` is not supported for `line-height` (supported values are: `number`|`pixel`|`em`|`normal`)'
    )
    expect(messages[1].text).toBe(
      'ERROR: property value `abc` is not supported for `flex-basis` (supported values are: `number`|`pixel`|`percent`|`auto`)'
    )
  })
  test('current platform unsupported', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  textDecoration: underline dotted red;
  textDecorationColor: #21ff21;
  textDecorationStyle: dotted;
  textOverflow: ellipsis;
}
`)
    expect(json).toEqual({
      foo: {
        '': {
          textDecoration: 'underline dotted red',
          textDecorationColor: '#21ff21',
          textDecorationStyle: 'dotted',
          textOverflow: 'ellipsis',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `text-decoration` is not a standard property name (may not be supported)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `text-decoration-color` is not a standard property name (may not be supported)',
      })
    )
    expect(messages[2]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `text-decoration-style` is not a standard property name (may not be supported)',
      })
    )
  })
  test('unknown', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  background: #ff0000;
  abc: 123;
  def: 456px;
  ghi: 789pt;
  AbcDef: 456;
  abcDef: abc
}
`)
    expect(json).toEqual({
      foo: {
        '': {
          backgroundColor: '#ff0000',
          backgroundImage: 'none',
          abc: 123,
          def: '456px',
          ghi: '789pt',
          AbcDef: 456,
          abcDef: 'abc',
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `abc` is not a standard property name (may not be supported)',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `def` is not a standard property name (may not be supported)',
      })
    )
    expect(messages[2]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `ghi` is not a standard property name (may not be supported)',
      })
    )
    expect(messages[3]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `-abc-def` is not a standard property name (may not be supported)',
      })
    )
    expect(messages[4]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `abc-def` is not a standard property name (may not be supported)',
      })
    )
  })
  test('complex style code', async () => {
    const { json, messages } = await objectifierRule(`
.foo {
  color: red;
  WebkitTransform: rotate(90deg);
  width: 200px
}
`)
    expect(json).toEqual({
      foo: {
        '': {
          color: '#FF0000',
          WebkitTransform: 'rotate(90deg)',
          width: 200,
        },
      },
    })
    expect(messages[0]).toEqual(
      expect.objectContaining({
        text: 'NOTE: property value `red` is autofixed to `#FF0000`',
      })
    )
    expect(messages[1]).toEqual(
      expect.objectContaining({
        text: 'WARNING: `-webkit-transform` is not a standard property name (may not be supported)',
      })
    )
  })

  test('多次出现 border 不同形式，保证最后一个生效', async () => {
    const { json } = await objectifierRule(`
.test {
		border-left-color: red;
	}

	.test {
		width: 100px;
		height: 100px;
		border-width: 1px;
		border-color: blue;
		/* border-left-color: blue;border-top-color: blue;border-bottom-color: blue;border-right-color: blue; */
		border-style: solid;
	}
`)
    expect(json).toEqual({
      test: {
        '': {
          borderTopColor: '#0000FF',
          borderRightColor: '#0000FF',
          borderBottomColor: '#0000FF',
          borderLeftColor: '#0000FF',
          borderTopStyle: 'solid',
          borderRightStyle: 'solid',
          borderBottomStyle: 'solid',
          borderLeftStyle: 'solid',
          borderTopWidth: 1,
          borderRightWidth: 1,
          borderBottomWidth: 1,
          borderLeftWidth: 1,
          height: 100,
          width: 100,
        },
      },
    })
  })

  test('@media rules', async () => {
    const { json, messages } = await objectifierRule(`
@media (prefers-color-scheme: dark) {
	.k--root {
		/* 文本颜色 */
		--k-text-color-primary: red;
	}
}
`)
    expect(messages.length).toBe(0)
    expect(json).toEqual({})
  })

  test('backdrop-filter', async () => {
    const tooLargeFloat = '9'.repeat(39)
    const { json, messages } = await objectifierRule(
      `
.none {
  backdrop-filter: none;
}
.foo {
  backdrop-filter: blur(5px);
}
.zero {
  backdrop-filter: blur(0);
}
.rpx {
  backdrop-filter: blur(1rpx);
}
.em {
  backdrop-filter: blur(1em);
}
.rem {
  backdrop-filter: blur(1rem);
}
.negative {
  backdrop-filter: blur(-1px);
}
.percent {
  backdrop-filter: blur(20%);
}
.angle {
  backdrop-filter: blur(10deg);
}
.other {
  backdrop-filter: brightness(1);
}
.too-large {
  backdrop-filter: blur(${tooLargeFloat}px);
}
`,
      { dom2: true, platform: 'app-harmony' }
    )

    expect(json).toEqual({
      none: {
        '': {
          backdropFilter: 'none',
        },
      },
      foo: {
        '': {
          backdropFilter: 'blur(5px)',
        },
      },
      zero: {
        '': {
          backdropFilter: 'blur(0)',
        },
      },
      rpx: {
        '': {
          backdropFilter: 'blur(1rpx)',
        },
      },
    })
    expect(messages.map((message) => message.text)).toEqual([
      withDom2PropertyDocs(
        'ERROR: property value `blur(1em)` is not supported for `backdrop-filter` (supported values are: `none`|`blur()`)',
        'backdrop-filter'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `blur(1rem)` is not supported for `backdrop-filter` (supported values are: `none`|`blur()`)',
        'backdrop-filter'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `blur(-1px)` is not supported for `backdrop-filter` (supported values are: `none`|`blur()`)',
        'backdrop-filter'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `blur(20%)` is not supported for `backdrop-filter` (supported values are: `none`|`blur()`)',
        'backdrop-filter'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `blur(10deg)` is not supported for `backdrop-filter` (supported values are: `none`|`blur()`)',
        'backdrop-filter'
      ),
      withDom2PropertyDocs(
        'ERROR: property value `brightness(1)` is not supported for `backdrop-filter` (supported values are: `none`|`blur()`)',
        'backdrop-filter'
      ),
      withDom2PropertyDocs(
        `ERROR: property value \`blur(${tooLargeFloat}px)\` is not supported for \`backdrop-filter\` (supported values are: \`none\`|\`blur()\`)`,
        'backdrop-filter'
      ),
    ])
  })

  test.each(['app-android', 'app-ios', 'app-harmony'])(
    'animation names preserve case with normalized keywords on %s',
    async (platform) => {
      const { json, messages } = await objectifierRule(
        `
.shorthand {
  animation: areaPeopleEditFadeIn 1S LINEAR INFINITE ALTERNATE FORWARDS, FadeIn 200MS FORWARDS;
}
.longhand {
  animation-name: areaPeopleEditFadeIn, FadeIn, fadein, NONE;
  animation-duration: 1S, 200MS;
  animation-iteration-count: INFINITE, 2;
}
`,
        { dom2: true, platform }
      )
      expect(messages).toHaveLength(0)
      expect(json.shorthand['']).toMatchObject({
        animationName: 'areaPeopleEditFadeIn,FadeIn',
        animationDuration: '1s,200ms',
        animationTimingFunction: 'linear,ease',
        animationIterationCount: 'infinite,1',
        animationDirection: 'alternate,normal',
        animationFillMode: 'forwards,forwards',
      })
      expect(json.longhand['']).toEqual({
        animationName: 'areaPeopleEditFadeIn,FadeIn,fadein,none',
        animationDuration: '1s,200ms',
        animationIterationCount: 'infinite,2',
      })
    }
  )
})
