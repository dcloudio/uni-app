import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import { execFileSync } from 'child_process'
import jscc from 'rollup-plugin-jscc'
import ts from 'typescript'
import { compileFrameworkTsx, jsxRuntime } from './utils/frameworkTsx'

// 真实 Vapor runtime 必须使用配套 shared，避免误加载工作区 VDOM 版本。
jest.mock('@vue/shared', () =>
  jest.requireActual(
    '../../uni-cli-shared/lib/dom2/web/@vue/shared/dist/shared.cjs.js'
  )
)

const root = path.resolve(__dirname, '../../..')
const components = 'packages/uni-components/src/'
async function preprocess(
  file: string,
  vapor = true,
  node = false,
  ssr = false
) {
  const plugin = jscc({
    values: {
      _X_: 1,
      _X_VAPOR_: +vapor,
      _NODE_JS_: +node,
      _X_VAPOR_SSR_: +ssr,
    },
  })
  return (await (plugin.load as any).call({}, path.join(root, file)))
    .code as string
}
function evaluate(source: string, imports: Record<string, any>) {
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText
  const module = { exports: {} as any }
  new Function('require', 'module', 'exports', output)(
    (id: string) => {
      if (!(id in imports)) throw new Error('缺少测试依赖：' + id)
      return imports[id]
    },
    module,
    module.exports
  )
  return module.exports
}

