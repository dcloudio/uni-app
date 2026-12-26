// @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
import { initUniElement } from 'vue'
//#if !_X_VAPOR_SSR_
// @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出这些方法
import { type Component, createComponent, createFor } from 'vue'
//#endif
import { type Ref, type SetupContext, ref } from 'vue'
import {
  type CustomEventTrigger,
  UniViewElement,
  defineBuiltInComponent,
} from '@dcloudio/uni-components'
import MapMarker from './MapMarker'
import MapPolyline from './MapPolyline'
import MapCircle from './MapCircle'
import MapControl from './MapControl'
import MapLocation from './MapLocation'
import MapPolygon from './map-polygon/index'
import { mapEmits, mapProps, useMap } from './useMap'

// 只提供逻辑类型，根节点由模板创建，不构造或注册 Custom Element。
export class UniMapElement extends UniViewElement {
  static [Symbol.hasInstance](value: unknown): boolean {
    return (
      (this === UniMapElement &&
        value instanceof UniViewElement &&
        (value as Element).hasAttribute('uni-map')) ||
      Function.prototype[Symbol.hasInstance].call(this, value)
    )
  }
}

const uniTagName = { value: 'MAP' }

//#if !_X_VAPOR_SSR_
// 客户端按 key 或位置复用覆盖物，属性 getter 始终读取复用后对应的新数据。
// 直接创建子组件，避免 JSX 把列表项标成单根并透传地图的属性。
function renderOverlays<T>(
  component: Component,
  source: () => T[],
  {
    getKey,
    trigger,
  }: {
    getKey?: (item: T) => unknown
    trigger?: CustomEventTrigger
  } = {}
) {
  return createFor(
    source,
    (item: Ref<T>) =>
      createComponent(
        component,
        () =>
          trigger ? Object.assign({}, item.value, { trigger }) : item.value,
        null,
        8 /* DYNAMIC_PROPS */
      ),
    getKey,
    2 /* IS_COMPONENT，列表与地图容器共享父节点 */
  )
}
//#endif

export default /*#__PURE__*/ defineBuiltInComponent({
  name: 'Map',
  props: mapProps,
  emits: mapEmits,
  rootElement: { name: 'uni-map', class: UniMapElement },
  setup(props, { emit, slots }) {
    const rootRef: Ref<HTMLElement | null> = ref(null)
    const { mapRef, trigger } = useMap(
      props,
      rootRef,
      emit as SetupContext['emit']
    )
    const root = (
      <div uni-map="" uni-view="" ref={rootRef} id={props.id}>
        <div
          ref={mapRef}
          style="width: 100%; height: 100%; position: relative; overflow: hidden"
        />
        //#if _X_VAPOR_SSR_
        {props.markers.map((item) => (
          <MapMarker key={item.id} {...item} />
        ))}
        {props.polyline.map((item) => (
          <MapPolyline {...item} />
        ))}
        {props.circles.map((item) => (
          <MapCircle {...item} />
        ))}
        {props.controls.map((item) => (
          <MapControl {...item} trigger={trigger} />
        ))}
        //#else
        {renderOverlays(MapMarker, () => props.markers, {
          getKey: (item) => item.id,
        })}
        {renderOverlays(MapPolyline, () => props.polyline)}
        {renderOverlays(MapCircle, () => props.circles)}
        {renderOverlays(MapControl, () => props.controls, { trigger })}
        //#endif
        {props.showLocation && <MapLocation />}
        //#if _X_VAPOR_SSR_
        {props.polygons.map((item) => (
          <MapPolygon {...item} />
        ))}
        //#else
        {renderOverlays(MapPolygon, () => props.polygons)}
        //#endif
        <div style="position: absolute;top: 0;width: 100%;height: 100%;overflow: hidden;pointer-events: none;">
          {slots.default && slots.default()}
        </div>
      </div>
    )
    // 在 SDK 初始化和外部 ref 可见前初始化根节点身份和 props 读取。
    initUniElement(root, uniTagName)
    return root
  },
})
