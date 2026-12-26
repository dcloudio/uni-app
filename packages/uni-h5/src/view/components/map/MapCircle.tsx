import { inject, onUnmounted, watch } from 'vue'
import {
  defineSystemComponent,
  type useCustomEvent,
} from '@dcloudio/uni-components'
import type { Circle, CircleOptions, Map, Maps } from './maps'
import { hexToRgba } from '../../../helpers/hexToRgba'
import { getBMapPoint, getIsAMap, getIsBMap } from '../../../helpers/location'
import type { QQMaps } from './maps/qq/types'
import type { GoogleMaps } from './maps/google/types'

const props = {
  latitude: { type: [Number, String], require: true },
  longitude: { type: [Number, String], require: true },
  color: { type: String, default: '#000000' },
  fillColor: { type: String, default: '#00000000' },
  radius: { type: [Number, String], require: true },
  strokeWidth: { type: [Number, String], default: '' },
  level: { type: String, default: '' },
}

export type Props = Partial<Record<keyof typeof props, any>>
type CustomEventTrigger = ReturnType<typeof useCustomEvent>
type OnMapReadyCallback = (
  map: Map,
  maps: Maps,
  trigger: CustomEventTrigger
) => void
type OnMapReady = (callback: OnMapReadyCallback) => void

export default /*#__PURE__*/ defineSystemComponent({
  name: 'MapCircle',
  props,
  setup(props) {
    const onMapReady: OnMapReady = inject('onMapReady') as OnMapReady
    let circle: Circle
    let removeCircle = () => {
      if (circle) {
        circle.setMap(null)
      }
    }
    onMapReady((map, maps) => {
      if (getIsBMap()) {
        removeCircle = () => {
          if (circle) {
            // @ts-expect-error
            map.removeOverlay(circle)
          }
        }
      }
      function updateCircle(option: Props) {
        removeCircle()
        addCircle(option)
      }
      function addCircle(option: Props) {
        const center =
          getIsAMap() || getIsBMap()
            ? [option.longitude, option.latitude]
            : new (maps as QQMaps | GoogleMaps).LatLng(
                option.latitude,
                option.longitude
              )
        const circleOptions: CircleOptions = {
          map: map as any,
          center: center as any,
          clickable: false,
          radius: option.radius,
          strokeWeight: Number(option.strokeWidth) || 1,
          strokeDashStyle: 'solid',
        }
        {
          const { r: fr, g: fg, b: fb, a: fa } = hexToRgba(option.fillColor)
          const { r: sr, g: sg, b: sb, a: sa } = hexToRgba(option.color)
          if ('Color' in maps) {
            circleOptions.fillColor = new maps.Color(fr, fg, fb, fa) as any
            circleOptions.strokeColor = new maps.Color(sr, sg, sb, sa) as any
          } else {
            circleOptions.fillColor = `rgb(${fr}, ${fg}, ${fb})`
            circleOptions.fillOpacity = fa
            circleOptions.strokeColor = `rgb(${sr}, ${sg}, ${sb})`
            circleOptions.strokeOpacity = sa
          }
        }
        if (getIsBMap()) {
          const pt = getBMapPoint(maps, option.latitude, option.longitude)
          // @ts-expect-error
          circle = new maps.Circle(pt, circleOptions.radius, circleOptions)
          // @ts-expect-error
          map.addOverlay(circle)
        } else {
          circle = new maps.Circle(circleOptions)
          if (getIsAMap()) {
            ;(map as AMap.Map).add(circle as any)
          }
        }
      }
      addCircle(props as Props)
      watch(props, updateCircle)
    })
    onUnmounted(() => removeCircle())
    //#if _X_VAPOR_
    // 覆盖物由地图 SDK 绘制，Vapor 使用空 Block，不创建 DOM。
    return []
    //#else
    return () => {
      return null
    }
    //#endif
  },
})
