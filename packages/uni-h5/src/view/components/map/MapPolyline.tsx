import { type PropType, inject, onUnmounted, watch } from 'vue'
import { extend } from '@vue/shared'
import {
  defineSystemComponent,
  type useCustomEvent,
} from '@dcloudio/uni-components'
import type { LatLng, Map, Maps, Polyline, PolylineOptions } from './maps'
import { hexToRgba } from '../../../helpers/hexToRgba'
import { getBMapPoint, getIsAMap, getIsBMap } from '../../../helpers/location'

interface Point {
  latitude: number
  longitude: number
}

const props = {
  points: { type: Array as PropType<Point[]>, require: true },
  color: { type: String, default: '#000000' },
  width: { type: [Number, String], default: '' },
  dottedLine: { type: [Boolean, String], default: false },
  arrowLine: { type: [Boolean, String], default: false },
  arrowIconPath: { type: String, default: '' },
  borderColor: { type: String, default: '#000000' },
  borderWidth: { type: [Number, String], default: '' },
  colorList: {
    type: Array,
    default() {
      return []
    },
  },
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
  name: 'MapPolyline',
  props,
  setup(props) {
    const onMapReady: OnMapReady = inject('onMapReady') as OnMapReady
    let polyline: Polyline
    let polylineBorder: Polyline
    let removePolyline = () => {
      if (polyline) {
        polyline.setMap(null)
      }
      if (polylineBorder) {
        polylineBorder.setMap(null)
      }
    }
    onMapReady((map, maps) => {
      if (getIsBMap()) {
        removePolyline = () => {
          if (polyline) {
            // @ts-expect-error
            map.removeOverlay(polyline)
          }
          if (polylineBorder) {
            // @ts-expect-error
            map.removeOverlay(polylineBorder)
          }
        }
      }
      function updatePolyline(option: Props) {
        removePolyline()
        addPolyline(option)
      }
      function addPolyline(option: Props) {
        const path: LatLng | any[] = []
        option.points.forEach((point: Point) => {
          let pointPosition: any
          if (getIsAMap()) {
            pointPosition = [point.longitude, point.latitude]
          } else if (getIsBMap()) {
            pointPosition = getBMapPoint(maps, point.latitude, point.longitude)
          } else {
            pointPosition = new (maps as typeof google.maps).LatLng(
              point.latitude,
              point.longitude
            )
          }
          path.push(pointPosition)
        })
        const strokeWeight = Number(option.width) || 1
        const { r: sr, g: sg, b: sb, a: sa } = hexToRgba(option.color)
        const { r: br, g: bg, b: bb, a: ba } = hexToRgba(option.borderColor)
        const polylineOptions: PolylineOptions = {
          map: map as any,
          clickable: false,
          path: path as any,
          strokeWeight,
          strokeColor: option.color || undefined,
          strokeDashStyle: option.dottedLine ? 'dash' : 'solid',
        }
        const borderWidth = Number(option.borderWidth) || 0
        const polylineBorderOptions: PolylineOptions = {
          map: map as any,
          clickable: false,
          path: path as any,
          strokeWeight: strokeWeight + borderWidth * 2,
          strokeColor: option.borderColor || undefined,
          strokeDashStyle: option.dottedLine ? 'dash' : 'solid',
        }
        if ('Color' in maps) {
          polylineOptions.strokeColor = new maps.Color(sr, sg, sb, sa) as any
          polylineBorderOptions.strokeColor = new maps.Color(
            br,
            bg,
            bb,
            ba
          ) as any
        } else {
          polylineOptions.strokeColor = `rgb(${sr}, ${sg}, ${sb})`
          polylineOptions.strokeOpacity = sa
          polylineBorderOptions.strokeColor = `rgb(${br}, ${bg}, ${bb})`
          polylineBorderOptions.strokeOpacity = ba
        }
        if (getIsBMap()) {
          const strokeStyle = option.dottedLine ? 'dashed' : 'solid'
          // 百度虚线周期默认按各自线宽计算，边框线更宽会和主线错开，
          // 统一按主线宽度指定 dashArray，让边框与主线的虚线段对齐
          const dashArray = option.dottedLine
            ? [strokeWeight * 2, strokeWeight * 2]
            : undefined
          if (borderWidth) {
            polylineBorder = new (maps as any).Polyline(
              path,
              extend({}, polylineBorderOptions, { strokeStyle, dashArray })
            )
            // @ts-expect-error
            map.addOverlay(polylineBorder)
          }
          polyline = new (maps as any).Polyline(
            path,
            extend({}, polylineOptions, { strokeStyle, dashArray })
          )
          // @ts-expect-error
          map.addOverlay(polyline)
        } else {
          if (borderWidth) {
            polylineBorder = new maps.Polyline(polylineBorderOptions)
          }
          polyline = new maps.Polyline(polylineOptions)
        }
      }
      addPolyline(props as Props)
      watch(props, updatePolyline)
    })
    onUnmounted(() => removePolyline())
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