describe('Web Vapor Map 原生宿主', () => {
  let dom: any,
    vue: any,
    Component: any,
    UniMapElement: any,
    UniElement: any,
    elements: any
  let loadVdomMap: () => Promise<any>
  let provider = 'qq'
  let ready: (sdk: any) => void
  const instances: any[] = [],
    circles: any[] = [],
    markers: any[] = [],
    apps: any[] = []
  const globals = new Map<string, any>(),
    subscriptions = new Map<string, Function>()
  const loadMaps = jest.fn((_libraries, callback) => {
    ready = callback
  })
  const directory = 'packages/uni-h5/src/view/components/map/'
  const getLocation = jest.fn()
  const onCompassChange = jest.fn()
  const offCompassChange = jest.fn()
  const location = {
    ICON_PATH_ORIGIN: '/location.png',
    getIsAMap: () => provider === 'amap',
    getIsBMap: () => provider === 'bmap',
  }
  class LatLng {
    constructor(public latitude: number, public longitude: number) {}
    lat() {
      return this.latitude
    }
    lng() {
      return this.longitude
    }
    getLat() {
      return this.latitude
    }
    getLng() {
      return this.longitude
    }
  }
  class LngLat extends LatLng {
    constructor(lng: number, lat: number) {
      super(lat, lng)
    }
  }
  class Point {
    constructor(public lng: number, public lat: number) {}
  }
  class Bounds {
    points: any[] = []
    extend(point: any) {
      this.points.push(point)
    }
    getSouthWest() {
      return new LatLng(10, 20)
    }
    getNorthEast() {
      return new LatLng(30, 40)
    }
  }
  class SDKMap {
    events: Record<string, Function> = {}
    center: any
    zoom: number
    setCenter = jest.fn((value) => {
      this.center = value
    })
    setZoom = jest.fn((value) => {
      this.zoom = value
    })
    fitBounds = jest.fn()
    setBounds = jest.fn()
    enableScrollWheelZoom = jest.fn()
    add = jest.fn()
    addOverlay = jest.fn()
    constructor(public container: HTMLElement, public options: any) {
      this.center = options.center
      this.zoom = options.zoom
      instances.push(this)
    }
    centerAndZoom(center: any, zoom: number) {
      this.center = center
      this.zoom = zoom
    }
    getCenter() {
      return this.center
    }
    getZoom() {
      return this.zoom
    }
    getBounds() {
      return new Bounds()
    }
    addEventListener(name: string, callback: Function) {
      this.events[name] = callback
    }
  }
  class Circle {
    setMap = jest.fn()
    constructor(public options: any) {
      circles.push(this)
    }
  }
  class Marker {
    events: Record<string, Function> = {}
    setMap = jest.fn()
    setPosition = jest.fn()
    setIcon = jest.fn()
    setRotation = jest.fn()
    setLabel = jest.fn()
    getPosition = jest.fn()
    constructor(public options: any) {
      markers.push(this)
    }
  }
  const events = {
    addListener: (map: SDKMap, name: string, callback: Function) => {
      map.events[name] = callback
      return { remove: () => delete map.events[name] }
    },
  }
  const sdk = {
    Map: SDKMap,
    LatLng,
    LngLat,
    Point,
    LatLngBounds: Bounds,
    Bounds,
    Circle,
    Marker,
    event: events,
    Event: events,
  }

  beforeAll(async () => {
    const { JSDOM } = jest.requireActual('jsdom')
    dom = new JSDOM('<!DOCTYPE html><body></body>', {
      url: 'https://example.test/',
    })
    for (const name of [
      'window',
      'document',
      'Node',
      'Element',
      'HTMLElement',
      'SVGElement',
      'Text',
      'Comment',
      'ShadowRoot',
      'Image',
      'customElements',
      '__X__',
      '__NODE_JS__',
    ]) {
      globals.set(name, (global as any)[name])
      ;(global as any)[name] = dom.window[name]
    }
    Object.assign(global, { __X__: true, __NODE_JS__: false })
    vue = jest.requireActual(
      path.join(root, 'packages/uni-h5-vue/dist-x-vapor/vue.runtime.cjs.js')
    )
    const shared = jest.requireActual(
      '../../uni-cli-shared/lib/dom2/web/@vue/shared/dist/shared.cjs.js'
    )
    const uniShared = jest.requireActual('@dcloudio/uni-shared')
    const core = {
      createNativeEvent: jest.fn(),
      useCurrentPageId: () => 1,
      getCurrentPageId: () => 1,
      registerViewMethod: (_page: number, id: string, callback: Function) =>
        subscriptions.set(id, callback),
      unregisterViewMethod: (_page: number, id: string) =>
        subscriptions.delete(id),
    }
    const load = async (file: string, imports = {}) =>
      evaluate(await preprocess(file), {
        vue,
        '@vue/shared': shared,
        '@dcloudio/uni-shared': uniShared,
        '@dcloudio/uni-core': core,
        ...imports,
      })
    UniElement = (await load(components + 'helpers/UniElement-vapor.ts'))
      .UniElement
    elements = await load(components + 'vue/web-vapor-elements.ts', {
      '../helpers/UniElement': { UniElement },
    })
    elements.installWebVaporElements(dom.window)
    const helper = await load(components + 'helpers/component.ts', {
      './component-vapor': await load(
        components + 'helpers/component-vapor.ts'
      ),
      './animation': { default: {} },
    })
    const helpers = {
      ...helper,
      ...elements,
      ...(await load(components + 'helpers/useEvent.ts')),
      ...(await load(components + 'helpers/useContextInfo.ts')),
      ...(await load(components + 'helpers/useSubscribe.ts')),
    }
    const nodeRequire = createRequire(
      path.join(root, 'packages/uni-h5/package.json')
    )
    const jsx = evaluate(fs.readFileSync(jsxRuntime, 'utf8'), { vue })
    const compile = async (file: string) =>
      compileFrameworkTsx('map', true, await preprocess(directory + file))
    const dependencies = {
      vue,
      '@vue/shared': shared,
      '@dcloudio/uni-shared': uniShared,
      '../../../helpers/location': location,
      './maps': { loadMaps },
      './MapLocation': { CONTEXT_ID: 'MAP_LOCATION' },
      '../../../helpers/hexToRgba': await load(
        'packages/uni-h5/src/helpers/hexToRgba.ts'
      ),
      '@dcloudio/uni-platform': { getRealPath: (src: string) => src },
    }
    const business = await load(directory + 'useMap.ts', {
      ...dependencies,
      '@dcloudio/uni-components': helpers,
    })
    const children = {
      './MapCircle': {
        default: evaluate(await compile('MapCircle.tsx'), {
          ...dependencies,
          '/vue-jsx/vapor': jsx,
          '@dcloudio/uni-components': helpers,
        }).default,
      },
      './MapControl': {
        default: evaluate(await compile('MapControl.tsx'), {
          ...dependencies,
          '/vue-jsx/vapor': jsx,
          '@dcloudio/uni-components': helpers,
        }).default,
      },
    }
    for (const file of [
      'MapMarker.tsx',
      'MapPolyline.tsx',
      'map-polygon/index.tsx',
    ]) {
      Object.assign(children, {
        ['./' + file.replace('.tsx', '')]: {
          default: evaluate(await compile(file), {
            ...dependencies,
            '/vue-jsx/vapor': jsx,
            '@dcloudio/uni-components': helpers,
            '../../../../helpers/location': location,
            '../../../../helpers/hexToRgba':
              dependencies['../../../helpers/hexToRgba'],
            './props': await load(directory + 'map-polygon/props.ts'),
          }).default,
        },
      })
    }
    Object.assign(children, {
      './MapLocation': evaluate(await compile('MapLocation.tsx'), {
        ...dependencies,
        ...children,
        '/vue-jsx/vapor': jsx,
        '@dcloudio/uni-components': helpers,
        '../../../service/api/location/getLocation': { getLocation },
        '../../../service/api/device/compass': {
          onCompassChange,
          offCompassChange,
        },
      }),
    })
    const module = evaluate(await compile('index-vapor.tsx'), {
      vue,
      '/vue-jsx/vapor': jsx,
      '@dcloudio/uni-components': helpers,
      './useMap': business,
      ...children,
    })
    Component = module.default
    UniMapElement = module.UniMapElement
    loadVdomMap = async () => {
      const babelRequire = createRequire(
        nodeRequire.resolve('@vitejs/plugin-vue-jsx')
      )
      const compiled = execFileSync(
        process.execPath,
        [
          '-e',
          `
        const fs = require('fs'), babel = require(${JSON.stringify(
          babelRequire.resolve('@babel/core')
        )});
        process.stdout.write(babel.transformSync(fs.readFileSync(0, 'utf8'), {
          filename: 'map.tsx', babelrc: false, configFile: false,
          plugins: [[require(${JSON.stringify(
            babelRequire.resolve('@vue/babel-plugin-jsx')
          )}), {optimize:true,isCustomElement:tag=>tag.startsWith('uni-')}], [require(${JSON.stringify(
            babelRequire.resolve('@babel/plugin-transform-typescript')
          )}), {isTSX:true,allowDeclareFields:true}]]
        }).code)
      `,
        ],
        {
          input: await preprocess(directory + 'index.tsx', false),
          encoding: 'utf8',
        }
      )
      const vdomHelper = evaluate(
        await preprocess(components + 'helpers/component.ts', false),
        {
          '@vue/shared': shared,
          './component-vdom': { defineComponent: vue.defineComponent },
          './animation': { default: {} },
        }
      )
      const vdomElement = await load(components + 'helpers/UniElement-vdom.ts')
      return evaluate(compiled, {
        vue,
        '@dcloudio/uni-components': { ...vdomHelper, ...vdomElement },
        './useMap': business,
        ...children,
      }).default
    }
  }, 30000)

  afterEach(() => {
    apps.splice(0).forEach((app) => app.unmount())
    document.body.innerHTML = ''
    instances.length = 0
    circles.length = 0
    markers.length = 0
    subscriptions.clear()
    loadMaps.mockClear()
    getLocation.mockClear()
    onCompassChange.mockClear()
    offCompassChange.mockClear()
    provider = 'qq'
  })
  afterAll(() => {
    dom.window.close()
    globals.forEach((value, key) => {
      if (value === undefined) delete (global as any)[key]
      else (global as any)[key] = value
    })
  })
  function mount(props: Record<string, Function> = {}, slots = {}) {
    const node = vue.shallowRef(),
      host = document.createElement('div')
    document.body.appendChild(host)
    const app = vue.createVaporApp(
      vue.defineVaporComponent({
        setup() {
          const comp = vue.createComponent(
            Component,
            {
              id: () => 'map',
              latitude: () => 30,
              longitude: () => 120,
              scale: () => 16,
              ...props,
            },
            slots
          )
          vue.setStaticTemplateRef(comp, node)
          vue.onMounted(() => expect(node.value.uniTagName).toBe('MAP'))
          return comp
        },
      })
    )
    app.config.warnHandler = (message: string) => {
      throw new Error(message)
    }
    app.config.errorHandler = (error: Error) => {
      throw error
    }
    apps.push(app)
    app.mount(host)
    return { element: node.value, node, app }
  }

  test.each(['qq', 'google', 'amap', 'bmap'])(
    '%s 保留 SDK 容器、坐标与缩放更新，实例不重建',
    async (mode) => {
      provider = mode
      const point = vue.reactive({ latitude: 30, longitude: 120, scale: 16 })
      const { element, node } = mount({
        latitude: () => point.latitude,
        longitude: () => point.longitude,
        scale: () => point.scale,
        libraries: () => ['geometry'],
      })
      expect(element.tagName).toBe('DIV')
      expect(element).toBeInstanceOf(UniMapElement)
      expect(element).toBeInstanceOf(UniElement)
      expect(element).toBeInstanceOf(elements.UniViewElement)
      expect(element.setAttribute).toBe(
        dom.window.Element.prototype.setAttribute
      )
      expect(element.removeAttribute).toBe(
        dom.window.Element.prototype.removeAttribute
      )
      expect(customElements.get('uni-map')).toBeUndefined()
      expect(loadMaps.mock.calls[0][0]).toEqual(['geometry'])
      ready(sdk)
      const map = instances[0],
        container = element.firstElementChild
      expect(map.container).toBe(container)
      expect(container.hasAttribute('uni-view')).toBe(false)
      expect(container.style.width).toBe('100%')
      expect(container.style.height).toBe('100%')
      expect(map.options.center).toEqual(
        mode === 'bmap' ? new Point(120, 30) : new LatLng(30, 120)
      )
      Object.assign(point, { latitude: 31, longitude: 121, scale: 12 })
      await vue.nextTick()
      expect(map.setCenter).toHaveBeenCalledTimes(1)
      expect(map.setZoom).toHaveBeenCalledWith(12)
      expect(instances).toHaveLength(1)
      expect(node.value).toBe(element)
      expect(element.firstElementChild).toBe(container)
    }
  )

  test('地图事件、MapContext 订阅、dataset 和插槽保留原协议', async () => {
    const tap = jest.fn(),
      updated = jest.fn(),
      region = jest.fn(),
      scale = jest.fn(),
      payload = vue.ref({ value: 1 })
    const { element, app } = mount(
      {
        onTap: tap,
        onUpdated: updated,
        onRegionchange: region,
        'onUpdate:scale': scale,
        'data-payload': () => payload.value,
      },
      {
        default: () => {
          const el = document.createElement('span')
          el.textContent = '覆盖内容'
          return el
        },
      }
    )
    ready(sdk)
    expect(updated).toHaveBeenCalledTimes(1)
    expect(updated.mock.calls[0][0].target).toBe(element)
    expect(element.querySelector('span').textContent).toBe('覆盖内容')
    expect(element.dataset.get('payload')).toBe(payload.value)
    payload.value = { value: 2 }
    await vue.nextTick()
    expect(element.dataset.get('payload')).toBe(payload.value)
    const map = instances[0]
    map.events.click()
    expect(tap).toHaveBeenCalledTimes(1)
    map.events.dragstart()
    map.events.dragend()
    expect(region.mock.calls[1][0].detail.centerLocation).toEqual({
      latitude: 30,
      longitude: 120,
    })
    map.zoom = 15
    map.events.zoom_changed()
    expect(scale).toHaveBeenCalledWith(15)
    const success = jest.fn()
    subscriptions.get('map.map')!(
      { type: 'getCenterLocation', data: { success } },
      () => {}
    )
    expect(success).toHaveBeenCalledWith({
      latitude: 30,
      longitude: 120,
      errMsg: 'getCenterLocation:ok',
    })
    expect(element.__uniContextInfo).toMatchObject({
      type: 'map',
      id: 'map',
      page: 1,
    })
    app.unmount()
    apps.splice(apps.indexOf(app), 1)
    expect(subscriptions.has('map.map')).toBe(false)
  })

  test.each(['markers', 'polyline', 'circles', 'polygons'])(
    '%s 在 SDK 加载前可挂载和移除，不产生无效 Block 告警',
    async (name) => {
      const overlays = vue.ref([
        { id: 1, points: [], latitude: 30, longitude: 120 },
      ])
      const { element } = mount({ [name]: () => overlays.value })
      expect(element.children).toHaveLength(2)
      overlays.value = []
      await vue.nextTick()
      expect(element.children).toHaveLength(2)
      expect(instances).toHaveLength(0)
    }
  )

  test('动态添加控件时，地图的 class、style 和其他属性只透传到地图根节点', async () => {
    const visible = vue.ref(false)
    const className = vue.ref('map')
    const control = {
      iconPath: '/control.png',
      position: { left: 5, top: 180 },
    }
    const { element } = mount({
      class: () => className.value,
      style: () => ({ height: '300px' }),
      rotate: () => 30,
      controls: () => (visible.value ? [control] : []),
    })
    ready(sdk)
    visible.value = true
    await vue.nextTick()
    const wrapper = element.querySelector('.uni-map-control')
    expect(element.className).toBe('map')
    expect(element.style.height).toBe('300px')
    expect(element.getAttribute('rotate')).toBe('30')
    expect(wrapper.className).toBe('uni-map-control')
    expect(wrapper.style.height).toBe('')
    expect(wrapper.hasAttribute('rotate')).toBe(false)
    className.value = 'map-active'
    await vue.nextTick()
    expect(element.className).toBe('map-active')
    expect(wrapper.className).toBe('uni-map-control')
  })

  test('真实 Circle 和 Control 使用相同 SDK 上下文，更新和移除不重建地图', async () => {
    const circleList = vue.ref([{ latitude: 30, longitude: 120, radius: 100 }]),
      controls = vue.ref([
        {
          id: 1,
          iconPath: '/control.png',
          position: { left: 5, top: 10 },
          clickable: true,
        },
      ]),
      tap = jest.fn()
    const { element } = mount({
      circles: () => circleList.value,
      controls: () => controls.value,
      onControltap: tap,
    })
    ready(sdk)
    expect(circles[0].options.map).toBe(instances[0])
    expect(circles[0].options.radius).toBe(100)
    const icon = element.querySelector('.uni-map-control-icon')
    expect(icon.getAttribute('src')).toBe('/control.png')
    icon.click()
    expect(tap.mock.calls[0][0].target).toBe(element)
    expect(tap.mock.calls[0][0].detail).toEqual({ controlId: 1 })
    circleList.value = [{ latitude: 31, longitude: 121, radius: 200 }]
    controls.value = []
    await vue.nextTick()
    expect(circles[0].setMap).toHaveBeenCalledWith(null)
    expect(circles[circles.length - 1].options.radius).toBe(200)
    expect(element.querySelector('.uni-map-control')).toBeNull()
    expect(instances).toHaveLength(1)
    circleList.value = []
    await vue.nextTick()
    expect(circles[circles.length - 1].setMap).toHaveBeenCalledWith(null)
  })

  test('无 key 的覆盖物按位置复用，控件点击读取新数据，清空时保留地图容器', async () => {
    const rows = vue.ref(
      [1, 2, 3].map((id) => ({
        id,
        position: { left: id, top: id },
        iconPath: `/${id}.png`,
        clickable: true,
        latitude: id,
        longitude: id,
        radius: id,
        points: [],
        width: id,
        zIndex: id,
      }))
    )
    const tap = jest.fn()
    const lines: Polyline[] = []
    const polygons: Polygon[] = []
    class Polyline {
      setMap = jest.fn()
      constructor(public options: any) {
        lines.push(this)
      }
    }
    class Polygon {
      setMap = jest.fn()
      setOptions = jest.fn()
      constructor() {
        polygons.push(this)
      }
    }
    const source = () => rows.value
    const { element } = mount({
      circles: source,
      polyline: source,
      polygons: source,
      controls: source,
      onControltap: tap,
    })
    ready({ ...sdk, Polyline, Polygon })
    const container = element.firstElementChild
    const icons = () => element.querySelectorAll('.uni-map-control-icon')
    const original = icons()
    rows.value.splice(1, 1)
    await vue.nextTick()
    expect(icons()).toHaveLength(2)
    expect(icons()[0]).toBe(original[0])
    expect(icons()[1]).toBe(original[1])
    expect(icons()[1].getAttribute('src')).toBe('/3.png')
    icons()[1].click()
    expect(tap.mock.calls[0][0].detail.controlId).toBe(3)
    // 圆和折线的 watch 会重绘发生变化的项，未变化的首项应保持原样。
    for (const overlays of [circles, lines]) {
      expect(overlays).toHaveLength(4)
      expect(overlays[0].setMap).not.toHaveBeenCalled()
      expect(overlays[1].setMap).toHaveBeenCalledWith(null)
      expect(overlays[2].setMap).toHaveBeenCalledWith(null)
      expect(overlays[3].setMap).not.toHaveBeenCalled()
    }
    expect(circles[3].options.radius).toBe(3)
    expect(lines[3].options.strokeWeight).toBe(3)
    expect(polygons).toHaveLength(3)
    expect(polygons[1].setOptions).toHaveBeenCalledWith(
      expect.objectContaining({ zIndex: 3 })
    )
    expect(polygons[2].setMap).toHaveBeenCalledWith(null)
    rows.value = []
    await vue.nextTick()
    expect(icons()).toHaveLength(0)
    expect(element.firstElementChild).toBe(container)
    expect(element.children).toHaveLength(2)
    for (const overlay of [...circles, ...lines, ...polygons]) {
      expect(overlay.setMap).toHaveBeenCalledWith(null)
    }
  })

  test('专用 SSR 构建保留 JSX 列表，不依赖客户端的 createFor', async () => {
    const source = await preprocess(
      directory + 'index-vapor.tsx',
      true,
      true,
      true
    )
    expect(source).not.toContain('createFor')
    expect(source.match(/props\.\w+\.map\(/g)).toHaveLength(5)
  })

  test('开启定位后等待异步坐标，更新时复用标记，关闭时移除', async () => {
    const show = vue.ref(true)
    mount({ showLocation: () => show.value })
    ready({ ...sdk, Size: Point })
    expect(markers).toHaveLength(0)
    expect(getLocation).toHaveBeenCalledTimes(1)
    const { success } = getLocation.mock.calls[0][0]
    // 首次定位在赤道上，纬度为 0 也应创建标记。
    success({ latitude: 0, longitude: 120 })
    await vue.nextTick()
    expect(markers).toHaveLength(1)

    const compass = onCompassChange.mock.calls[0][0]
    // MapMarker 在图标加载完成后才向 SDK 提交位置和方向。
    const icon = new Image()
    const image = jest.spyOn(global, 'Image').mockImplementation(() => icon)
    try {
      compass({ direction: 90 })
      success({ latitude: 31, longitude: 121 })
      await vue.nextTick()
      icon.dispatchEvent(new dom.window.Event('load'))
    } finally {
      image.mockRestore()
    }
    expect(markers).toHaveLength(1)
    expect(markers[0].setPosition).toHaveBeenCalledWith(new LatLng(31, 121))
    expect(markers[0].setRotation).toHaveBeenCalledWith(90)
    expect(markers[0].setMap).not.toHaveBeenCalled()

    show.value = false
    await vue.nextTick()
    expect(markers[0].setMap.mock.calls).toEqual([[null]])
    expect(offCompassChange).toHaveBeenCalledWith(compass)
  })

  test('markers 按 id 复用 MapMarker，只卸载被移除的项', async () => {
    const markerList = vue.ref(
      [1, 2, 3, 4, 5].map((id) => ({
        id,
        latitude: 30,
        longitude: 120,
        iconPath: `/marker-${id}.png`,
      }))
    )
    const tap = jest.fn()
    mount({ markers: () => markerList.value, onMarkertap: tap })
    ready(sdk)
    expect(markers).toHaveLength(5)

    // 页面重复添加时会用相同 id 的新对象替换整个数组。
    markerList.value = markerList.value.map((item) => ({
      ...item,
      latitude: 31,
    }))
    await vue.nextTick()
    expect(markers).toHaveLength(5)
    markers[4].events.click()
    expect(tap.mock.calls[0][0].detail).toMatchObject({
      markerId: 5,
      latitude: 31,
    })

    markerList.value = markerList.value.filter((item) => item.id !== 4)
    await vue.nextTick()

    expect(markers).toHaveLength(5)
    expect(markers.map((marker) => marker.setMap.mock.calls)).toEqual([
      [],
      [],
      [],
      [[null]],
      [],
    ])
  })

  test('非 Vapor 保留旧 Custom Element、属性读取与 SDK 初始化路径', async () => {
    const VdomMap = await loadVdomMap(),
      state = vue.reactive({ latitude: 30, longitude: 120, scale: 16 }),
      host = document.createElement('div')
    document.body.appendChild(host)
    const app = vue.createApp({
      render: () => vue.h(VdomMap, { id: 'old-map', ...state }),
    })
    apps.push(app)
    app.mount(host)
    const element = host.firstElementChild as any
    ready(sdk)
    expect(element.localName).toBe('uni-map')
    expect(element).toBeInstanceOf(customElements.get('uni-map')!)
    expect(element.getAttribute('latitude')).toBe('30')
    expect(instances[0].container).toBe(element.firstElementChild)
    state.latitude = 31
    await vue.nextTick()
    expect(element.getAttribute('latitude')).toBe('31')
    expect(instances[0].setCenter).toHaveBeenCalledTimes(1)
  })
})
